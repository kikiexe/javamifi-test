'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { apiFetch } from '@/lib/api';
import type { CmsArticle } from '@/lib/types';

export default function GuideDetailPage() {
  const params = useParams<{ slug: string }>();
  const [article, setArticle] = useState<CmsArticle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<CmsArticle>(`/cms/articles/${params.slug}`)
      .then(setArticle)
      .catch(() => setArticle(null))
      .finally(() => setLoading(false));
  }, [params.slug]);

  return (
    <main className="min-h-screen bg-background pt-32 pb-20 px-6">
      <Navbar />
      <div className="mx-auto max-w-3xl">
        <Link
          href="/#guides"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to travel guides
        </Link>

        {loading ? (
          <p className="mt-8 text-sm text-muted-foreground">Loading article...</p>
        ) : !article ? (
          <p className="mt-8 text-sm text-rose-700">Article not found.</p>
        ) : (
          <article className="mt-6 rounded-3xl bg-white p-8 sm:p-12 card-shadow">
            <span className="inline-block rounded-full border border-border px-3.5 py-1 text-xs font-medium text-foreground">
              {article.category}
            </span>
            <h1 className="font-serif mt-4 text-3xl sm:text-5xl font-normal text-foreground leading-tight">
              {article.title}
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">{article.excerpt}</p>
            <div className="mt-8 space-y-4 border-t border-border pt-6 text-base text-foreground leading-relaxed whitespace-pre-line">
              {article.body}
            </div>
          </article>
        )}
      </div>
    </main>
  );
}
