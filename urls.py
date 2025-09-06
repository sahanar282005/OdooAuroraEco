# marketplace/urls.py
from django.urls import path
from . import views


urlpatterns = [
    # Frontend
    path('', views.frontend, name='frontend'),

    # Product APIs
    path('products/', views.product_list, name='product-list'),
    path('products/<int:pk>/', views.product_detail, name='product-detail'),

    # User Authentication APIs
    path('register/', views.register_user, name='register'),
    path('login/', views.login_user, name='login'),
    path('profile/', views.get_profile, name='profile'),

    # Cart APIs
    path('cart/', views.cart_list, name='cart'),

    # Saved / Wishlist APIs
    path('saved/', views.saved_list, name='saved'),
    path('login/', views.api_login),
]

