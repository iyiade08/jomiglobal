from django.db import transaction
from rest_framework import serializers

from catalog.models import Category, Product, ProductImage
from orders.models import Order, OrderItem


class DashboardOrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = (
            "id",
            "product_name",
            "product_sku",
            "unit_price",
            "quantity",
            "line_total",
        )


class DashboardOrderSerializer(serializers.ModelSerializer):
    items = DashboardOrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = (
            "public_id",
            "full_name",
            "email",
            "phone_number",
            "address_line_1",
            "address_line_2",
            "city",
            "state",
            "country",
            "notes",
            "status",
            "payment_method",
            "payment_status",
            "subtotal",
            "delivery_fee",
            "total",
            "currency",
            "items",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "public_id",
            "full_name",
            "email",
            "phone_number",
            "address_line_1",
            "address_line_2",
            "city",
            "state",
            "country",
            "notes",
            "payment_method",
            "subtotal",
            "delivery_fee",
            "total",
            "currency",
            "items",
            "created_at",
            "updated_at",
        )


class DashboardOrderStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = (
            "status",
            "payment_status",
        )


class DashboardCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = (
            "id",
            "name",
            "slug",
            "description",
            "image_url",
            "is_active",
            "sort_order",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "created_at",
            "updated_at",
        )


class DashboardProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = (
            "id",
            "image_url",
            "alt_text",
            "sort_order",
            "is_primary",
            "created_at",
        )
        read_only_fields = (
            "id",
            "created_at",
        )

    def create(self, validated_data):
        product = self.context["product"]

        with transaction.atomic():
            has_images = product.images.exists()
            should_be_primary = validated_data.get("is_primary", False)

            if not has_images:
                should_be_primary = True

            if should_be_primary:
                product.images.update(is_primary=False)

            validated_data["is_primary"] = should_be_primary

            return ProductImage.objects.create(
                product=product,
                **validated_data,
            )

    def update(self, instance, validated_data):
        should_be_primary = validated_data.get(
            "is_primary",
            instance.is_primary,
        )

        with transaction.atomic():
            if should_be_primary:
                ProductImage.objects.filter(
                    product=instance.product,
                ).exclude(id=instance.id).update(is_primary=False)

            return super().update(instance, validated_data)


class DashboardProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(
        source="category.name",
        read_only=True,
        default="",
    )
    images = DashboardProductImageSerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = Product
        fields = (
            "id",
            "name",
            "slug",
            "sku",
            "category",
            "category_name",
            "product_type",
            "brand",
            "gender",
            "material",
            "short_description",
            "description",
            "price",
            "compare_at_price",
            "stock_quantity",
            "is_active",
            "is_featured",
            "images",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "category_name",
            "images",
            "created_at",
            "updated_at",
        )

    def validate(self, attrs):
        price = attrs.get("price", getattr(self.instance, "price", None))
        compare_at_price = attrs.get(
            "compare_at_price",
            getattr(self.instance, "compare_at_price", None),
        )

        if (
            price is not None
            and compare_at_price is not None
            and compare_at_price < price
        ):
            raise serializers.ValidationError(
                {
                    "compare_at_price": (
                        "Compare-at price cannot be lower than the selling price."
                    )
                }
            )

        return attrs