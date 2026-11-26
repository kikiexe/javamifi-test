'use client';

import Image from 'next/image';
import Link from 'next/link';
import { FileEdit } from 'lucide-react';
import type { CmsArticle } from '@/lib/types';

interface GuidesSectionProps {
  articles: CmsArticle[];
}

export function GuidesSection({ articles }: GuidesSectionProps) {
  return (
    <section id="guides" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#ADA996] to-[#F2F2F2] rounded-full mb-6">
            <FileEdit className="w-4 h-4 text-black" />
            <span className="text-xs text-black uppercase tracking-widest">Travel Guides</span>
          </div>
          <h2 className="font-serif text-4xl md:text-5xl font-normal mb-6">
            Tips before you board
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Practical checklists and comparisons to help you pick the right connection for your
            itinerary.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {articles.map((article, index) => (
            <Link
              key={article.id}
              href={`/guides/${article.slug}`}
              className="group cursor-pointer"
            >
              <div className="bg-card rounded-3xl overflow-hidden border border-border mb-5 aspect-[16/10] relative card-shadow">
                <Image
                  src={
                    article.coverImage ||
                    (index % 2 === 0
                      ? '/images/destination-japan.webp'
                      : '/images/destination-europe.webp')
                  }
                  alt={article.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <h3 className="text-foreground mb-2 group-hover:opacity-80 transition-opacity text-xl font-medium">
                {article.title}
              </h3>
              <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{article.excerpt}</p>
              <div className="flex items-center gap-4">
                <span className="px-3 py-1 border border-border rounded-full text-xs text-foreground">
                  {article.category}
                </span>
                <span className="text-xs text-muted-foreground">Read guide</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
