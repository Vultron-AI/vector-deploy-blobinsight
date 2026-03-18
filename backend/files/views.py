from __future__ import annotations

from rest_framework import status
from rest_framework.parsers import MultiPartParser
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from files.models import UploadedFile
from files.serializers import UploadedFileSerializer


class FileUploadView(APIView):
    parser_classes = [MultiPartParser]

    def post(self, request: Request) -> Response:
        file = request.FILES.get("file")
        if not file:
            return Response(
                {"detail": "No file provided."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        uploaded = UploadedFile.objects.create(
            owner=request.user,
            original_name=file.name,
            file=file,
            content_type=file.content_type or "application/octet-stream",
        )
        serializer = UploadedFileSerializer(uploaded)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
