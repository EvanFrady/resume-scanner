import { NextResponse } from "next/server";
import { extractPdfText } from "@/lib/pdfText";
import { saveReport, type ReportData } from "@/lib/reportStore";

export const runtime = "nodejs";

const MAX_TEXT_CHARS = 20000;

const SYSTEM_PROMPT = `
You are a concise resume reviewer. Return a strict JSON object with:
- headline_score: integer 0-100
- first_impression: string <=250 chars
- red_flags: array of up to 5 short strings
- quick_wins: array of up to 5 short strings
- role_fit: array of up to 5 short strings
- ats_keywords: array of up to 15 keywords (lowercase)
- rewritten_summary: string <=600 chars.

Do not include any extra keys.
`.trim();

async function callOpenAI(text: string) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("Missing OPENAI_API_KEY");

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: text },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }

  const json = await res.json();
  return JSON.parse(json.choices[0].message.content) as ReportData;
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const extracted = await extractPdfText(buffer);
    const text = extracted.slice(0, MAX_TEXT_CHARS);

    if (!text.trim()) {
      return NextResponse.json({ error: "Empty PDF" }, { status: 400 });
    }

    const report = await callOpenAI(text);
    const id = crypto.randomUUID();
    saveReport(id, report);

    return NextResponse.json({
      reportId: id,
      headline_score: report.headline_score,
      first_impression: report.first_impression,
      paid: false,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Server error" }, { status: 500 });
  }
}
