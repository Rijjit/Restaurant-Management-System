# from django.urls import path, include
# from rest_framework.routers import DefaultRouter
# from .views import MenuItemViewSet, TableViewSet, OrderViewSet, StaffViewSet

# router = DefaultRouter()
# router.register(r'menu-items', MenuItemViewSet)
# router.register(r'tables', TableViewSet)
# router.register(r'orders', OrderViewSet)
# router.register(r'staff', StaffViewSet)

# urlpatterns = [
#     path('', include(router.urls)),
# ]


from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MenuItemViewSet, TableViewSet, OrderViewSet
from django.conf import settings
from django.conf.urls.static import static

router = DefaultRouter()
router.register(r'menu-items', MenuItemViewSet)
router.register(r'tables', TableViewSet)
router.register(r'orders', OrderViewSet)
# router.register(r'order-items', OrderItemViewSet)


urlpatterns = [
    path('', include(router.urls)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
