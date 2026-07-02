import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabase";

const IG_VERSION = "v22.0";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Not signed in" }, { status: 401 });

  const { postId, imageUrl, caption } = await req.json();
  const token = process.env.IG_ACCESS_TOKEN;
  const igUserId = process.env.IG_USER_ID;

  // Step 1: create the media container
  const createRes = await fetch(
    `https://graph.instagram.com/${IG_VERSION}/${igUserId}/media`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image_url: imageUrl, caption, access_token: token }),
    }
  );
  const container = await createRes.json();
  if (!createRes.ok) {
    return Response.json(
      { error: container.error?.message ?? "Container creation failed" },
      { status: 500 }
    );
  }

  // Step 2: publish it
  const publishRes = await fetch(
    `https://graph.instagram.com/${IG_VERSION}/${igUserId}/media_publish`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ creation_id: container.id, access_token: token }),
    }
  );
  const published = await publishRes.json();
  if (!publishRes.ok) {
    return Response.json(
      { error: published.error?.message ?? "Publish failed" },
      { status: 500 }
    );
  }

  await supabaseAdmin
    .from("posts")
    .update({ status: "published" })
    .eq("id", postId)
    .eq("user_id", userId);

  return Response.json(published);
}