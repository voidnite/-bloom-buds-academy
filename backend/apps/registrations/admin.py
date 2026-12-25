from django.contrib import admin

from .models import Enquiry


@admin.register(Enquiry)
class EnquiryAdmin(admin.ModelAdmin):
    """Django Admin view of every submitted enrolment enquiry (PostgreSQL)."""

    list_display = (
        'reference',
        'parent_name',
        'email',
        'whatsapp_number',
        'student_name',
        'child_age',
        'child_grade',
        'country',
        'subject',
        'status',
        'submitted_at',
    )
    list_filter = ('status', 'submitted_at', 'country')
    search_fields = (
        'reference',
        'parent_name',
        'email',
        'whatsapp_number',
        'student_name',
        'child_grade',
        'country',
        'subject',
        'curriculum',
        'support_goals',
        'preferred_schedule',
    )
    list_editable = ('status',)
    ordering = ('-submitted_at',)
    date_hierarchy = 'submitted_at'

    fieldsets = (
        ('Registration', {
            'fields': ('reference', 'submitted_at'),
        }),
        ('Parent / Guardian', {
            'fields': ('parent_name', 'email', 'whatsapp_number'),
        }),
        ('Student', {
            'fields': ('student_name', 'child_age', 'child_grade', 'country'),
        }),
        ('Learning Requirements', {
            'fields': ('subject', 'curriculum', 'support_goals', 'preferred_schedule'),
        }),
        ('Enquiry Management', {
            'fields': ('status',),
        }),
    )
    readonly_fields = ('reference', 'submitted_at')
