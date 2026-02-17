import React, { useState } from 'react'
import StreamingAiSummary from './StreamingAiSummary'
import AiSummaryPanel from './AiSummaryPanel'

export default function App() {
  const [lastSummary, setLastSummary] = useState('')
  const [loading, setLoading] = useState(false)

  const getPayload = () => {
    // Example payload: adapt to your actual dashboard data
    return {
      global_filters: { noOfDays: 90, siteName: "Frankfurt Facility", productName: "Amlodipine IV Solution" },
      KPI_Cards: {
        "0": { title: "Total Deviations", value: 998 },
        "1": { title: "Closed Ageing Deviation", value: 89 },
        "2": { title: "Avg. Time to Close", value: 22.8 },
        "3": { title: "CAPA Effectiveness", value: 0.53 },
        "4": { title: "AI Predictive Patterns", value: 41 }
      }
    }
  }

  const handleSummaryText = (text) => {
    setLastSummary(text)
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold">AI Summary Starter</h1>

        <AiSummaryPanel
          summary={lastSummary}
          loading={loading}
          filters={[
            { label: "Product", value: "Amlodipine IV Solution" },
            { label: "Site", value: "Frankfurt Facility" },
            { label: "Period", value: "90 Days" }
          ]}
          onRegenerate={() => {
            // Trigger streaming generation via the StreamingAiSummary child
            document.getElementById('stream-gen-btn')?.click()
          }}
        />

        <StreamingAiSummary
          getPayload={getPayload}
          onTextChunk={(chunk) => {
            // optional: receive chunks in parent if needed
            handleSummaryText(prev => prev + chunk)
          }}
          onStart={() => { setLastSummary(''); setLoading(true) }}
          onComplete={() => { setLoading(false) }}
        />
      </div>
    </div>
  )
}
