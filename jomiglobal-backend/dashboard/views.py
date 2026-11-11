from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from catalog.models import Category, Product, ProductImage
from orders.models import Order

from .serializers import (
    DashboardCategorySerializer,
    DashboardOrderSerializer,
    DashboardOrderStatusSerializer,
    DashboardProductImageSerializer,
    DashboardProductSerializer,
)


class DashboardOverviewView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        today = timezone.localdate()

        recent_orders = (
            Order.objects.select_related("customer")
            .prefetch_related("items")
            .order_by("-created_at")[:5]
        )

        low_stock_products = list(
            Product.objects.filter(
                is_active=True,
                stock_quantity__lte=5,
            )
            .order_by("stock_quantity", "name")
            .values(
                "id",
                "name",
                "slug",
                "sku",
                "stock_quantity",
            )[:5]
        )

        return Response(
            {
                "stats": {
                    "total_orders": Order.objects.count(),
                    "orders_today": Order.objects.filter(
                        created_at__date=today,
                    ).count(),
                    "pending_orders": Order.objects.filter(
                        status=Order.Status.PENDING,
                    ).count(),
                    "total_products": Product.objects.count(),
                    "low_stock_count": Product.objects.filter(
                        is_active=True,
                        stock_quantity__lte=5,
                    ).count(),
                },
                "recent_orders": DashboardOrderSerializer(
                    recent_orders,
                    many=True,
                ).data,
                "low_stock_products": low_stock_products,
            }
        )


class DashboardOrderListView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = DashboardOrderSerializer

    def get_queryset(self):
        queryset = (
            Order.objects.select_related("customer")
            .prefetch_related("items")
            .order_by("-created_at")
        )

        status = self.request.query_params.get("status")

        if status:
            queryset = queryset.filter(status=status)

        return queryset


class DashboardOrderDetailView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAdminUser]
    lookup_field = "public_id"

    def get_queryset(self):
        return (
            Order.objects.select_related("customer")
            .prefetch_related("items")
            .order_by("-created_at")
        )

    def get_serializer_class(self):
        if self.request.method in ("PUT", "PATCH"):
            return DashboardOrderStatusSerializer

        return DashboardOrderSerializer


class DashboardCategoryListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = DashboardCategorySerializer

    def get_queryset(self):
        return Category.objects.order_by("sort_order", "name")


class DashboardCategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = DashboardCategorySerializer
    lookup_field = "id"

    def get_queryset(self):
        return Category.objects.order_by("sort_order", "name")


class DashboardProductListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = DashboardProductSerializer

    def get_queryset(self):
        return Product.objects.select_related("category").prefetch_related(
            "images",
        ).order_by("-created_at")


class DashboardProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = DashboardProductSerializer
    lookup_field = "id"

    def get_queryset(self):
        return Product.objects.select_related("category").prefetch_related(
            "images",
        )


class DashboardProductImageListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = DashboardProductImageSerializer

    def get_product(self):
        return get_object_or_404(
            Product,
            id=self.kwargs["product_id"],
        )

    def get_queryset(self):
        return ProductImage.objects.filter(
            product_id=self.kwargs["product_id"],
        )

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context["product"] = self.get_product()
        return context


class DashboardProductImageDetailView(
    generics.RetrieveUpdateDestroyAPIView,
):
    permission_classes = [IsAdminUser]
    serializer_class = DashboardProductImageSerializer
    lookup_field = "id"

    def get_queryset(self):
        return ProductImage.objects.filter(
            product_id=self.kwargs["product_id"],
        )

    def perform_destroy(self, instance):
        product_id = instance.product_id
        was_primary = instance.is_primary

        with transaction.atomic():
            instance.delete()

            if was_primary:
                replacement = (
                    ProductImage.objects.filter(product_id=product_id)
                    .order_by("sort_order", "id")
                    .first()
                )

                if replacement:
                    replacement.is_primary = True
                    replacement.save(update_fields=["is_primary"])