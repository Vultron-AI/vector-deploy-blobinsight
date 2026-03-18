from __future__ import annotations

from rest_framework import serializers

from files.models import UploadedFile


class UploadedFileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UploadedFile
        fields = ["id", "original_name", "content_type", "created_at"]
        read_only_fields = fields
