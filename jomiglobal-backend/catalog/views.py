from decimal import Decimal, InvalidOperation

from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny

from .models import Category, Product
from .serializers import (
    CategorySerializer,
    ProductDetailSerializer,
    ProductListSerializer,
)


class ProductPagination(PageNumberPagination):
    page_size = 20


class CategoryListView(ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = CategorySerializer
    queryset = Category.objects.filter(is_active=True)


class ProductListView(ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = ProductListSerializer
    pagination_class = ProductPagination

    def get_queryset(self):
        queryset = (
            Product.objects.filter(is_active=True)
            .select_related("category")
            .prefetch_related("images")
        )

        category = self.request.query_params.get("category")
        product_type = self.request.query_params.get("type")
        featured = self.request.query_params.get("featured")
        brands = self.request.query_params.getlist("brand")
        genders = self.request.query_params.getlist("gender")
        materials = self.request.query_params.getlist("material")
        min_price = self.request.query_params.get("min_price")
        max_price = self.request.query_params.get("max_price")

        if category:
            queryset = queryset.filter(category__slug=category)

        if product_type:
            queryset = queryset.filter(product_type=product_type)

        if featured == "true":
            queryset = queryset.filter(is_featured=True)

        if brands:
            queryset = queryset.filter(brand__in=brands)

        if genders:
            queryset = queryset.filter(gender__in=genders)

        if materials:
            queryset = queryset.filter(material__in=materials)

        if min_price:
            try:
                queryset = queryset.filter(price__gte=Decimal(min_price))
            except (InvalidOperation, ValueError):
                pass

        if max_price:
            try:
                queryset = queryset.filter(price__lte=Decimal(max_price))
            except (InvalidOperation, ValueError):
                pass

        return queryset.order_by("-is_featured", "-created_at", "-id")


class ProductDetailView(RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = ProductDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return (
            Product.objects.filter(is_active=True)
            .select_related("category")
            .prefetch_related("images", "variants")
        )