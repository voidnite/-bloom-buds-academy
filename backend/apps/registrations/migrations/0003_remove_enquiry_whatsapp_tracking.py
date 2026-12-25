from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('registrations', '0002_enquiry_reference_student_whatsapp'),
    ]

    operations = [
        migrations.RemoveField(model_name='enquiry', name='whatsapp_status'),
        migrations.RemoveField(model_name='enquiry', name='whatsapp_message_id'),
        migrations.RemoveField(model_name='enquiry', name='whatsapp_sent_at'),
        migrations.RemoveField(model_name='enquiry', name='whatsapp_attempts'),
        migrations.RemoveField(model_name='enquiry', name='whatsapp_error'),
    ]
