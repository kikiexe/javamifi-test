'use client';

import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import type { CmsBanner } from '@/lib/types';

interface HeroBannerEditorProps {
  banners: CmsBanner[];
  onSaved: () => Promise<void>;
  onError: (error: string | null) => void;
}

export function HeroBannerEditor({
  banners,
  onSaved,
  onError,
}: HeroBannerEditorProps) {
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [bannerBadge, setBannerBadge] = useState('');

  function startEditBanner(banner: CmsBanner) {
    setEditingBannerId(banner.id);
    setBannerTitle(banner.title);
    setBannerSubtitle(banner.subtitle);
    setBannerBadge(banner.badgeText || '');
  }

  async function handleSaveBanner(e: React.FormEvent) {
    e.preventDefault();
    if (!editingBannerId) return;
    onError(null);
    try {
      await apiFetch(`/cms/admin/banners/${editingBannerId}`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({
          title: bannerTitle,
          subtitle: bannerSubtitle,
          badgeText: bannerBadge,
        }),
      });
      setEditingBannerId(null);
      await onSaved();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to update banner');
    }
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-foreground">Homepage Hero Banner</h2>
      <div className="grid gap-4">
        {banners.map((banner) => (
          <div key={banner.id} className="rounded-3xl bg-white p-6 card-shadow">
            {editingBannerId === banner.id ? (
              <form onSubmit={handleSaveBanner} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-muted-foreground">
                    Hero Headline (Displayed on Storefront)
                  </label>
                  <input
                    required
                    value={bannerTitle}
                    onChange={(e) => setBannerTitle(e.target.value)}
                    className="form-input mt-1.5"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-muted-foreground">
                    Subtitle
                  </label>
                  <input
                    required
                    value={bannerSubtitle}
                    onChange={(e) => setBannerSubtitle(e.target.value)}
                    className="form-input mt-1.5"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-muted-foreground">
                    Badge Text
                  </label>
                  <input
                    value={bannerBadge}
                    onChange={(e) => setBannerBadge(e.target.value)}
                    className="form-input mt-1.5"
                  />
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingBannerId(null)}
                    className="btn-secondary text-sm"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary text-sm">
                    Save Banner
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {banner.badgeText || 'Active Hero Banner'}
                  </span>
                  <h3 className="mt-3 text-xl font-bold text-foreground">{banner.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{banner.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => startEditBanner(banner)}
                  className="btn-tertiary text-xs shrink-0"
                >
                  Edit Hero Headline
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
