import { api } from './api'

interface UploadedFile {
  id: string
  original_name: string
  content_type: string
  created_at: string
}

interface ChatResponse {
  response: string
}

interface ChatHistoryItem {
  role: 'user' | 'assistant'
  content: string
}

export async function uploadFile(file: File): Promise<UploadedFile> {
  const formData = new FormData()
  formData.append('file', file)
  const response = await api.post<UploadedFile>('/api/files/upload/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data
}

export async function sendMessage(
  fileId: string,
  message: string,
  history: ChatHistoryItem[]
): Promise<ChatResponse> {
  const response = await api.post<ChatResponse>('/api/chat/', {
    file_id: fileId,
    message,
    history,
  })
  return response.data
}
