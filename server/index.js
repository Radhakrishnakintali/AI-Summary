// const express = require('express');
// const cors = require('cors');
// const app = express();
// const port = process.env.PORT || 4000;

// app.use(cors());
// app.use(express.json());

// const dashboardData = require('./dashboardData.json');

// function generateMockSummary(data) {
//     try {
//         const days = data.global_filters?.noOfDays ?? 'N/A';
//         const total = data.historical_and_predictivedata?.totalDeviationsCount ?? 0;
//         const breakdown = Object.values(data.historical_and_predictivedata?.allDeviationsData || {})
//             .sort((a, b) => b.totalDeviation - a.totalDeviation)
//             .slice(0, 3)
//             .map(d => `${d.deviationType} (${d.percentage}%)`).join(', ');
//         const avgClose = data.KPI_Cards?.['2']?.value ?? '-';
//         const capa = Math.round((data.KPI_Cards?.['3']?.value ?? 0) * 100);
//         const aiPatterns = data.KPI_Cards?.['4']?.value ?? 0;
//         const preds = Object.values(data.historical_and_predictivedata?.predictedData || {}).map(p => p.predictedData);
//         const nextPred = preds.length ? preds[preds.length - 1] : null;

//         const topBatches = (data.batches_data?.batches_filtered_by_selectedSite?.delayBatches || [])
//             .sort((a, b) => b.deviationCount - a.deviationCount)
//             .slice(0, 5)
//             .map(b => `${b.batchId} ${b.siteName} (${b.deviationCount})`).join('; ');

//         const recurrence = data.ai_deviation_insights?.chartData?.historical?.recurrence || [];
//         const topRec = recurrence.sort((a, b) => b.value - a.value).slice(0, 2).map(r => r.label).join(' and ');

//         let summary = `In the last ${days} days, a total of ${total} deviations were logged across all sites. Top contributors include ${breakdown}. Average time to close is ${avgClose} days and CAPA effectiveness is ${capa}%. AI detected ${aiPatterns} predictive signals, with recurring patterns in ${topRec}.`;

//         if (topBatches) {
//             summary += ` High-deviation batches: ${topBatches}.`;
//         }

//         if (nextPred) {
//             summary += ` Predictive model forecasts a potential spike to ${nextPred} deviations in the near term.`;
//         }

//         summary += ' Recommended actions: prioritize equipment maintenance, strengthen procedural compliance, and review top delayed batches for root-cause analysis.';

//         return summary;
//     } catch (e) {
//         return 'Unable to generate summary.';
//     }
// }

// app.get('/api/summary', (req, res) => {
//     const delay = 1200 + Math.floor(Math.random() * 1200);
//     setTimeout(() => {
//         const summary = generateMockSummary(dashboardData);
//         res.json({
//             summary,
//             confidence: Math.floor(80 + Math.random() * 15),
//             updatedAt: new Date().toISOString(),
//             sources: ['Overview', 'Deviation Analysis', 'CAPA Summary']
//         });
//     }, delay);
// });

// app.get('/api/raw', (req, res) => {
//     res.json(dashboardData);
// });

// app.listen(port, () => console.log(`Mock AI server running on http://localhost:${port}`));


import express from "express";
import dotenv from "dotenv";
import cors from 'cors'

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
import { dashboardData, dashboardData1 } from "./dashboardData.js";

const port = process.env.PORT || 4000;

const OPENAI_KEY = process.env.OPENAI_API_KEY;
if (!OPENAI_KEY) {
  console.error("Missing OPENAI_API_KEY in env");
  process.exit(1);
}

// Helper to build prompt
function buildPrompt1(data) {
  return `
You are an expert data analyst and dashboard designer. Using the JSON dashboard data provided below, generate a concise, professional, and actionable **AI Summary** that can be displayed directly on a dashboard as a summary card.

Requirements:
1. Cover **all key points** from the data:
   - Global filters (e.g., number of days)
   - KPI Cards (Total Deviations, Closed Ageing Deviations, Avg. Time to Close, CAPA Effectiveness, AI Predictive Patterns)
   - AI Deviation Insights (historical recurrence patterns)
   - Batch data (delayed and on-time batches, batch IDs, product names, sites, deviation counts)
   - Historical and predicted deviation trends (depending on granularity)
   - Deviation type breakdowns and percentages

2. Structure the summary for **dashboard display**:
   - Keep it concise but informative (around 5–8 sentences)
   - Highlight key metrics with numbers
   - Mention sites/products with high deviations
   - Include trends and patterns (historical & predicted)
   - Use plain, readable language suitable for dashboard users

3. Suggest **best way to display this summary** on a React + Tailwind dashboard:
   - Mention UI features like card layout, collapsible sections, typewriter animation, highlights, or scrollable text if needed
   - Use colors or emphasis for critical metrics (optional)

JSON Data:
${JSON.stringify(dashboardData)}
  `;
}

function buildPrompt2(data) {
  return `
You are an expert data analyst and dashboard designer. Using the JSON dashboard data provided below, generate a concise, professional, and actionable **AI Summary** that can be displayed directly on a dashboard as a summary card.

${JSON.stringify(dashboardData)}
### OBJECTIVES
1. Generate an AI Summary using ALL the above data and  Cover **all key points** in the above data.
   - Global filters (e.g., selected number of days)
   - KPI Cards (Total Deviations, Closed Ageing Deviations, Avg. Time to Close, CAPA Effectiveness, AI Predictive Patterns)
   - AI Deviation Insights (historical recurrence patterns)
   - Batch data (delayed and on-time batches, batch IDs, product names, sites, deviation counts)
   - Historical and predicted deviation trends (depending granularity)
   - Deviation type breakdowns and percentages
2. The summary should highlight:
   - Key insights
   - Trends (increase/decrease)
   - Notable deviations
   - High-impact KPIs
   - Any alerts, risks, or opportunities
   - Any anomalies worth attention
3. Cover *each and every point* in the input data while keeping the output readable.

### OUTPUT REQUIREMENTS
- Provide a final summary optimized for display inside a dashboard card.
- Tone: professional, concise, analytical.
- Format:
  - Short intro (1 sentence)
  - Each section highlighting the most important insights with each section starting on a new line
  - Each section contains 2-3 sentences
  - Final "Overall Summary" sentence should be on last line

### UI / UX GUIDELINS (for developers)
Along with the summary text, also recommend:
- The best UI approach to display the summary on a dashboard
- The best summarization style to use based on the input data 
  (e.g., metric highlights, bullet insights, trend-focused summary, deviations summary, alert-based summary)
### FINAL OUTPUT FORMAT
{
  "summaryCardText": "<the summary for dashboard card>",
  "recommendedUIApproach": "<best way to visually display summary>",
  "recommendedSummaryStyle": "<suggested summary writing style>"
}
  `;
}

function buildPrompt3(data) {
  return `
You are an expert data analyst and dashboard designer. Using the JSON dashboard data provided below, generate a concise, professional, and actionable **AI Summary** that can be displayed directly on a dashboard as a summary card.

${JSON.stringify(dashboardData)}
### OBJECTIVES
1. Generate an AI Summary using all the above data, ensuring complete coverage of:
   - Global filters (e.g., selected number of days)
   - KPI Cards (Total Deviations, Closed Ageing Deviations, Avg. Time to Close, CAPA Effectiveness, AI Predictive Patterns)
   - AI Deviation Insights (historical recurrence patterns and predictive signals)
   - Batch performance (delayed and on-time batches, batch IDs, product names, sites, and deviation counts)
   - Historical and predicted deviation trends (granularity-wise trends and future spike predictions)
   - Deviation types breakdown with percentages
2. The summary should highlight:
   - Key insights and high-impact KPIs
   - Trends (increase / decrease)
   - Alerts, risks, and compliance concerns
   - Opportunities, improvements, and anomalies worth attention
3. Cover *each and every point* in the input data while keeping the output readable.

### OUTPUT REQUIREMENTS
- Summary must be dashboard card friendly.
- Tone: professional, concise, and analytical.
- Format:
  - Start with a short 1-sentence overview
  - Then provide section-based insights, with each section starting on a new line
  - Each section should contain 2–3 sentences
  - End with a final single-sentence “Overall Summary” on the last line

### UI / UX GUIDELINS (for developers)
In addition to the summary text, also recommend:
- The best UI approach to visually display the summary inside a dashboard
- The best summarization style suited for this dataset
(e.g., trend-focused summary, metric-highlight summary, risk/alert-based summary, opportunity-focused summary)

### FINAL OUTPUT FORMAT
{
  "summaryCardText": "<the summary for dashboard card>",
  "recommendedUIApproach": "<best way to visually display summary>",
  "recommendedSummaryStyle": "<suggested summary writing style>"
}
  `;
}

function buildPrompt(data) {
  return `
You are an expert pharmaceutical deviation analyst and dashboard insights generator.  
Using the JSON dashboard data provided below, generate a detailed, section-based AI Summary with strict formatting.

=======================
MANDATORY OUTPUT STRUCTURE  
=======================

The summary MUST follow this EXACT structure and headings:

1️⃣ A short 1-sentence overview.

. KPI Performance: (2–4 analytical sentences)

. Deviation Trends & Predictions
   - Deviation Trends & Predictions: (2–4 analytical sentences, include historical trend + next-month prediction)
   - All types of Deviations (2–4 analytical sentences)

. Deviation Types Breakdown: (2–4 analytical sentences with percentages and recurrence risk)

. Batch Performance: (2–4 analytical sentences covering delayed batches, sites, and high-deviation products)

. Alerts & Risks: (2–4 analytical sentences highlighting the highest-impact compliance risks)

. Overall Summary: (It should give the overall summary of the above all sections)

=======================
STRICT RULES  
=======================

- MUST keep all section headers exactly as listed with each section header starting on a new line. 
- MUST keep all section headers in bold format (eg: **KPI Performance**)
- MUST NOT rename, reorder, or omit any section.  
- MUST generate all sections fully even if some data fields are missing.  
- MUST write only inside "summaryCardText" — NO UI guidance inside it.
- summaryCardText should be in object, not in text format
- Must sound professional, data-driven, and compliance-focused.  
- Do NOT say “based on the data”.  
- Do NOT use markdown code blocks, backticks, or bullets outside the defined structure.

=======================
UI GUIDANCE REQUIREMENT  
=======================

After generating the summary, also include:

- "recommendedUIApproach" → Best UI pattern for displaying this summary  
- "recommendedSummaryStyle" → Best summarization style (e.g., risk-focused, KPI-focused, trend-driven)

These must NOT appear inside the summary card text.

=======================
FINAL RESPONSE FORMAT  
=======================

Respond ONLY in this JSON format:

{
  "summaryCardText": "<the formatted summary text>",
  "recommendedUIApproach": "<UI advice>",
  "recommendedSummaryStyle": "<style advice>"
}

=======================
INPUT DATA  
=======================

${JSON.stringify(data, null, 2)}

  `;
}


// app.get("/api/summary", async (req, res) => {
//     try {
//         const payload = req.body; // filtered dashboard JSON from client
//         const prompt = buildPrompt(payload);

//         const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
//             method: "POST",
//             headers: {
//                 Authorization: `Bearer ${OPENAI_KEY}`,
//                 "Content-Type": "application/json",
//             },
//             body: JSON.stringify({
//                 model: "gpt-4o-mini",
//                 messages: [{ role: "user", content: prompt }],
//                 temperature: 0.35,
//                 max_tokens: 400,
//                 stream: true
//             })
//         });

//         if (!openaiRes.ok) {
//             const txt = await openaiRes.text();
//             console.error("OpenAI error:", txt);
//             return res.status(500).send("OpenAI error");
//         }

//         res.setHeader("Content-Type", "text/plain; charset=utf-8");
//         res.setHeader("Cache-Control", "no-cache, no-transform");
//         res.setHeader("X-Accel-Buffering", "no"); // disable buffering on some proxies

//         const reader = openaiRes.body.getReader();
//         const decoder = new TextDecoder("utf-8");

//         let done = false;
//         while (!done) {
//             const { value, done: readerDone } = await reader.read();
//             if (readerDone) {
//                 done = true;
//                 break;
//             }
//             const chunkStr = decoder.decode(value, { stream: true });

//             const lines = chunkStr.split(/\r?\n/).filter(Boolean);
//             for (const line of lines) {
//                 if (line.startsWith("data: ")) {
//                     const dataStr = line.replace("data: ", "").trim();
//                     if (dataStr === "[DONE]") {
//                         done = true;
//                         break;
//                     }
//                     try {
//                         const parsed = JSON.parse(dataStr);
//                         const delta = parsed.choices?.[0]?.delta;
//                         const text = delta?.content;
//                         if (text) {
//                             res.write(text);
//                         }
//                     } catch (err) {
//                         res.write(line + "\n");
//                     }
//                 } else {
//                     res.write(line);
//                 }
//             }
//         }

//         res.end();
//     } catch (err) {
//         console.error("Stream error:", err);
//         try { res.status(500).send("Server error"); } catch (e) { }
//     }
// });

// const PORT = process.env.PORT || 3001;
// app.listen(PORT, () => console.log(`Server listening on ${PORT}`));


app.get("/api/summary", async (req, res) => {
  try {
    const prompt = buildPrompt(dashboardData1);

    const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.35,
        max_tokens: 1500
      })
    });
    const data = await openaiRes.json();
    const summary = data.choices?.[0]?.message?.content || "No summary available";

    let summaryJSON;
    try {
      summaryJSON = JSON.parse(summary);
    } catch (parseErr) {
      console.error("Failed to parse extracted JSON:", summary);
      return res.status(500).json({
        error:
          "OpenAI response was truncated or invalid. Increase max_tokens or check prompt formatting.",
      });
    }
    res.json(summaryJSON);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error generating summary");
  }
});

app.listen(port, () => console.log(`Mock AI server running on http://localhost:${port}`));