from decimal import Decimal

from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Order
from .paystack import PaystackError, initialize_transaction, verify_transaction
from .serializers import OrderCreateSerializer, OrderSerializer


class OrderCreateView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = OrderCreateSerializer(
            data=request.data,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        order = serializer.save()

        response_data = OrderSerializer(order).data

        if order.payment_method == Order.PaymentMethod.PAYSTACK:
            try:
                response_data["payment_url"] = initialize_transaction(order)
            except PaystackError:
                return Response(
                    {
                        "detail": (
                            "Your order was saved, but Paystack could not "
                            "start the payment. Please contact support."
                        )
                    },
                    status=status.HTTP_502_BAD_GATEWAY,
                )

        return Response(response_data, status=status.HTTP_201_CREATED)


class PaystackVerifyView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        reference = request.query_params.get("reference", "").strip()

        if not reference:
            return Response(
                {"detail": "A Paystack reference is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            order = Order.objects.get(paystack_reference=reference)
        except Order.DoesNotExist:
            return Response(
                {"detail": "Order not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if order.payment_method != Order.PaymentMethod.PAYSTACK:
            return Response(
                {"detail": "This order was not created for Paystack."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            transaction = verify_transaction(reference)
        except PaystackError:
            return Response(
                {"detail": "Unable to verify this payment right now."},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        expected_amount = int(order.total * Decimal("100"))
        amount_matches = transaction.get("amount") == expected_amount
        currency_matches = transaction.get("currency") == order.currency
        reference_matches = transaction.get("reference") == reference
        payment_succeeded = transaction.get("status") == "success"

        if (
            payment_succeeded
            and amount_matches
            and currency_matches
            and reference_matches
        ):
            if order.payment_status != Order.PaymentStatus.PAID:
                order.payment_status = Order.PaymentStatus.PAID
                order.status = Order.Status.PAID
                order.save(
                    update_fields=[
                        "payment_status",
                        "status",
                        "updated_at",
                    ]
                )
        elif transaction.get("status") == "failed":
            order.payment_status = Order.PaymentStatus.FAILED
            order.save(update_fields=["payment_status", "updated_at"])

        return Response(
            {
                "public_id": str(order.public_id),
                "full_name": order.full_name,
                "status": order.status,
                "payment_status": order.payment_status,
                "delivery_summary": (
                    "Pick up in Ile-Ife"
                    if order.delivery_method == Order.DeliveryMethod.PICKUP
                    else f"{order.city}, {order.state}"
                ),
                "items": [
                    {
                        "name": item.product_name,
                        "quantity": item.quantity,
                        "line_total": str(item.line_total),
                    }
                    for item in order.items.all()
                ],
                "total": str(order.total),
                "currency": order.currency,
            }
        )


class MyOrdersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        orders = Order.objects.filter(
            email__iexact=request.user.email
        ).order_by("-created_at")

        return Response(OrderSerializer(orders, many=True).data)


class OrderTrackingView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        reference = request.query_params.get("reference", "").strip()
        phone_number = request.query_params.get("phone_number", "").strip()
        email = request.query_params.get("email", "").strip().lower()

        if not reference or (not phone_number and not email):
            return Response(
                {
                    "detail": (
                        "An order reference and the phone number used at "
                        "checkout are required."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        reference = reference.replace("#", "").replace("JOMI-", "").lower()

        orders = Order.objects.filter(
            public_id__startswith=reference
        ).order_by("-created_at")

        if phone_number:
            normalized_phone = "".join(
                character
                for character in phone_number
                if character.isdigit()
            )

            order = next(
                (
                    candidate
                    for candidate in orders
                    if "".join(
                        character
                        for character in candidate.phone_number
                        if character.isdigit()
                    )
                    == normalized_phone
                ),
                None,
            )
        else:
            order = orders.filter(email__iexact=email).first()

        if order is None:
            return Response(
                {
                    "detail": (
                        "No order matches that reference and phone number."
                    )
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        return Response(
            {
                "public_id": str(order.public_id),
                "status": order.status,
                "payment_method": order.payment_method,
                "payment_status": order.payment_status,
                "total": str(order.total),
                "currency": order.currency,
                "created_at": order.created_at,
                "delivery_summary": (
                    "Pick up in Ile-Ife"
                    if order.delivery_method == Order.DeliveryMethod.PICKUP
                    else f"{order.city}, {order.state}"
                ),
            }
        )