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

    def validate(self, data):
        payment_method = data.get('payment_method', 'mpesa')
        phone_number = data.get('phone_number')

        if payment_method == 'mpesa':
            if not phone_number:
                raise serializers.ValidationError({
                    'phone_number': 'Phone number is required for M-Pesa payments.'
                })

            import re

            phone_number = phone_number.replace(' ', '').replace('-', '')

            if not re.fullmatch(r'(07|01)\d{8}', phone_number):
                raise serializers.ValidationError({
                    'phone_number': 'Enter a valid Kenyan phone number, e.g. 0712345678.'
                })

            data['phone_number'] = phone_number

        elif payment_method == 'pay_at_clinic':
            data['phone_number'] = None

        return data