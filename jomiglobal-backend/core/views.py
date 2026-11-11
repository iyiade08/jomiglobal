from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_GET
# Create your views here.


@never_cache
@require_GET
def health(request):
    return JsonResponse({"status": "ok", "service": "jomi-api"})