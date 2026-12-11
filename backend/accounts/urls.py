from django.urls import path
from .views import (PatientListAPIView, CustomAuthToken, PatientRegistrationAPIView,
)
urlpatterns = [
    path('patients/', PatientListAPIView.as_view(), name='patient-list'),
    path('login/', CustomAuthToken.as_view(), name='api-login'),
    path('register/', PatientRegistrationAPIView.as_view(), name='patient-registration'),
]