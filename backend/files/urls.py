from __future__ import annotations

from django.urls import path

from files.views import FileUploadView

urlpatterns = [
    path("upload/", FileUploadView.as_view(), name="file-upload"),
]
