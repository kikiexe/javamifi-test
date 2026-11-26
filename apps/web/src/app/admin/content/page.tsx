'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { HeroBannerEditor } from '@/components/hero-banner-editor';
import { StatusBadge } from '@/components/StatusBadge';
import { apiFetch } from '@/lib/api';
import type { CmsArticle, CmsBanner } from '@/lib/types';

export default function AdminContentPage() {
  const [articles, setArticles] = useState<CmsArticle[]>([]);
  const [banners, setBanners] = useState<CmsBanner[]>([]);
  const [showArticleForm, setShowArticleForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('Travel Guide');
  const [excerpt, setExcerpt] = useState('');
  const [body, setBody] = useState('');
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');

  const loadContent = useCallback(async () => {
    try {
      const [a, b] = await Promise.all([
        apiFetch<CmsArticle[]>('/cms/admin/articles', { auth: true }),
        apiFetch<CmsBanner[]>('/cms/admin/banners', { auth: true }),
      ]);
      setArticles(a);
      setBanners(b);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load CMS content');
    }
  }, []);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  async function handleCreateArticle(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch('/cms/admin/articles', {
        method: 'POST',
        auth: true,
        body: JSON.stringify({ title, slug, category, excerpt, body, status }),
      });
      setShowArticleForm(false);
      setTitle('');
      setSlug('');
      setExcerpt('');
      setBody('');
      await loadContent();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save article');
    }
  }

  async function togglePublish(article: CmsArticle) {
    const nextStatus = article.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    await apiFetch(`/cms/admin/articles/${article.id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ status: nextStatus }),
    });
    await loadContent();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-normal text-foreground">
            CMS Content & Banners
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Publishing an article dispatches <code className="font-mono">cms.published</code> to n8n.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowArticleForm((v) => !v)}
          className="btn-primary text-sm"
        >
          <Plus className="h-4 w-4" />
          New Article
        </button>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-700">
          {error}
        </div>
      )}

      {showArticleForm && (
        <form
          onSubmit={handleCreateArticle}
          className="rounded-3xl bg-white p-6 space-y-4 card-shadow"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-muted-foreground">
                Title
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="form-input mt-1.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-muted-foreground">
                Slug
              </label>
              <input
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="haneda-airport-esim-tips"
                className="form-input mt-1.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-muted-foreground">
                Category
              </label>
              <input
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="form-input mt-1.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-muted-foreground">
                Initial Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'DRAFT' | 'PUBLISHED')}
                className="form-input mt-1.5"
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED (triggers n8n)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-muted-foreground">
              Excerpt
            </label>
            <input
              required
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="form-input mt-1.5"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-muted-foreground">
              Body
            </label>
            <textarea
              required
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="form-input mt-1.5"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowArticleForm(false)}
              className="btn-secondary text-sm"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary text-sm">
              Save Article
            </button>
          </div>
        </form>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">Articles</h2>
        <div className="overflow-x-auto rounded-3xl bg-white p-2 card-shadow">
          <table className="w-full text-left text-sm">
            <thead className="admin-table-head text-xs font-semibold uppercase tracking-wider text-[#454745]">
              <tr>
                <th className="rounded-l-xl px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="rounded-r-xl px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {articles.map((article) => (
                <tr key={article.id}>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-foreground">{article.title}</p>
                    <p className="font-mono text-xs text-muted-foreground">/{article.slug}</p>
                  </td>
                  <td className="px-4 py-3.5 text-muted-foreground">{article.category}</td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={article.status} />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => togglePublish(article)}
                      className="text-xs font-semibold text-foreground underline cursor-pointer"
                    >
                      {article.status === 'PUBLISHED' ? 'Unpublish' : 'Publish & Trigger n8n'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <HeroBannerEditor banners={banners} onSaved={loadContent} onError={setError} />
    </div>
  );
}
