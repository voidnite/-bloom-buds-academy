import re

from rest_framework import serializers

from .models import Enquiry

# Digits with an optional leading +, spaces, dashes and parentheses allowed.
WHATSAPP_NUMBER_RE = re.compile(r'^\+?[0-9][0-9 ()-]{6,28}$')


class EnquirySerializer(serializers.ModelSerializer):
    """Validated payload for creating website enrolment enquiries."""

    class Meta:
        model = Enquiry
        fields = [
            'id',
            'reference',
            'parent_name',
            'email',
            'whatsapp_number',
            'student_name',
            'child_age',
            'child_grade',
            'country',
            'subject',
            'curriculum',
            'support_goals',
            'preferred_schedule',
            'status',
            'submitted_at',
        ]
        read_only_fields = ['id', 'reference', 'status', 'submitted_at']

    def validate_parent_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError('Please enter the parent or guardian full name.')
        return value

    def validate_student_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Please enter the student's full name.")
        return value

    def validate_whatsapp_number(self, value):
        value = value.strip()
        if not WHATSAPP_NUMBER_RE.match(value):
            raise serializers.ValidationError(
                'Enter a valid WhatsApp number including the country code, e.g. +234 706 219 1221.'
            )
        return value

    def validate_support_goals(self, value):
        value = value.strip()
        if len(value) < 10:
            raise serializers.ValidationError(
                'Please describe the support you are looking for (at least a short sentence).'
            )
        return value
