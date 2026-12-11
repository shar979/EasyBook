
from rest_framework.generics import (
    ListAPIView,
    ListCreateAPIView,
    RetrieveUpdateDestroyAPIView,
)
from rest_framework.permissions import AllowAny, IsAdminUser

from .models import Service, Doctor
from .serializers import ServiceSerializer, DoctorSerializer


# Public endpoint: display active services
class ServiceListAPIView(ListAPIView):
    queryset = Service.objects.filter(is_active=True)
    serializer_class = ServiceSerializer
    permission_classes = [AllowAny]


# Public endpoint: display available doctors
class DoctorListAPIView(ListAPIView):
    queryset = Doctor.objects.filter(is_available=True)
    serializer_class = DoctorSerializer
    permission_classes = [AllowAny]


# Admin endpoint: view all doctors and add a doctor
class AdminDoctorListCreateAPIView(ListCreateAPIView):
    queryset = Doctor.objects.all().order_by('-created_at')
    serializer_class = DoctorSerializer
    permission_classes = [IsAdminUser]


# Admin endpoint: edit or delete an individual doctor
class AdminDoctorDetailAPIView(RetrieveUpdateDestroyAPIView):
    queryset = Doctor.objects.all()
    serializer_class = DoctorSerializer
    permission_classes = [IsAdminUser]


# Admin endpoint: view all services and add a service
class AdminServiceListCreateAPIView(ListCreateAPIView):
    queryset = Service.objects.all().order_by('-created_at')
    serializer_class = ServiceSerializer
    permission_classes = [IsAdminUser]


# Admin endpoint: edit or delete an individual service
class AdminServiceDetailAPIView(RetrieveUpdateDestroyAPIView):
    queryset = Service.objects.all()
    serializer_class = ServiceSerializer
    permission_classes = [IsAdminUser]
