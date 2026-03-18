from __future__ import annotations

import logging

from rest_framework import serializers, status
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from connectors.connector_llm import (
    ChatMessage,
    ChatCompletionRequest,
    ChatRole,
    ConnectorAPIError,
    ConnectorVariant,
    LLMChatRequest,
    call_llm_chat,
)
from files.models import UploadedFile

logger = logging.getLogger(__name__)

TEXT_CONTENT_TYPES = {
    "text/plain",
    "text/csv",
    "text/html",
    "text/markdown",
    "application/json",
    "application/xml",
    "text/xml",
    "application/javascript",
    "text/css",
}

MAX_TEXT_LENGTH = 50_000


class HistoryItemSerializer(serializers.Serializer):
    role = serializers.ChoiceField(choices=["user", "assistant"])
    content = serializers.CharField()


class ChatRequestSerializer(serializers.Serializer):
    message = serializers.CharField(min_length=1)
    file_id = serializers.UUIDField()
    history = HistoryItemSerializer(many=True, required=False, default=list)


def _build_file_context(uploaded_file: UploadedFile) -> str:
    """Build a description of the file for the LLM prompt."""
    ct = uploaded_file.content_type
    name = uploaded_file.original_name

    if ct in TEXT_CONTENT_TYPES or ct.startswith("text/"):
        try:
            uploaded_file.file.seek(0)
            text = uploaded_file.file.read().decode("utf-8", errors="replace")
            if len(text) > MAX_TEXT_LENGTH:
                text = text[:MAX_TEXT_LENGTH] + "\n... (truncated)"
            return f"The user uploaded a text file named '{name}' ({ct}). Here is its content:\n\n{text}"
        except Exception:
            return f"The user uploaded a file named '{name}' ({ct}), but it could not be read as text."

    if ct.startswith("image/"):
        return f"The user uploaded an image file named '{name}' ({ct}). Describe what you know about this file type and help the user based on the filename."

    return f"The user uploaded a file named '{name}' (type: {ct}). Help the user based on what you can infer from the filename and type."


class ChatView(APIView):
    def post(self, request: Request) -> Response:
        serializer = ChatRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            uploaded_file = UploadedFile.objects.get(
                id=data["file_id"], owner=request.user
            )
        except UploadedFile.DoesNotExist:
            return Response(
                {"detail": "File not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        file_context = _build_file_context(uploaded_file)

        messages: list[ChatMessage] = [
            ChatMessage(
                role=ChatRole.SYSTEM,
                content=f"You are a helpful assistant that answers questions about uploaded files.\n\n{file_context}",
            ),
        ]

        for item in data["history"]:
            messages.append(
                ChatMessage(
                    role=ChatRole(item["role"]),
                    content=item["content"],
                )
            )

        messages.append(
            ChatMessage(role=ChatRole.USER, content=data["message"])
        )

        try:
            llm_request = LLMChatRequest(
                variant=ConnectorVariant.CLAUDE_SONNET_4_6,
                arguments=ChatCompletionRequest(messages=messages),
            )
            llm_response = call_llm_chat(llm_request, user=request.user)
            return Response({"response": llm_response.result.content})
        except ConnectorAPIError as e:
            logger.exception("LLM connector error: %s", e)
            return Response(
                {"detail": "AI service is temporarily unavailable."},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except Exception as e:
            logger.exception("Unexpected error calling LLM: %s", e)
            return Response(
                {"detail": "An unexpected error occurred."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
