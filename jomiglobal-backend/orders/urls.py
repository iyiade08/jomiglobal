from django.urls import path

from .views import (
    MyOrdersView,
    OrderCreateView,
    OrderTrackingView,
    PaystackVerifyView,
)

urlpatterns = [
    path("mine/", MyOrdersView.as_view(), name="my-orders"),
    path("track/", OrderTrackingView.as_view(), name="order-tracking"),
    path("", OrderCreateView.as_view(), name="order-create"),
    path(
        "paystack/verify/",
        PaystackVerifyView.as_view(),
        name="paystack-verify",
    ),
]