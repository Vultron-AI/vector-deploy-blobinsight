from __future__ import annotations

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework import status
from rest_framework.test import APIClient

from accounts.models import User


@pytest.mark.django_db
class TestFileUpload:
    def test_upload_file_authenticated(self, authenticated_client: tuple[APIClient, User]) -> None:
        client, user = authenticated_client
        file = SimpleUploadedFile("test.txt", b"hello world", content_type="text/plain")
        response = client.post("/api/files/upload/", {"file": file}, format="multipart")
        assert response.status_code == status.HTTP_201_CREATED
        data = response.json()
        assert data["original_name"] == "test.txt"
        assert data["content_type"] == "text/plain"
        assert "id" in data

    def test_upload_file_unauthenticated(self, api_client: APIClient) -> None:
        file = SimpleUploadedFile("test.txt", b"hello world", content_type="text/plain")
        response = api_client.post("/api/files/upload/", {"file": file}, format="multipart")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_upload_no_file(self, authenticated_client: tuple[APIClient, User]) -> None:
        client, _ = authenticated_client
        response = client.post("/api/files/upload/", {}, format="multipart")
        assert response.status_code == status.HTTP_400_BAD_REQUEST
