import Anthropic from "@anthropic-ai/sdk";
import { auth } from "@clerk/nextjs/server";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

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

  const msg = await anthropic.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 500,
    messages: [{ role: "user", content: prompt }],
  });

  const block = msg.content.find((c) => c.type === "text");
  const text = block && "text" in block ? block.text : "{}";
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