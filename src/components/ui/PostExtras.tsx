// ==========================================
// Component: PostExtras - loads reactions, comments and the "Message me" box AFTER the
// article is already on screen. This keeps the blog page itself cached and very fast.
// ==========================================

"use client";

import React, { useEffect, useState } from "react";
import PostEngagement from "@/components/blog/PostEngagement";
import MessageMe from "@/components/blog/MessageMe";
import { emptyCounts, type CommentItem, type Engagement } from "@/lib/engagement-types";

interface Loaded {
  engagement: Engagement;
  comments: CommentItem[];
  user: { id: string; name: string; isAdmin: boolean } | null;
}

const fallback: Loaded = {
  engagement: { counts: emptyCounts(), mine: null, saved: false, commentCount: 0 },
  comments: [],
  user: null,
};

export default function PostExtras({ postId, slug }: { postId: string; slug: string }) {
  const [data, setData] = useState<Loaded | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/posts/${postId}/engagement`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d: Loaded & { ok?: boolean }) => {
        if (!cancelled) setData(d.ok ? d : fallback);
      })
      .catch(() => {
        if (!cancelled) setData(fallback);
      });
    return () => {
      cancelled = true;
    };
  }, [postId]);

  if (!data) {
    return (
      <div className="mt-10 space-y-4" aria-hidden>
        <div className="h-11 w-2/3 rounded-full bg-card border border-line animate-pulse" />
        <div className="h-32 rounded-2xl bg-card border border-line animate-pulse" />
      </div>
    );
  }

  const loginUrl = `/login?next=${encodeURIComponent(`/blog/${slug}`)}`;

  return (
    <>
      <div className="mt-10">
        <PostEngagement
          postId={postId}
          slug={slug}
          initial={data.engagement}
          initialComments={data.comments}
          user={data.user}
        />
      </div>
      <div className="mt-12">
        <MessageMe loggedIn={Boolean(data.user)} loginUrl={loginUrl} />
      </div>
    </>
  );
}
