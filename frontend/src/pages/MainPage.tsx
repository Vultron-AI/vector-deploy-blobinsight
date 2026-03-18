import { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, Send, FileText, Image, FileCode, File, X, LogOut, Sparkles } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { uploadFile, sendMessage } from '@/services/filesApi'
import { getErrorMessage } from '@/services/api'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface UploadedFileInfo {
  id: string
  original_name: string
  content_type: string
}

function getFileIcon(contentType: string) {
  if (contentType.startsWith('image/')) return Image
  if (contentType.startsWith('text/') || contentType.includes('json') || contentType.includes('javascript') || contentType.includes('xml'))
    return FileCode
  return FileText
}

function FileTypeTag({ contentType }: { contentType: string }) {
  const ext = contentType.split('/').pop()?.toUpperCase() || 'FILE'
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
      style={{ background: 'var(--palette-primary-light)', color: 'var(--color-accent)' }}
    >
      {ext}
    </span>
  )
}

export function MainPage() {
  const { user, logout } = useAuth()
  const [file, setFile] = useState<UploadedFileInfo | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [chatError, setChatError] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleFile = useCallback(async (f: globalThis.File) => {
    setUploading(true)
    setUploadError(null)
    try {
      const result = await uploadFile(f)
      setFile(result)
      setMessages([])
    } catch (err) {
      setUploadError(getErrorMessage(err))
    } finally {
      setUploading(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }, [handleFile])

  const handleSend = useCallback(async () => {
    if (!input.trim() || !file || sending) return
    const userMsg = input.trim()
    setInput('')
    setChatError(null)
    const newMessages: ChatMessage[] = [...messages, { role: 'user', content: userMsg }]
    setMessages(newMessages)
    setSending(true)
    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }))
      const result = await sendMessage(file.id, userMsg, history)
      setMessages([...newMessages, { role: 'assistant', content: result.response }])
    } catch (err) {
      setChatError(getErrorMessage(err))
    } finally {
      setSending(false)
    }
  }, [input, file, sending, messages])

  const Icon = file ? getFileIcon(file.content_type) : File

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: 'var(--color-bg)', color: 'var(--color-fg)', fontFamily: 'var(--font-body)' }}
    >
      {/* Header */}
      <header
        className="flex items-center justify-between px-4 md:px-8 py-3 shrink-0"
        style={{ borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface)' }}
      >
        <span
          style={{
            fontFamily: 'var(--font-heading)',
            fontWeight: 700,
            fontSize: '1rem',
            color: 'var(--color-fg)',
            letterSpacing: '-0.01em',
          }}
        >
          Connector Test
        </span>
        <div className="flex items-center gap-3">
          {user && (
            <div className="flex items-center gap-2">
              {user.picture ? (
                <img
                  src={user.picture}
                  alt={user.full_name}
                  className="w-7 h-7 rounded-full"
                  style={{ border: '2px solid var(--color-border)' }}
                />
              ) : (
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: 'var(--color-accent)', color: '#fff' }}
                >
                  {(user.first_name?.[0] || user.email[0]).toUpperCase()}
                </div>
              )}
              <span className="hidden md:inline text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                {user.full_name}
              </span>
            </div>
          )}
          <Button variant="ghost" size="sm" onClick={logout} className="gap-1.5">
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Sign out</span>
          </Button>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex flex-col max-w-3xl w-full mx-auto px-4 md:px-8 py-6 gap-6 overflow-hidden">
        {/* File Upload Section */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="shrink-0"
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) handleFile(f)
              e.target.value = ''
            }}
          />

          {!file ? (
            <div
              data-testid="file-upload.dropzone"
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="relative rounded-xl border-2 border-dashed p-8 md:p-10 text-center cursor-pointer transition-all"
              style={{
                borderColor: dragOver ? 'var(--color-accent)' : 'var(--color-border)',
                background: dragOver ? 'var(--palette-primary-light)' : 'var(--color-surface)',
              }}
            >
              {uploading ? (
                <div className="flex flex-col items-center gap-3">
                  <Spinner className="h-6 w-6" />
                  <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Uploading...</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center"
                    style={{ background: 'var(--palette-primary-light)' }}
                  >
                    <Upload className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
                  </div>
                  <div>
                    <p className="font-medium text-sm" style={{ color: 'var(--color-fg)' }}>
                      Drop a file here or click to upload
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
                      Any file type supported
                    </p>
                  </div>
                </div>
              )}
              {uploadError && (
                <p className="mt-3 text-xs" style={{ color: 'var(--color-error)' }}>{uploadError}</p>
              )}
            </div>
          ) : (
            <div
              className="flex items-center gap-3 rounded-xl border p-4"
              style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: 'var(--palette-primary-light)' }}
              >
                <Icon className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
              </div>
              <div className="flex-1 min-w-0">
                <p
                  data-testid="file-upload.filename"
                  className="text-sm font-medium truncate"
                  style={{ color: 'var(--color-fg)' }}
                >
                  {file.original_name}
                </p>
                <FileTypeTag contentType={file.content_type} />
              </div>
              <button
                onClick={() => { setFile(null); setMessages([]) }}
                className="p-1.5 rounded-md transition-colors"
                style={{ color: 'var(--color-muted)' }}
                title="Remove file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </motion.div>

        {/* Chat Section */}
        <div className="flex-1 flex flex-col min-h-0 rounded-xl border overflow-hidden"
          style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
        >
          {/* Messages */}
          <div
            data-testid="chat.message-list"
            className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4"
          >
            {messages.length === 0 && !sending && (
              <div className="flex flex-col items-center justify-center h-full text-center py-12">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
                  style={{ background: 'var(--palette-primary-light)' }}
                >
                  <Sparkles className="w-6 h-6" style={{ color: 'var(--color-accent)' }} />
                </div>
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--color-fg)' }}>
                  {file ? 'Ask a question about your file' : 'Upload a file to get started'}
                </p>
                <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                  {file
                    ? `AI will analyze "${file.original_name}" and answer your questions`
                    : 'Once you upload a file, you can chat with AI about its contents'}
                </p>
              </div>
            )}

            <AnimatePresence initial={false}>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className="max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed"
                    style={
                      msg.role === 'user'
                        ? { background: 'var(--color-accent)', color: '#fff' }
                        : { background: 'var(--color-surface-alt)', color: 'var(--color-fg)' }
                    }
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {sending && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div
                  className="rounded-xl px-4 py-3 flex items-center gap-2"
                  style={{ background: 'var(--color-surface-alt)' }}
                >
                  <Spinner className="h-3.5 w-3.5" />
                  <span className="text-sm" style={{ color: 'var(--color-muted)' }}>Thinking...</span>
                </div>
              </motion.div>
            )}

            {chatError && (
              <p className="text-xs text-center" style={{ color: 'var(--color-error)' }}>{chatError}</p>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div
            className="shrink-0 p-3 md:p-4"
            style={{ borderTop: '1px solid var(--color-border)' }}
          >
            {!file && (
              <p className="text-xs mb-2 text-center" style={{ color: 'var(--color-warning)' }}>
                Upload a file first to start chatting
              </p>
            )}
            <form
              onSubmit={(e) => { e.preventDefault(); handleSend() }}
              className="flex gap-2"
            >
              <input
                data-testid="chat.input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={file ? 'Ask about your file...' : 'Upload a file first'}
                disabled={!file || sending}
                className="flex-1 rounded-lg px-4 py-2.5 text-sm outline-none transition-colors disabled:opacity-50"
                style={{
                  background: 'var(--color-bg)',
                  color: 'var(--color-fg)',
                  border: '1px solid var(--color-border)',
                }}
              />
              <Button
                data-testid="chat.send-button"
                type="submit"
                disabled={!file || !input.trim() || sending}
                size="default"
                className="shrink-0 gap-1.5"
              >
                <Send className="w-4 h-4" />
                <span className="hidden md:inline">Send</span>
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MainPage
