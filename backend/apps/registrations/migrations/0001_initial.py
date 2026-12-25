import django.core.validators
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name='Enquiry',
            fields=[
                ('id', models.BigAutoField(primary_key=True, serialize=False, auto_created=True, verbose_name='ID')),
                ('parent_name', models.CharField(max_length=255, verbose_name='Parent/guardian full name')),
                ('email', models.EmailField(max_length=254, verbose_name='Email address')),
                ('whatsapp_number', models.CharField(help_text='Include the country code, e.g. +234 706 219 1221.', max_length=30, verbose_name='WhatsApp phone number (with country code)')),
                ('child_age', models.PositiveSmallIntegerField(validators=[django.core.validators.MinValueValidator(2), django.core.validators.MaxValueValidator(20)], verbose_name="Child's age")),
                ('child_grade', models.CharField(max_length=120, verbose_name="Child's current grade/year group")),
                ('country', models.CharField(max_length=120, verbose_name='Country of residence')),
                ('subject', models.CharField(max_length=255, verbose_name='Subject or learning area required')),
                ('curriculum', models.CharField(blank=True, default='', max_length=255, verbose_name='School curriculum (if known)')),
                ('support_goals', models.TextField(verbose_name='What would you like your child to improve or receive support with?')),
                ('preferred_schedule', models.CharField(blank=True, default='', max_length=255, verbose_name='Preferred lesson days or times')),
                ('status', models.CharField(choices=[('new', 'New'), ('reviewed', 'Reviewed'), ('contacted', 'Contacted'), ('enrolled', 'Enrolled'), ('closed', 'Closed')], db_index=True, default='new', max_length=20, verbose_name='Enquiry status')),
                ('submitted_at', models.DateTimeField(auto_now_add=True, db_index=True, verbose_name='Submission date')),
                ('updated_at', models.DateTimeField(auto_now=True)),
            ],
            options={
                'verbose_name': 'Enquiry',
                'verbose_name_plural': 'Enquiries',
                'ordering': ['-submitted_at'],
            },
        ),
    ]
