from django.db import models
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.db.models.functions import Lower

from .managers import UserManager

# Create your models here.


class User(AbstractUser):
    username = None
    first_name = None
    last_name = None


    email = models.EmailField(unique=True)
    full_name = models.CharField(max_length=150)
    phone_number = models.CharField(max_length=32, blank=True)


    objects = UserManager()


    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["full_name"]


    class Meta: 
        constraints = [
            models.UniqueConstraint(
                Lower("email"),
                name = "accounts_user_email_ci_unique"
            )
        ]

    def save(self, *args, **kwargs):
        self.email = self.email.strip().lower()
        super().save(*args, **kwargs)

    def get_full_name(self):
        return self.full_name.strip()


    def get_short_name(self):
        names = self.full_name.split()
        return names[0] if names else self.email


    def __str__(self):
        return self.email
