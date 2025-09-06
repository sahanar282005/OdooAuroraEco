# marketplace/views.py

from django.shortcuts import render
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Product, CartItem, SavedItem  # assuming you have these models
from .serializers import ProductSerializer
from .models import Product
from rest_framework.parsers import MultiPartParser, FormParser


# ------------------------------
# Frontend HTML view
# ------------------------------
def frontend(request):
    return render(request, 'index.html')


# ------------------------------
# Product APIs
# ------------------------------
@api_view(['GET'])
def product_list(request):
    products = Product.objects.all()
    serializer = ProductSerializer(products, many=True)
    return Response(serializer.data)

# Optional: fetch product details
@api_view(['GET'])
def product_detail(request, pk):
    try:
        product = Product.objects.get(pk=pk)
    except Product.DoesNotExist:
        return Response({"error":"Product not found"}, status=404)
    serializer = ProductSerializer(product)
    return Response(serializer.data)


# ------------------------------
# User Authentication APIs
# ------------------------------
@api_view(['POST'])
def register_user(request):
    username = request.data.get('username')
    email = request.data.get('email')
    password = request.data.get('password')
    if User.objects.filter(username=username).exists():
        return Response({"error":"Username already exists"}, status=400)
    user = User.objects.create_user(username=username, email=email, password=password)
    return Response({"message":"User created successfully"})


@api_view(['POST'])
def login_user(request):
    username = request.data.get('username')
    password = request.data.get('password')
    user = authenticate(username=username, password=password)
    if user:
        login(request, user)
        return Response({"message":"Login successful"})
    return Response({"error":"Invalid credentials"}, status=400)


@api_view(['GET'])
def get_profile(request):
    user = request.user
    if not user.is_authenticated:
        return Response({"error":"User not authenticated"}, status=401)
    return Response({
        "username": user.username,
        "email": user.email
    })


# ------------------------------
# Cart APIs
# ------------------------------
@api_view(['GET'])
def cart_list(request):
    user = request.user
    if not user.is_authenticated:
        return Response({"error":"User not authenticated"}, status=401)
    items = CartItem.objects.filter(user=user)
    data = []
    for item in items:
        data.append({
            "product_id": item.product.id,
            "title": item.product.title,
            "price": item.product.price,
            "quantity": item.quantity
        })
    return Response(data)


# ------------------------------
# Saved / Wishlist APIs
# ------------------------------
@api_view(['GET'])
def saved_list(request):
    user = request.user
    if not user.is_authenticated:
        return Response({"error":"User not authenticated"}, status=401)
    items = SavedItem.objects.filter(user=user)
    data = []
    for item in items:
        data.append({
            "product_id": item.product.id,
            "title": item.product.title,
            "price": item.product.price
        })
    return Response(data)


def frontend(request):
    products = Product.objects.all()
    return render(request, 'marketplace/index.html', {'products': products})


from django.contrib.auth import authenticate, login
from django.http import JsonResponse
import json

def api_login(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        username = data.get('username')
        password = data.get('password')
        user = authenticate(request, username=username, password=password)
        if user:
            login(request, user)
            return JsonResponse({'success': True})
        return JsonResponse({'success': False}, status=401)

from django.shortcuts import render

def index(request):
    return render(request, 'index.html')  # Make sure your template is named index.html

from rest_framework.parsers import MultiPartParser, FormParser

@api_view(['POST', 'GET'])
def product_list(request):
    if request.method == 'GET':
        products = Product.objects.all()
        serializer = ProductSerializer(products, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        serializer = ProductSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

@api_view(['PUT', 'DELETE'])
def product_detail(request, pk):
    try:
        product = Product.objects.get(pk=pk)
    except Product.DoesNotExist:
        return Response({"error":"Product not found"}, status=404)

    if request.method == 'PUT':
        serializer = ProductSerializer(product, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)
    
    elif request.method == 'DELETE':
        product.delete()
        return Response(status=204)
