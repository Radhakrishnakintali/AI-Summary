import { useState } from 'react'
import { Sparkles, Copy, RefreshCcw, Download } from 'lucide-react'

export default function AiSummaryPanel({ summary, loading, filters = [], onRegenerate }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(summary)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="bg-white border rounded-xl shadow-sm p-5 w-full relative">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles size={20} className="text-blue-600" />
        <h2 className="font-semibold text-lg">AI Insights Summary</h2>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-3">
          <div className="h-3 bg-gray-200 rounded w-[92%]" />
          <div className="h-3 bg-gray-200 rounded w-[96%]" />
          <div className="h-3 bg-gray-200 rounded w-[84%]" />
          <div className="h-3 bg-gray-200 rounded w-[70%]" />
        </div>
      ) : summary ? (
        <p className="text-gray-800 text-[15px] leading-6 whitespace-pre-line">{summary}</p>
      ) : (
        <p className="text-gray-400 italic">Apply filters and generate summary to view AI insights.</p>
      )}

      <div className="flex justify-between items-center mt-4">
        <div className="flex flex-wrap gap-2">
          {filters.map((f, i) => (
            <span key={i} className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-[2px] rounded-md">
              {f.label}: {f.value}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-4 text-sm">
          <button onClick={handleCopy} disabled={!summary} className={`flex items-center gap-1 ${summary ? "text-gray-600 hover:text-gray-900" : "text-gray-400"}`}>
            <Copy size={14} /> {copied ? "Copied!" : "Copy"}
          </button>

          <button onClick={onRegenerate} disabled={loading} className={`flex items-center gap-1 ${loading ? "text-gray-400" : "text-gray-600 hover:text-gray-900"}`}>
            <RefreshCcw size={14} /> Regenerate
          </button>

          <button onClick={() => {
            const blob = new Blob([summary], { type: "text/plain" })
            const url = window.URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = 'AI_Summary.txt'
            link.click()
          }} disabled={!summary || loading} className={`flex items-center gap-1 ${summary ? "text-gray-600 hover:text-gray-900" : "text-gray-400"}`}>
            <Download size={14} /> Download
          </button>
        </div>
      </div>
    </div>
  )
}
