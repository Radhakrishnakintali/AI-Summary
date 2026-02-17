import React, { useEffect, useState, useRef } from 'react'
import ReactMarkdown from "react-markdown";

export default function App() {
    const [messages, setMessages] = useState()
    const [loading, setLoading] = useState(false)
    const containerRef = useRef(null)

    const fetchSummary = async () => {
        setLoading(true)
        // add typing bubble
        // setMessages(prev => [...prev, { id: 't', from: 'ai', typing: true }])
        try {
            const res = await fetch('http://localhost:4000/api/summary')
            const json = await res.json()
            // remove typing bubble
            // setMessages(prev => prev.filter(m => !m.typing))
            // split summary into sentences or paragraphs as bubbles
            // const parts = json.summary.split(/\\.\\s+|\\n/).filter(Boolean)
            // const newMsgs = parts.map((p, i) => ({ id: 's' + i, from: 'ai', text: p.trim() }))
            // const summaryObj = JSON.parse(json.summary);

            setMessages(json.summaryCardText)
        } catch (e) {
            setMessages('Unable to fetch summary.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        // auto fetch on mount
        fetchSummary()
    }, [])

    // useEffect(() => {
    //     // auto-scroll to bottom
    //     const c = containerRef.current
    //     if (c) c.scrollTop = c.scrollHeight
    // }, [messages])

    // return (
    //     <div className="min-h-screen flex items-start justify-center p-8">
    //         <div className="w-full bg-white rounded-2xl shadow p-6">
    //             <div className="flex items-center justify-between mb-4">
    //                 <h2 className="text-xl font-semibold">AI Summary</h2>
    //                 <div className="flex items-center gap-2">
    //                     <button onClick={fetchSummary} className="px-3 py-1 bg-indigo-600 text-white rounded text-sm">Regenerate</button>
    //                 </div>
    //             </div>

    //             <div ref={containerRef} className="chat-container border border-slate-100 rounded p-2">
    //                 {messages.map(m => (
    //                     <div key={m.id} className={['bubble', m.from === 'ai' ? 'ai' : m.from === 'user' ? 'user' : 'ai'].join(' ')}>
    //                         {m.typing ? (
    //                             <div className="typing">
    //                                 <span></span><span></span><span></span>
    //                             </div>
    //                         ) : (
    //                             <div style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>
    //                         )}
    //                     </div>
    //                 ))}
    //             </div>

    //             <div className="mt-4 flex items-center gap-3">
    //                 <button onClick={() => {
    //                     setMessages(prev => [...prev, { id: 'u' + Date.now(), from: 'user', text: 'Show top 5 batches' }])
    //                 }} className="px-3 py-1 border rounded text-sm">Example Follow-up</button>
    //                 <div className="text-sm text-slate-400">Confidence: --</div>
    //             </div>
    //         </div>
    //     </div>
    // )

    // const { summaryCardText, recommendedUIApproach, recommendedSummaryStyle } = summaryData ?? { summaryCardText: '', recommendedUIApproach: '', recommendedSummaryStyle: '' };

    // Split summary into bullet points (basic splitting by sentence)
    // const bullets = messages?.split(".")
    //     .filter(Boolean) // remove empty strings
    //     .map((sentence, idx) => sentence.trim() + (sentence.endsWith(".") ? "" : "."));

    return (
        <div id="radar-chart" className={`relative bg-white rounded-lg shadow-sm w-full p-4 flex flex-col h-[45%]`}>
            {/* Headline */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4 w-full">
                {/* Title */}
                <div className="flex items-center gap-2">
                    <h3 className="text-base font-medium text-[#242424] text-center md:text-left">
                        AI Summary
                    </h3>
                </div>
            </div>

            <div className="relative w-full flex-1 mt-4 min-h-[250px] md:min-h-[300px] bg-[#FAFAFA] border border-[#FAFAFA]">
                {/* Bullet Points */}
                <div className="prose pb-4">
                    <ReactMarkdown>
                        {messages}
                    </ReactMarkdown>
                </div>
                {/* <ul className="space-y-2 text-gray-700">
                    {bullets?.map((bullet, idx) => (
                        <li key={idx} className="flex items-start">
                            <span className="mr-2 text-blue-600 font-bold">•</span>
                            <span>{bullet}</span>
                        </li>
                    ))}
                </ul> */}

                {/* CTA Button */}
                {/* <button className="mt-4 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition">
                View Full Executive Report
            </button> */}

                {/* Optional: Recommendation info */}
                {/* <p className="mt-4 text-sm text-gray-400 italic">
                {recommendedUIApproach} <br />
                Style: {recommendedSummaryStyle}
            </p> */}
            </div>
        </div>
    );
}
