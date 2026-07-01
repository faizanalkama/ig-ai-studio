import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Not signed in" }, { status: 401 });

  const body = await req.json();

  const { data, error } = await supabaseAdmin
    .from("posts")
    .insert({
      user_id: userId,
      type: body.type ?? "image",
      topic: body.topic,
      niche: body.niche,
      audience: body.audience,
      tone: body.tone,
      caption: body.caption,
      hashtags: (body.hashtags ?? []).join(" "),
      media_urls: body.mediaUrls ?? [],
      status: "draft",
    })
    .select()
    .single();

  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json(data);
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Not signed in" }, { status: 401 });

  const { data, error } = await supabaseAdmin
    .from("posts")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json(data);
}