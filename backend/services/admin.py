
from django.contrib import admin
from .models import Service, Doctor

@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ('name', 'price', 'duration', 'is_active')
    list_filter = ('is_active',)
    search_fields = ('name',)

@admin.register(Doctor)
class DoctorAdmin(admin.ModelAdmin):
    list_display = (
        'full_name',
        'specialization',
        'phone',
        'email',
        'is_available'
    )
    list_filter = ('specialization', 'is_available')
    search_fields = ('full_name', 'specialization')
    filter_horizontal = ('services',)