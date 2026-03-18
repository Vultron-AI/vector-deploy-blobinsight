from __future__ import annotations

from django.conf import settings
from django.db import models

from shared.models import BaseModel


class UploadedFile(BaseModel):
    """A file uploaded by a user."""

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="uploaded_files",
    )
    original_name = models.CharField(max_length=255)
    file = models.FileField(upload_to="uploads/%Y/%m/%d/")
    content_type = models.CharField(max_length=255)

    class Meta:
        db_table = "uploaded_files"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.original_name
