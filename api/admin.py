

# Register your models here.
from django.contrib import admin
from .models import MenuItem, Table, Order, Staff

# Register your models to show them in the admin panel
@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'category', 'price', 'image')
    search_fields = ('name', 'category')

@admin.register(Table)
class TableAdmin(admin.ModelAdmin):
    list_display = ('id', 'number', 'capacity')
    search_fields = ('number',)

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'table', 'status', 'created_at')
    list_filter = ('status',)
    search_fields = ('table__number',)

@admin.register(Staff)
class StaffAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'role')
    search_fields = ('name', 'role')
