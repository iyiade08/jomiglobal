from django.contrib import admin

from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = (
        "product",
        "product_name",
        "product_sku",
        "unit_price",
        "quantity",
        "line_total",
    )
    can_delete = False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "public_id",
        "full_name",
        "email",
        "total",
        "payment_method",
        "payment_status",
        "status",
        "created_at",
    )
    list_filter = ("status", "payment_method", "payment_status")
    search_fields = ("public_id", "email", "full_name", "phone_number")
    readonly_fields = (
        "public_id",
        "subtotal",
        "total",
        "created_at",
        "updated_at",
    )
    inlines = (OrderItemInline,)