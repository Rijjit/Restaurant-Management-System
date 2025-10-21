from rest_framework import viewsets
from .models import MenuItem, Table, Order, Staff
from .serializers import MenuItemSerializer, TableSerializer, OrderSerializer, StaffSerializer
from django.shortcuts import render


# ---- API ViewSets ----
class MenuItemViewSet(viewsets.ModelViewSet):
    queryset = MenuItem.objects.all()
    serializer_class = MenuItemSerializer


class TableViewSet(viewsets.ModelViewSet):
    queryset = Table.objects.all()
    serializer_class = TableSerializer


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer


class StaffViewSet(viewsets.ModelViewSet):
    queryset = Staff.objects.all()
    serializer_class = StaffSerializer


# ---- Frontend View ----
def home(request):
    """Serve the main restaurant frontend."""
    return render(request, 'index.html')
