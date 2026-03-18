# Plan: Connector Test App — File Upload + AI Chat

Generated: 2026-03-17
Source: Project.md

## Overview
Build a minimal connector smoke-test app where authenticated users upload a file and ask an AI to describe it. The backend handles file storage (Django FileSystemStorage) and LLM calls (Vector LLM connector). The frontend is a single authenticated page with a file upload area and a session-based chat.

## Tasks

### task-1 Backend: Create `files` Django app for file upload
**Description:** Create a new `files` Django app at `backend/files/`. Add a `UploadedFile` model (inherits `shared.models.BaseModel`) with fields: `owner` (FK to User), `original_name` (CharField), `file` (FileField), `content_type` (CharField). Create a DRF `FileUploadView` (POST) that accepts a multipart file upload, stores it via Django's default FileSystemStorage, and returns the file ID, name, and content type. Create a serializer for the response. Add `"files"` to `INSTALLED_APPS` in `config/settings.py`. Wire URLs at `api/files/` in `config/urls.py`. Configure `MEDIA_ROOT` and `MEDIA_URL` in settings. Generate the migration.
**Context:** `backend/config/settings.py`, `backend/config/urls.py`, `backend/shared/models.py`, `backend/accounts/models.py`
**Creates:** `backend/files/__init__.py`, `backend/files/apps.py`, `backend/files/models.py`, `backend/files/serializers.py`, `backend/files/views.py`, `backend/files/urls.py`, `backend/files/migrations/0001_initial.py`
**Modifies:** `backend/config/settings.py`, `backend/config/urls.py`
**Depends on:** None
**Verification:** `cd backend && uv run python manage.py makemigrations --check --dry-run` succeeds. `uv run python manage.py migrate` succeeds. The upload endpoint is registered at `/api/files/upload/`.

### task-2 Backend: Create `chat` Django app for AI chat
**Description:** Create a new `chat` Django app at `backend/chat/`. Add a single `ChatView` (POST) that accepts `{ message: string, file_id: uuid }`. The view loads the `UploadedFile`, reads its content (for text files, read as text; for images, describe as base64 or note the file type; for PDFs/binary, note the file type and name). Build a prompt with the file context and user message, call `call_llm_chat` from `connectors/connector_llm.py` using `ConnectorVariant.CLAUDE_SONNET_4_6`, and return `{ response: string }`. Support an optional `history` field (list of `{role, content}`) for multi-turn conversation. Add `"chat"` to `INSTALLED_APPS`. Wire URLs at `api/chat/` in `config/urls.py`.
**Context:** `backend/connectors/connector_llm.py`, `backend/files/models.py` (from task-1), `backend/config/settings.py`, `backend/config/urls.py`
**Creates:** `backend/chat/__init__.py`, `backend/chat/apps.py`, `backend/chat/views.py`, `backend/chat/urls.py`
**Modifies:** `backend/config/settings.py`, `backend/config/urls.py`
**Depends on:** task-1
**Verification:** The chat endpoint is registered at `/api/chat/`. Sending a POST with a valid file_id and message returns a 200 with an AI response.

### task-3 Frontend: Create API service layer
**Description:** Create `frontend/src/services/filesApi.ts` with functions: `uploadFile(file: File): Promise<{id, original_name, content_type}>` (multipart POST to `/api/files/upload/`), and `sendMessage(fileId: string, message: string, history: Array<{role, content}>): Promise<{response: string}>` (POST to `/api/chat/`). Import `api` from `./api`. For the file upload, use `FormData` and set the content type to `multipart/form-data`.
**Context:** `frontend/src/services/api.ts`
**Creates:** `frontend/src/services/filesApi.ts`
**Modifies:** None
**Depends on:** None
**Verification:** TypeScript compiles without errors. Functions match the backend API contracts from task-1 and task-2.

### task-4 Frontend: Create LandingPage with auth integration
**Description:** Create `frontend/src/pages/LandingPage.tsx` — a simple public landing page for the connector test app. Show the app name ("Connector Test"), a brief description ("Upload a file and ask AI about it"), and sign-in / sign-up buttons using `<LoginButton />` and `<SignupButton />` from `@/components/auth/`. Add the authenticated redirect: if `isAuthenticated`, redirect to `/app`. Use `useAuth` hook. Keep the design minimal — centered card with the app description and auth buttons.
**Context:** `frontend/src/hooks/useAuth.ts`, `frontend/src/components/auth/LoginButton.tsx`, `frontend/src/components/auth/SignupButton.tsx`, `frontend/src/components/ui/Button.tsx`
**Creates:** `frontend/src/pages/LandingPage.tsx`
**Modifies:** None
**Depends on:** None
**Verification:** Component renders without errors. Shows login/signup buttons when not authenticated. Redirects to `/app` when authenticated.

### task-5 Frontend: Build main app page (FileUpload + Chat)
**Description:** Create `frontend/src/pages/MainPage.tsx` — the single authenticated page. Layout: header with user info and sign-out button (from `useAuth`), then two sections stacked vertically. **File Upload section (top):** drag-and-drop zone or click-to-upload area. Show file name, type icon, and a "Replace" option after upload. Use `uploadFile` from `filesApi`. **Chat section (bottom):** message list displaying user and AI messages, a text input with send button. Use `sendMessage` from `filesApi`. Maintain chat history in React state (session only). If no file is uploaded and user tries to chat, show a gentle prompt. Handle loading and error states. Use existing UI components (`Button`, `Spinner`) and design tokens from `tokens.css`. Add `data-testid` attributes: `file-upload.dropzone`, `file-upload.filename`, `chat.message-list`, `chat.input`, `chat.send-button`. Make responsive: stack vertically on all sizes, appropriate padding on mobile vs desktop.
**Context:** `frontend/src/services/filesApi.ts` (from task-3), `frontend/src/hooks/useAuth.ts`, `frontend/src/components/ui/index.ts`, `frontend/src/components/ui/Button.tsx`, `frontend/src/components/ui/Spinner.tsx`
**Creates:** `frontend/src/pages/MainPage.tsx`
**Modifies:** None
**Depends on:** task-3, task-4
**Verification:** Component renders. File upload area accepts files. Chat input and send button are present. data-testid attributes are set.

### task-6 Frontend: Wire routing and auth in App.tsx
**Description:** Update `frontend/src/App.tsx` to add React Router (`BrowserRouter`, `Routes`, `Route`). Set up routes: `/` → `LandingPage`, `/auth/callback` → `AuthCallback`, `/app` → `MainPage` (protected — redirect to `/` if not authenticated). Create a simple `ProtectedRoute` wrapper component inline or as a small component that checks `useAuth().isAuthenticated` and redirects unauthenticated users to `/`. Import all page components.
**Context:** `frontend/src/App.tsx`, `frontend/src/pages/LandingPage.tsx` (task-4), `frontend/src/pages/MainPage.tsx` (task-5), `frontend/src/pages/AuthCallback.tsx`
**Creates:** None
**Modifies:** `frontend/src/App.tsx`
**Depends on:** task-4, task-5
**Verification:** App renders in browser. Navigating to `/` shows landing page. `/app` redirects to `/` if not authenticated. `/auth/callback` handles OAuth flow.

### task-7 Backend: Add tests for file upload and chat endpoints
**Description:** Create test files `backend/files/tests/__init__.py`, `backend/files/tests/test_upload.py` and `backend/chat/tests/__init__.py`, `backend/chat/tests/test_chat.py`. Test file upload: authenticated user can upload a file, receives correct response shape, unauthenticated request returns 401. Test chat: authenticated user can send a message with a valid file_id (mock the LLM connector call), missing file_id returns 400, invalid file_id returns 404. Use `pytest` with DRF's `APIClient`. Mock `call_llm_chat` to avoid real API calls.
**Context:** `backend/files/views.py` (task-1), `backend/chat/views.py` (task-2), `backend/accounts/tests/helpers.py`, `backend/conftest.py`
**Creates:** `backend/files/tests/__init__.py`, `backend/files/tests/test_upload.py`, `backend/chat/tests/__init__.py`, `backend/chat/tests/test_chat.py`
**Modifies:** None
**Depends on:** task-1, task-2
**Verification:** `cd backend && uv run pytest files/ chat/ -v` passes all tests.

### task-8 Frontend: Add Playwright e2e tests
**Description:** Create `frontend/tests/e2e/main-page.spec.ts`. Test: landing page loads with sign-in button visible (`data-testid` or text selector). Test: main page (when authenticated mock is available) shows file upload dropzone and chat area. Test: file upload area shows placeholder text. Test: chat input and send button are present. Use Playwright's `page.goto` and `expect` assertions with semantic selectors.
**Context:** `frontend/tests/e2e/app.spec.ts`, `frontend/src/pages/MainPage.tsx` (task-5), `frontend/src/pages/LandingPage.tsx` (task-4)
**Creates:** `frontend/tests/e2e/main-page.spec.ts`
**Modifies:** None
**Depends on:** task-5, task-6
**Verification:** Playwright tests pass when run against the dev server.

## Summary
- Total tasks: 8
- Files created: ~18
- Files modified: 3 (`config/settings.py`, `config/urls.py`, `App.tsx`)
- Estimated complexity: medium
