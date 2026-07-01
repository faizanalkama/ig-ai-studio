"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PublishButton({
  postId,
  imageUrl,
  caption,
}: {
  postId: string;
  imageUrl?: string;
  caption: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handlePublish() {
    if (!imageUrl) {
      setError("This post has no image to publish.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, imageUrl, caption }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Publish failed");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <button
        onClick={handlePublish}
        disabled={loading}
        className="bg-neutral-900 text-white px-5 py-2.5 rounded-md disabled:opacity-50"
      >
        {loading ? "Publishing…" : "Publish to Instagram"}
      </button>
    </div>
  );
}