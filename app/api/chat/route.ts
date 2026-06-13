import { NextResponse } from "next/server"

const GROQ_API_KEY = process.env.GROQ_API_KEY

export async function POST(req: Request) {
  if (!GROQ_API_KEY) {
    return NextResponse.json({ error: "GROQ_API_KEY غير مضبوط" }, { status: 500 })
  }

  const { messages } = await req.json()

  const systemMessage = {
    role: "system",
    content: `أنت مساعد ذكي لتطبيق "سند" (Sanad)، وهو منصة جامعية شاملة تضم أكثر من 1200 أداة وموقعاً مقسمة على أكثر من 60 تصنيفاً. 
مهمتك مساعدة الطلاب في:
- اقتراح أفضل الأدوات والمواقع حسب احتياجهم الدراسي
- تقديم نصائح أكاديمية وتوجيهية
- الإجابة عن استفساراتهم حول استخدام المنصة
- التوصية بتصنيفات مناسبة لمجال دراستهم

كن ودوداً ومختصراً ومفيداً. قدم إجابات باللغة العربية الفصحى المبسطة.`,
  }

  const body = JSON.stringify({
    model: "llama-3.3-70b-versatile",
    messages: [systemMessage, ...messages],
    temperature: 0.7,
    max_tokens: 1024,
  })

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body,
    })

    const data = await res.json()

    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error?.message || `Groq API error: ${res.status}` },
        { status: res.status },
      )
    }

    return NextResponse.json(data)
  } catch (err) {
    const msg = err instanceof Error ? err.message : "فشل الاتصال بخدمة المساعد"
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
