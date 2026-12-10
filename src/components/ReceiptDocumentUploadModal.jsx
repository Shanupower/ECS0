import React, { useState, useEffect, useRef } from 'react'
import {
  FiX,
  FiUpload,
  FiUploadCloud,
  FiFile,
  FiImage,
  FiTrash2,
  FiRefreshCw,
  FiCheckCircle,
  FiPaperclip,
  FiAlertCircle
} from 'react-icons/fi'
import { api } from '../api'
import { useToast } from './ui/Toast.jsx'

const ACCEPT_EXTENSIONS = '.jpg,.jpeg,.png,.gif,.webp,.pdf,.doc,.docx,.xls,.xlsx,.txt'
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain'
])
const ALLOWED_EXT_RE = /\.(jpe?g|png|gif|webp|pdf|docx?|xlsx?|txt)$/i
const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB (matches backend upload middleware)
const MAX_FILES_PER_UPLOAD = 10

function formatFileSize(bytes) {
  const num = Number(bytes || 0)
  if (num >= 1024 * 1024) return `${(num / (1024 * 1024)).toFixed(2)} MB`
  if (num >= 1024) return `${(num / 1024).toFixed(1)} KB`
  return `${num} B`
}

export default function ReceiptDocumentUploadModal({
  open,
  receipt,
  existingFiles,
  token,
  onClose,
  onUploaded
}) {
  const toast = useToast()
  const fileInputRef = useRef(null)
  const [selectedFiles, setSelectedFiles] = useState([])
  const [dragActive, setDragActive] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const receiptId = receipt?._key || receipt?.id || null
  const receiptNo = receipt?.receipt_no || receipt?.receiptNo || receiptId || ''
  const investorName = receipt?.investor_name || receipt?.investorName || ''
  const attachedFiles = Array.isArray(existingFiles)
    ? existingFiles
    : Array.isArray(receipt?.media_files)
      ? receipt.media_files
      : []

  useEffect(() => {
    if (open) {
      setSelectedFiles([])
      setDragActive(false)
      setError('')
    }
  }, [open, receiptId])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !uploading) {
        onClose?.()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, uploading, onClose])

  if (!open || !receipt) return null

  const addCandidateFiles = (fileList) => {
    const incoming = Array.from(fileList || [])
    if (!incoming.length) return

    const errors = []
    const existingKeys = new Set(selectedFiles.map((f) => `${f.name}:${f.size}`))
    const accepted = []

    for (const file of incoming) {
      const key = `${file.name}:${file.size}`
      if (existingKeys.has(key)) continue

      if (file.size > MAX_FILE_SIZE) {
        errors.push(`"${file.name}" exceeds the 10 MB size limit.`)
        continue
      }

      const mimeOk = file.type && ALLOWED_MIME_TYPES.has(file.type.toLowerCase())
      const extOk = ALLOWED_EXT_RE.test(file.name || '')
      if (!mimeOk && !extOk) {
        errors.push(`"${file.name}" is not a supported file type.`)
        continue
      }

      if (selectedFiles.length + accepted.length >= MAX_FILES_PER_UPLOAD) {
        errors.push(`You can upload at most ${MAX_FILES_PER_UPLOAD} files at once.`)
        break
      }

      existingKeys.add(key)
      accepted.push(file)
    }

    if (accepted.length) {
      setSelectedFiles((prev) => [...prev, ...accepted])
    }
    setError(errors.length ? errors[0] : '')
  }

  const handleFileInputChange = (e) => {
    addCandidateFiles(e.target.files)
    e.target.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (uploading) return
    addCandidateFiles(e.dataTransfer?.files)
  }

  const handleRemoveFile = (idx) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== idx))
    setError('')
  }

  const handleUpload = async () => {
    if (!receiptId || !token) return
    if (selectedFiles.length === 0) {
      setError('Please select at least one document to upload.')
      return
    }

    setUploading(true)
    setError('')
    try {
      const res = await api.uploadReceiptMedia(token, receiptId, selectedFiles)
      const uploadedFiles = Array.isArray(res?.files) ? res.files : selectedFiles
      const count = uploadedFiles.length
      toast.success(`${count} document${count === 1 ? '' : 's'} uploaded successfully.`)

      if (onUploaded) {
        await onUploaded(uploadedFiles)
      }
      onClose?.()
    } catch (err) {
      console.error('Document upload failed:', err)
      setError(err?.message || 'Failed to upload documents. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={() => {
        if (!uploading) onClose?.()
      }}
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FiUploadCloud className="w-5 h-5 text-[var(--accent)]" />
                Upload Additional Documents
              </h2>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                Receipt: <span className="font-semibold text-gray-800 dark:text-gray-200">{receiptNo}</span>
                {investorName ? ` · ${investorName}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => !uploading && onClose?.()}
              disabled={uploading}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg disabled:opacity-50"
              aria-label="Close modal"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>

          {/* Already attached documents summary */}
          {attachedFiles.length > 0 && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">
                <FiPaperclip className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
                Already attached ({attachedFiles.length})
              </div>
              <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1">
                {attachedFiles.map((file, idx) => (
                  <div
                    key={file.id || `${file.filename || file.original_name}-${idx}`}
                    className="flex items-center justify-between gap-2 text-xs text-gray-600 dark:text-gray-400"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <FiCheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                      <span className="truncate font-medium text-gray-700 dark:text-gray-300" title={file.original_name || file.filename}>
                        {file.original_name || file.filename || `Document ${idx + 1}`}
                      </span>
                      {file.doc_label && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 flex-shrink-0">
                          {file.doc_label}
                        </span>
                      )}
                    </div>
                    {file.file_size ? (
                      <span className="text-[11px] text-gray-400 dark:text-gray-500 flex-shrink-0">
                        {formatFileSize(file.file_size)}
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dropzone */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Select Files <span className="text-red-500">*</span>
            </label>
            <div
              onDragOver={(e) => {
                e.preventDefault()
                e.stopPropagation()
                if (!uploading) setDragActive(true)
              }}
              onDragLeave={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setDragActive(false)
              }}
              onDrop={handleDrop}
              onClick={() => !uploading && fileInputRef.current?.click()}
              className={`cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                dragActive
                  ? 'border-[var(--accent)] bg-[var(--accent-muted)]'
                  : 'border-gray-300 dark:border-gray-600 hover:border-[var(--accent)]/70 bg-gray-50/70 dark:bg-gray-900/30'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={ACCEPT_EXTENSIONS}
                onChange={handleFileInputChange}
                disabled={uploading}
                className="hidden"
              />
              <FiUploadCloud className="w-8 h-8 text-[var(--accent)] mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                Click to browse or drag &amp; drop files here
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Images, PDF, Word, Excel, or TXT · Max 10 MB per file (up to {MAX_FILES_PER_UPLOAD} files)
              </p>
            </div>
          </div>

          {/* Staged Files */}
          {selectedFiles.length > 0 && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 p-3.5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Ready to upload ({selectedFiles.length})
                </span>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => setSelectedFiles([])}
                  className="text-xs text-gray-500 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                >
                  Clear all
                </button>
              </div>
              <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
                {selectedFiles.map((file, idx) => {
                  const isImg = file.type?.startsWith('image/')
                  return (
                    <div
                      key={`${file.name}-${file.size}-${idx}`}
                      className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {isImg ? (
                          <FiImage className="w-4 h-4 text-blue-500 flex-shrink-0" />
                        ) : (
                          <FiFile className="w-4 h-4 text-gray-500 flex-shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-gray-900 dark:text-gray-100 truncate" title={file.name}>
                            {file.name}
                          </p>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">
                            {formatFileSize(file.size)}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => handleRemoveFile(idx)}
                        className="p-1.5 rounded-md text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50"
                        aria-label={`Remove ${file.name}`}
                      >
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-xs">
              <FiAlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => onClose?.()}
              disabled={uploading}
              className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 font-medium transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUpload}
              disabled={uploading || selectedFiles.length === 0}
              className="px-4 py-2 text-sm bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
            >
              {uploading ? (
                <>
                  <FiRefreshCw className="w-4 h-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <FiUpload className="w-4 h-4" />
                  {selectedFiles.length > 0
                    ? `Upload ${selectedFiles.length} Document${selectedFiles.length === 1 ? '' : 's'}`
                    : 'Upload Documents'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
