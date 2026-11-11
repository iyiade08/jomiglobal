from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from catalog.models import Product

from .models import Order, OrderItem


class OrderItemInputSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(min_value=1)
    quantity = serializers.IntegerField(min_value=1, max_value=20)


class OrderCreateSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField(max_length=254)
    phone_number = serializers.CharField(max_length=32)
    address_line_1 = serializers.CharField(max_length=255)
    address_line_2 = serializers.CharField(
        max_length=255,
        required=False,
        allow_blank=True,
    )
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=100)
    country = serializers.CharField(max_length=100, default="Nigeria")
    notes = serializers.CharField(required=False, allow_blank=True)
    delivery_method = serializers.ChoiceField(
        choices=Order.DeliveryMethod.choices,
        required=False,
        default=Order.DeliveryMethod.STANDARD,
    )
    payment_method = serializers.ChoiceField(
        choices=Order.PaymentMethod.choices,
    )
    items = OrderItemInputSerializer(many=True, allow_empty=False)

    def validate_email(self, value):
        return value.strip().lower()

    def validate(self, attrs):
        items = attrs["items"]
        product_ids = [item["product_id"] for item in items]

        if len(product_ids) != len(set(product_ids)):
            raise serializers.ValidationError(
                {"items": ["Each product can only appear once."]}
            )

        return attrs

    def create(self, validated_data):
        item_inputs = validated_data.pop("items")
        request = self.context["request"]

        product_ids = [item["product_id"] for item in item_inputs]

        with transaction.atomic():
            products = {
                product.id: product
                for product in Product.objects.select_for_update().filter(
                    id__in=product_ids,
                    is_active=True,
                )
            }

            if len(products) != len(product_ids):
                raise serializers.ValidationError(
                    {"items": ["One or more products are unavailable."]}
                )

            subtotal = Decimal("0.00")
            order_items = []

            for item_input in item_inputs:
                product = products[item_input["product_id"]]
                quantity = item_input["quantity"]

                if product.stock_quantity < quantity:
                    raise serializers.ValidationError(
                        {
                            "items": [
                                f"Insufficient stock for {product.name}."
                            ]
                        }
                    )

                line_total = product.price * quantity
                subtotal += line_total

                order_items.append(
                    OrderItem(
                        product=product,
                        product_name=product.name,
                        product_sku=product.sku,
                        unit_price=product.price,
                        quantity=quantity,
                        line_total=line_total,
                    )
                )

            delivery_fee = Decimal("0.00")
            total = subtotal + delivery_fee

            payment_method = validated_data["payment_method"]
            payment_status = (
                Order.PaymentStatus.NOT_REQUIRED
                if payment_method == Order.PaymentMethod.WHATSAPP
                else Order.PaymentStatus.PENDING
            )

            order = Order.objects.create(
                customer=request.user
                if request.user.is_authenticated
                else None,
                subtotal=subtotal,
                delivery_fee=delivery_fee,
                total=total,
                payment_status=payment_status,
                **validated_data,
            )

            for order_item in order_items:
                order_item.order = order

            OrderItem.objects.bulk_create(order_items)

            for product_id, product in products.items():
                quantity = next(
                    item["quantity"]
                    for item in item_inputs
                    if item["product_id"] == product_id
                )
                product.stock_quantity -= quantity
                product.save(update_fields=["stock_quantity", "updated_at"])

        return order


class OrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = (
            "public_id",
            "email",
            "full_name",
            "phone_number",
            "address_line_1",
            "address_line_2",
            "city",
            "state",
            "country",
            "notes",
            "delivery_method",
            "status",
            "payment_method",
            "payment_status",
            "currency",
            "subtotal",
            "delivery_fee",
            "total",
            "created_at",
        )
        read_only_fields = fields