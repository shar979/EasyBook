
from rest_framework.generics import ListAPIView
from rest_framework.permissions import IsAdminUser
from rest_framework import generics
from rest_framework.permissions import AllowAny
from .serializers import PatientRegistrationSerializer
from .models import Patient
from .serializers import PatientSerializer
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.authtoken.models import Token
from rest_framework.response import Response



class CustomAuthToken(ObtainAuthToken):

    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(
            data=request.data,
            context={'request': request}
        )

        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data['user']
        token, created = Token.objects.get_or_create(user=user)

        # Identify the user's role
        if user.is_superuser or user.is_staff:
            role = 'admin'

        elif hasattr(user, 'doctor_profile'):
            role = 'doctor'

        elif hasattr(user, 'patient_profile'):
            role = 'patient'

        else:
            role = 'unknown'

        return Response({
            'token': token.key,
            'user_id': user.pk,
            'username': user.username,
            'role': role,
        })

class PatientListAPIView(ListAPIView):
    queryset = Patient.objects.all()
    serializer_class = PatientSerializer
    permission_classes = [IsAdminUser]

class PatientRegistrationAPIView(generics.CreateAPIView):
    serializer_class = PatientRegistrationSerializer
    permission_classes = [AllowAny]