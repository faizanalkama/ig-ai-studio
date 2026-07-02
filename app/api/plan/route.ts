import Groq from "groq-sdk";
import { auth } from "@clerk/nextjs/server";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return Response.json({ error: "Not signed in" }, { status: 401 });
  }

  const { topic, niche, audience, tone, format } = await req.json();

  const prompt = `You are a social media strategist. Create an Instagram ${format} plan.
Topic: ${topic}
Niche: ${niche}
Audience: ${audience}
Tone: ${tone}

Return ONLY strict JSON, no markdown fences, with keys:
{ "caption": string, "hashtags": string[] }`;

  const completion = await groq.chat.completions.create({
    model: "openai/gpt-oss-120b",
    messages: [{ role: "user", content: prompt }],
    reasoning_effort: "low",
  });

  const text = completion.choices[0]?.message?.content ?? "{}";
  const clean = text.replace(/```json|```/g, "").trim();

  try {
    return Response.json(JSON.parse(clean));
  } catch {
    return Response.json(
      { error: "Could not parse AI response", raw: text },
      { status: 500 }
    );
  }
}