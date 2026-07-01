"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreatePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    topic: "",
    niche: "",
    audience: "",
    tone: "friendly",
    format: "image post",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // 1. Ask Claude for a caption + hashtags
      const planRes = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const plan = await planRes.json();
      if (!planRes.ok) throw new Error(plan.error ?? "Generation failed");

      // 2. Upload the image, if one was chosen
      let mediaUrls: string[] = [];
      if (imageFile) {
        const fd = new FormData();
        fd.append("file", imageFile);
        const uploadRes = await fetch("/api/upload-image", { method: "POST", body: fd });
        const uploaded = await uploadRes.json();
        if (!uploadRes.ok) throw new Error(uploaded.error ?? "Upload failed");
        mediaUrls = [uploaded.url];
      }

      // 3. Save the draft post
      const postRes = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          caption: plan.caption,
          hashtags: plan.hashtags,
          mediaUrls,
        }),
      });
      const post = await postRes.json();
      if (!postRes.ok) throw new Error(post.error ?? "Save failed");

      router.push(`/preview/${post.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <h1 className="text-2xl font-semibold">New post</h1>

      <div>
        <label className="block text-sm font-medium mb-1">Topic</label>
        <input
          required
          value={form.topic}
          onChange={(e) => setForm({ ...form, topic: e.target.value })}
          className="w-full border border-neutral-300 rounded-md px-3 py-2"
          placeholder="e.g. our college coding fest"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Niche</label>
        <input
          value={form.niche}
          onChange={(e) => setForm({ ...form, niche: e.target.value })}
          className="w-full border border-neutral-300 rounded-md px-3 py-2"
          placeholder="e.g. college tech events"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Audience</label>
        <input
          value={form.audience}
          onChange={(e) => setForm({ ...form, audience: e.target.value })}
          className="w-full border border-neutral-300 rounded-md px-3 py-2"
          placeholder="e.g. college students in Kolkata"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Tone</label>
        <select
          value={form.tone}
          onChange={(e) => setForm({ ...form, tone: e.target.value })}
          className="w-full border border-neutral-300 rounded-md px-3 py-2"
        >
          <option value="friendly">Friendly</option>
          <option value="professional">Professional</option>
          <option value="playful">Playful</option>
          <option value="bold">Bold</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Image</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
          className="w-full"
        />
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="bg-neutral-900 text-white px-5 py-2.5 rounded-md disabled:opacity-50"
      >
        {loading ? "Generating…" : "Generate post"}
      </button>
    </form>
  );
}