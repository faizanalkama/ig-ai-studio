import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabase";
import Link from "next/link";

export default async function DashboardPage() {
  const { userId } = await auth();

  const { data: posts } = await supabaseAdmin
    .from("posts")
    .select("*")
    .eq("user_id", userId!)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Your posts</h1>
        <Link
          href="/create"
          className="bg-neutral-900 text-white px-4 py-2 rounded-md text-sm"
        >
          New post
        </Link>
      </div>

      {!posts?.length && (
        <p className="text-neutral-500">No posts yet — create your first one.</p>
      )}

      <div className="grid gap-4">
        {posts?.map((post) => (
          <Link
            key={post.id}
            href={`/preview/${post.id}`}
            className="border border-neutral-200 rounded-lg p-4 flex items-center gap-4 hover:border-neutral-400 transition"
          >
            {post.media_urls?.[0] && (
              <img
                src={post.media_urls[0]}
                alt=""
                className="w-16 h-16 object-cover rounded-md"
              />
            )}
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{post.topic}</p>
              <p className="text-sm text-neutral-500 truncate">{post.caption}</p>
            </div>
            <span className="text-xs uppercase tracking-wide px-2 py-1 rounded bg-neutral-100 text-neutral-600">
              {post.status}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}