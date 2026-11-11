import json
from decimal import Decimal
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen

from django.conf import settings

from .models import Order


class PaystackError(Exception):
    pass


def _request_paystack(
    method: str,
    endpoint: str,
    payload: dict | None = None,
) -> dict:
    if not settings.PAYSTACK_SECRET_KEY:
        raise PaystackError("Paystack is not configured.")

    data = json.dumps(payload).encode("utf-8") if payload else None

    request = Request(
        f"https://api.paystack.co{endpoint}",
        data=data,
        method=method,
       headers={
    "Authorization": f"Bearer {settings.PAYSTACK_SECRET_KEY}",
    "Content-Type": "application/json",
    "Accept": "application/json",
    "User-Agent": "JomiGlobal/1.0",
},
    )

    try:
        with urlopen(request, timeout=15) as response:
            body = json.loads(response.read().decode("utf-8"))
    except HTTPError as exc:
        try:
            body = json.loads(exc.read().decode("utf-8"))
            message = body.get("message", "Paystack rejected the request.")
        except (json.JSONDecodeError, UnicodeDecodeError):
            message = "Paystack rejected the request."
        raise PaystackError(message) from exc
    except (URLError, TimeoutError) as exc:
        raise PaystackError(
            "Unable to reach Paystack. Please try again."
        ) from exc
    except (json.JSONDecodeError, UnicodeDecodeError) as exc:
        raise PaystackError(
            "Paystack returned an unexpected response."
        ) from exc

    if not body.get("status"):
        raise PaystackError(
            body.get("message", "Unable to complete the Paystack request.")
        )

    return body["data"]


def initialize_transaction(order: Order) -> str:
    reference = order.paystack_reference or f"JOMI-{order.public_id}"
    amount_in_kobo = int(order.total * Decimal("100"))

    data = _request_paystack(
        "POST",
        "/transaction/initialize",
        {
            "email": order.email,
            "amount": str(amount_in_kobo),
            "currency": order.currency,
            "reference": reference,
            "callback_url": settings.PAYSTACK_CALLBACK_URL,
            "metadata": json.dumps(
                {
                    "order_id": str(order.public_id),
                    "customer_name": order.full_name,
                }
            ),
        },
    )

    authorization_url = data.get("authorization_url")

    if not authorization_url:
        raise PaystackError("Paystack did not return a payment URL.")

    if order.paystack_reference != reference:
        order.paystack_reference = reference
        order.save(update_fields=["paystack_reference", "updated_at"])

    return authorization_url


def verify_transaction(reference: str) -> dict:
    return _request_paystack(
        "GET",
        f"/transaction/verify/{quote(reference, safe='')}",
    )