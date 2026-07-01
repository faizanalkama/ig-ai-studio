import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabase";
import PublishButton from "./publish-button";

export default async function PreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { userId } = await auth();
  const { id } = await params;

  const { data: post } = await supabaseAdmin
    .from("posts")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId!)
    .single();

  if (!post) return <p>Post not found.</p>;

  return (
    <div className="max-w-md space-y-4">
      {post.media_urls?.[0] && (
        <img src={post.media_urls[0]} alt="" className="w-full rounded-lg" />
      )}
      <p className="whitespace-pre-wrap">{post.caption}</p>
      <p className="text-blue-600 text-sm">{post.hashtags}</p>

      {post.status === "published" ? (
        <p className="text-green-600 text-sm font-medium">✓ Published to Instagram</p>
      ) : (
        <PublishButton
          postId={post.id}
          imageUrl={post.media_urls?.[0]}
          caption={`${post.caption}\n\n${post.hashtags}`}
        />
      )}
    </div>
  );
}