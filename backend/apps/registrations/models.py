from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Enquiry(models.Model):
    """Parent/guardian enrolment enquiry submitted from the website form."""

    class Status(models.TextChoices):
        NEW = 'new', 'New'
        REVIEWED = 'reviewed', 'Reviewed'
        CONTACTED = 'contacted', 'Contacted'
        ENROLLED = 'enrolled', 'Enrolled'
        CLOSED = 'closed', 'Closed'

    # ── Registration reference (e.g. REG-0001), assigned after first save ────
    reference = models.CharField(
        'Registration reference',
        max_length=20,
        unique=True,
        editable=False,
        blank=True,
        default='',
        db_index=True,
    )

    # ── Parent / guardian contact ────────────────────────────────────────────
    parent_name = models.CharField('Parent/guardian full name', max_length=255)
    email = models.EmailField('Email address')
    whatsapp_number = models.CharField(
        'WhatsApp phone number (with country code)',
        max_length=30,
        help_text='Include the country code, e.g. +234 706 219 1221.',
    )

    # ── Child details ────────────────────────────────────────────────────────
    student_name = models.CharField("Student's full name", max_length=255)
    child_age = models.PositiveSmallIntegerField(
        "Child's age",
        validators=[MinValueValidator(2), MaxValueValidator(20)],
    )
    child_grade = models.CharField("Child's current grade/year group", max_length=120)
    country = models.CharField('Country of residence', max_length=120)

    # ── Learning requirements ────────────────────────────────────────────────
    subject = models.CharField('Subject or learning area required', max_length=255)
    curriculum = models.CharField(
        'School curriculum (if known)',
        max_length=255,
        blank=True,
        default='',
    )
    support_goals = models.TextField("What would you like your child to improve or receive support with?")
    preferred_schedule = models.CharField(
        'Preferred lesson days or times',
        max_length=255,
        blank=True,
        default='',
    )

    # ── Enquiry management ────────────────────────────────────────────────────
    status = models.CharField(
        'Enquiry status',
        max_length=20,
        choices=Status.choices,
        default=Status.NEW,
        db_index=True,
    )
    submitted_at = models.DateTimeField('Submission date', auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    # ── WhatsApp notification delivery tracking is not used — enrolment
    #    follow-up happens via parent-initiated WhatsApp Click-to-Chat. ──────

    class Meta:
        ordering = ['-submitted_at']
        verbose_name = 'Enquiry'
        verbose_name_plural = 'Enquiries'

    def save(self, *args, **kwargs):
        """Insert first, then assign the human-friendly reference from the pk.

        Two writes keep the reference both sequential (REG-0001, REG-0002, …)
        and race-free, because it derives from the database primary key.
        """
        super().save(*args, **kwargs)
        if not self.reference:
            self.reference = f'REG-{self.pk:04d}'
            super().save(update_fields=['reference'])

    def __str__(self):
        return f'{self.reference or "REG-?"} — {self.parent_name} — {self.subject} ({self.submitted_at:%Y-%m-%d})'
