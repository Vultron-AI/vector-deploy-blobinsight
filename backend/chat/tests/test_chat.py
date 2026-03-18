from __future__ import annotations

from unittest.mock import patch

import pytest
from rest_framework import status
from rest_framework.test import APIClient

from accounts.models import User
from connectors.connector_llm import (
    ChatCompletionResponse,
    ChatCompletionUsage,
    LLMChatResponse,
)
from files.models import UploadedFile


def _mock_llm_response() -> LLMChatResponse:
    return LLMChatResponse(
        tool="llm.chat",
        variant="claude-sonnet-4.6",
        result=ChatCompletionResponse(
            content="This is a test file containing the text 'hello world'.",
            model="anthropic/claude-sonnet-4.6",
            usage=ChatCompletionUsage(prompt_tokens=10, completion_tokens=20, total_tokens=30),
            finish_reason="stop",
        ),
    )


@pytest.fixture
def uploaded_file(authenticated_client: tuple[APIClient, User]) -> tuple[APIClient, User, UploadedFile]:
    _, user = authenticated_client
    f = UploadedFile.objects.create(
        owner=user,
        original_name="test.txt",
        content_type="text/plain",
    )
    # Save some content
    from django.core.files.base import ContentFile
    f.file.save("test.txt", ContentFile(b"hello world"), save=True)
    return authenticated_client[0], user, f


@pytest.mark.django_db
class TestChat:
    @patch("chat.views.call_llm_chat")
    def test_chat_with_valid_file(
        self,
        mock_llm: object,
        uploaded_file: tuple[APIClient, User, UploadedFile],
    ) -> None:
        client, _, f = uploaded_file
        mock_llm.return_value = _mock_llm_response()  # type: ignore[attr-defined]
        response = client.post(
            "/api/chat/",
            {"file_id": str(f.id), "message": "What is in this file?"},
            format="json",
        )
        assert response.status_code == status.HTTP_200_OK
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 0

    def test_chat_missing_file_id(self, authenticated_client: tuple[APIClient, User]) -> None:
        client, _ = authenticated_client
        response = client.post("/api/chat/", {"message": "hello"}, format="json")
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_chat_invalid_file_id(self, authenticated_client: tuple[APIClient, User]) -> None:
        client, _ = authenticated_client
        response = client.post(
            "/api/chat/",
            {"file_id": "00000000-0000-0000-0000-000000000000", "message": "hello"},
            format="json",
        )
        assert response.status_code == status.HTTP_404_NOT_FOUND

    def test_chat_unauthenticated(self, api_client: APIClient) -> None:
        response = api_client.post(
            "/api/chat/",
            {"file_id": "00000000-0000-0000-0000-000000000000", "message": "hello"},
            format="json",
        )
        assert response.status_code == status.HTTP_401_UNAUTHORIZED
