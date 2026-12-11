
from rest_framework import serializers
from .models import Appointment

class AppointmentSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(
        source='patient.user.get_full_name',
        read_only=True
    )

    doctor_name = serializers.CharField(
        source='doctor.full_name',
        read_only=True
    )

    service_name = serializers.CharField(
        source='service.name',
        read_only=True
    )

    class Meta:
        model = Appointment
        fields = '__all__'
        read_only_fields = ('patient', 'status', 'created_at')