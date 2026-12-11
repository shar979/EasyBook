
from django.urls import path

from .views import (
    ServiceListAPIView,
    DoctorListAPIView,
    AdminDoctorListCreateAPIView,
    AdminDoctorDetailAPIView,
    AdminServiceListCreateAPIView,
    AdminServiceDetailAPIView,
)

urlpatterns = [
    path('services/', ServiceListAPIView.as_view(), name='service-list'),
    path('doctors/', DoctorListAPIView.as_view(), name='doctor-list'),

    path('admin/doctors/', AdminDoctorListCreateAPIView.as_view(), name='admin-doctor-list-create'),
    path('admin/doctors/<int:pk>/', AdminDoctorDetailAPIView.as_view(), name='admin-doctor-detail'),

    path('admin/services/', AdminServiceListCreateAPIView.as_view(), name='admin-service-list-create'),
    path('admin/services/<int:pk>/', AdminServiceDetailAPIView.as_view(), name='admin-service-detail'),
]
