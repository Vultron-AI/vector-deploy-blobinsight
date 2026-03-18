# Connector Test App

## What This Is
A minimal test application for validating Vector's blob store, LLM, and auth connectors. Users sign in with Google, upload a file, and ask an AI to describe what they uploaded. That's it — nothing more.

## Core Value
Proving that auth, file storage, and AI chat all work end-to-end in the simplest possible flow.

## Target Users
The app owner (developer/entrepreneur) testing Vector's connector infrastructure. End users are just the app owner themselves or testers.

## Context
This is a connector smoke test, not a product for real end users. The goal is to exercise three Vector services — Authentication (Google OAuth), blob storage (file upload), and LLM (AI description of uploaded files) — in one minimal app. Keep everything as simple as possible.

## Key Features

### 1. Google Sign-In
- Single sign-in option: Google OAuth
- No registration flow, no profile page, no settings
- After login, user lands directly on the main (and only) screen

### 2. File Upload
- Simple drag-and-drop or click-to-upload area
- Accepts any common file type (images, PDFs, text files)
- Uploaded file is stored via the blob store connector
- Show the uploaded file name and a thumbnail/icon after upload
- One file at a time is fine — no need for multi-file management
- User can replace the current file by uploading a new one

### 3. AI Chat
- Single text input below the file upload area
- User types a question like "What is this file?" or "Describe this image"
- The app sends the file (or file reference) plus the user's message to the LLM connector
- AI response is displayed below the input
- Simple message history for the current session (no persistence needed across sessions)
- The AI should have access to the uploaded file content to describe it

## User Flows

### Primary Flow
1. User arrives at the app → sees Google sign-in button
2. User signs in with Google → lands on the main screen
3. Main screen shows: file upload area (top), chat area (bottom)
4. User uploads a file → file name/preview appears in the upload area
5. User types a question about the file in the chat input → hits send
6. AI responds with a description/answer about the uploaded file
7. User can continue asking questions or upload a different file

### Edge Cases
- User tries to chat without uploading a file → show a gentle prompt to upload first
- File upload fails → show an error message
- AI request fails → show an error message in the chat area

## Data & Integrations

### Vector Services Used
- **Authentication**: Google OAuth for sign-in
- **Blob Store**: File upload storage
- **LLM**: AI-powered file description (Claude or any available model)

### Data Model
- Minimal: no persistent data beyond the blob store for uploaded files
- Chat history is session-only (in-memory/client-side)
- No database tables needed beyond what auth requires

## Architecture
Backend required (Django + DRF API). The app needs:
- Authentication (Google OAuth via Vector's auth connector)
- Server-side file upload handling (blob store connector)
- Server-side LLM API calls (passing file content to the AI)

The backend is thin — just three endpoints:
1. Auth (handled by Vector's auth connector)
2. File upload (POST file → blob store, return file reference)
3. Chat (POST message + file reference → LLM → return AI response)

Frontend is a single page with two sections: file upload and chat.
