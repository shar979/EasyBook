
from rest_framework.response import Response
from rest_framework.generics import ListCreateAPIView, UpdateAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied, ValidationError

from .models import Appointment
from .serializers import AppointmentSerializer


class AppointmentListCreateAPIView(ListCreateAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        # Admins can see all appointments
        if user.is_staff:
            return Appointment.objects.select_related(
                'patient', 'doctor', 'service'
            ).all()

        # Patients can see their own appointments
        if hasattr(user, 'patient_profile'):
            return Appointment.objects.filter(
                patient=user.patient_profile
            ).select_related('patient', 'doctor', 'service')

        # Doctors can see appointments assigned to them
        if hasattr(user, 'doctor_profile'):
            return Appointment.objects.filter(
                doctor=user.doctor_profile
            ).select_related('patient', 'doctor', 'service')

        return Appointment.objects.none()

    def perform_create(self, serializer):
        if not hasattr(self.request.user, 'patient_profile'):
            raise PermissionDenied(
                "Only patients can book appointments."
            )

        serializer.save(patient=self.request.user.patient_profile)


class AppointmentStatusUpdateAPIView(UpdateAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['patch', 'options', 'head']

    def get_queryset(self):
        user = self.request.user

        if user.is_staff:
            return Appointment.objects.all()

        if hasattr(user, 'doctor_profile'):
            return Appointment.objects.filter(
                doctor=user.doctor_profile
            )

        return Appointment.objects.none()

    def update(self, request, *args, **kwargs):
        appointment = self.get_object()

        new_status = request.data.get('status')

        # Define allowed status transitions
        allowed_transitions = {
            'Pending': ['Approved', 'Cancelled'],
            'Approved': ['Completed', 'Cancelled'],
        }

        if new_status not in allowed_transitions.get(
            appointment.status, []
        ):
            raise ValidationError({
                'status': (
                    f"Cannot change appointment from "
                    f"{appointment.status} to {new_status}."
                )
            })

        appointment.status = new_status
        appointment.save(update_fields=['status'])

        serializer = self.get_serializer(appointment)
        return Response(serializer.data)
