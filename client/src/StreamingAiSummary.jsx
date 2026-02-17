import React, { useState, useRef } from 'react'
import { Play, X, Copy, RefreshCcw } from 'lucide-react'

export default function StreamingAiSummary({ getPayload, onTextChunk, onStart, onComplete }) {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [aborted, setAborted] = useState(false)
  const [copied, setCopied] = useState(false)
  const abortCtrlRef = useRef(null)

  const startStream = async () => {
    setText('')
    setLoading(true)
    setAborted(false)
    setCopied(false)
    onStart?.()

    const payload = getPayload()
    abortCtrlRef.current = new AbortController()

    try {
      const res = await fetch('/api/summary/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: abortCtrlRef.current.signal
      })

      if (!res.ok) {
        const err = await res.text()
        setText('Error: ' + err)
        setLoading(false)
        onComplete?.()
        return
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder('utf-8')

      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        setText(prev => {
          const next = prev + chunk
          onTextChunk?.(chunk)
          return next
        })
      }

      setLoading(false)
      onComplete?.()
    } catch (err) {
      if (err.name === 'AbortError') {
        setAborted(true)
        setText(t => t + '\n\n[Stream aborted]')
      } else {
        setText(t => t + `\n\n[Error: ${err.message}]`)
      }
      setLoading(false)
      onComplete?.()
    }
  }

  const stopStream = () => {
    abortCtrlRef.current?.abort()
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch (e) {
      console.error('copy failed', e)
    }
  }

  return (
    <div className="bg-white border rounded-xl shadow p-5 w-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Play className="text-blue-600" />
          <h3 className="font-semibold text-lg">AI Streaming Summary</h3>
          <span className="ml-3 text-xs text-gray-500">Typewriter style</span>
        </div>

        <div className="flex items-center gap-2">
          {loading ? (
            <button
              onClick={stopStream}
              className="text-sm px-3 py-1 rounded bg-red-50 text-red-600 border border-red-100"
            >
              <X size={14} className="inline mr-1" /> Stop
            </button>
          ) : (
            <button
              id="stream-gen-btn"
              onClick={startStream}
              className="text-sm px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
            >
              <RefreshCcw size={14} className="inline mr-1" /> Generate
            </button>
          )}
        </div>
      </div>

      <div className="min-h-[84px] max-h-48 overflow-auto px-3 py-2 border border-gray-100 rounded-md text-sm leading-6 whitespace-pre-wrap">
        {text || <span className="text-gray-400">Click Generate to stream AI summary...</span>}
      </div>

      <div className="flex items-center justify-between mt-3 text-xs text-gray-600">
        <div>
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse inline-block" /> Streaming...
            </span>
          ) : aborted ? (
            <span className="text-red-600">Stream aborted</span>
          ) : (
            <span>Ready</span>
          )}
        </div>

        <div className="flex gap-3 items-center">
          <button onClick={handleCopy} disabled={!text} className={`flex items-center gap-2 ${text ? "text-gray-600 hover:text-gray-900" : "text-gray-300"}`}>
            <Copy size={14} /> {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
    </div>
  )
}
