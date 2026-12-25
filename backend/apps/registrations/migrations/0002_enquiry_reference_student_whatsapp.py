import django.core.validators
from django.db import migrations, models


def populate_reference(apps, schema_editor):
    """Backfill REG-#### references for any enquiries saved before this field."""
    Enquiry = apps.get_model('registrations', 'Enquiry')
    for enquiry in Enquiry.objects.filter(reference='').order_by('pk'):
        enquiry.reference = f'REG-{enquiry.pk:04d}'
        Enquiry.objects.filter(pk=enquiry.pk).update(reference=enquiry.reference)


class Migration(migrations.Migration):

    dependencies = [
        ('registrations', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='enquiry',
            name='reference',
            field=models.CharField(
                blank=True, db_index=True, default='', editable=False,
                max_length=20, unique=False, verbose_name='Registration reference',
            ),
        ),
        migrations.AddField(
            model_name='enquiry',
            name='student_name',
            field=models.CharField(default='', max_length=255, verbose_name="Student's full name"),
        ),
        migrations.AddField(
            model_name='enquiry',
            name='whatsapp_status',
            field=models.CharField(
                choices=[('pending', 'Pending'), ('sent', 'Sent'), ('failed', 'Failed')],
                db_index=True, default='pending', max_length=12,
                verbose_name='WhatsApp notification status',
            ),
        ),
        migrations.AddField(
            model_name='enquiry',
            name='whatsapp_message_id',
            field=models.CharField(blank=True, default='', max_length=64, verbose_name='WhatsApp message ID'),
        ),
        migrations.AddField(
            model_name='enquiry',
            name='whatsapp_sent_at',
            field=models.DateTimeField(blank=True, null=True, verbose_name='WhatsApp delivery attempt time'),
        ),
        migrations.AddField(
            model_name='enquiry',
            name='whatsapp_attempts',
            field=models.PositiveSmallIntegerField(default=0, verbose_name='Delivery attempts'),
        ),
        migrations.AddField(
            model_name='enquiry',
            name='whatsapp_error',
            field=models.TextField(blank=True, default='', verbose_name='WhatsApp error details'),
        ),
        migrations.RunPython(populate_reference, migrations.RunPython.noop),
        migrations.AlterField(
            model_name='enquiry',
            name='reference',
            field=models.CharField(
                blank=True, db_index=True, default='', editable=False,
                max_length=20, unique=True, verbose_name='Registration reference',
            ),
        ),
        migrations.AlterField(
            model_name='enquiry',
            name='child_age',
            field=models.PositiveSmallIntegerField(
                validators=[django.core.validators.MinValueValidator(2), django.core.validators.MaxValueValidator(20)],
                verbose_name="Child's age",
            ),
        ),
    ]
