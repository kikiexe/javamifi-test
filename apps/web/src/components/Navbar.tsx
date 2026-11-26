'use client';

import type React from 'react';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowUpRight, ArrowRight } from 'lucide-react';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === '/';

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    if (!isHome) return;
    e.preventDefault();
    const element = document.getElementById(targetId);

    if (element) {
      const headerOffset = 100;
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = elementPosition - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
      setIsOpen(false);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-4 pt-4">
      <div className="max-w-7xl mx-auto transition-all duration-300 rounded-2xl bg-white/75 backdrop-blur-xl border border-zinc-200/80 px-6 py-3 shadow-xs">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 cursor-pointer">
            <img
              src="/logo-nobg.webp"
              alt="RoamFi Logo"
              className="h-7 w-7 object-contain"
            />
            <span className="text-lg font-medium tracking-tight text-black">RoamFi</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <a
              href="/#how-it-works"
              onClick={(e) => handleSmoothScroll(e, 'how-it-works')}
              className="text-sm text-zinc-600 hover:text-black transition-colors cursor-pointer"
            >
              Mission
            </a>
            <a
              href="/#features"
              onClick={(e) => handleSmoothScroll(e, 'features')}
              className="text-sm text-zinc-600 hover:text-black transition-colors cursor-pointer"
            >
              Features
            </a>
            <a
              href="/#pricing"
              onClick={(e) => handleSmoothScroll(e, 'pricing')}
              className="text-sm text-zinc-600 hover:text-black transition-colors cursor-pointer"
            >
              Destinations
            </a>
            <a
              href="/#testimonials"
              onClick={(e) => handleSmoothScroll(e, 'testimonials')}
              className="text-sm text-zinc-600 hover:text-black transition-colors cursor-pointer"
            >
              Reviews
            </a>
            <a
              href="/#faq"
              onClick={(e) => handleSmoothScroll(e, 'faq')}
              className="text-sm text-zinc-600 hover:text-black transition-colors cursor-pointer"
            >
              FAQ
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-2">
            <a
              href="/#pricing"
              onClick={(e) => handleSmoothScroll(e, 'pricing')}
              className="relative flex items-center gap-0 border border-zinc-300 rounded-full pl-5 pr-1 py-1 transition-all duration-300 group overflow-hidden cursor-pointer"
            >
              <span className="absolute inset-0 rounded-full scale-x-0 origin-right group-hover:scale-x-100 transition-transform duration-300 bg-black" />
              <span className="text-sm pr-3 relative z-10 transition-colors duration-300 text-black group-hover:text-white">
                Book a plan
              </span>
              <span className="w-8 h-8 rounded-full flex items-center justify-center relative z-10">
                <ArrowRight className="w-4 h-4 text-black group-hover:opacity-0 absolute transition-opacity duration-300" />
                <ArrowUpRight className="w-4 h-4 text-black group-hover:text-white opacity-0 group-hover:opacity-100 transition-all duration-300" />
              </span>
            </a>
          </div>

          <button
            type="button"
            aria-label="Toggle menu"
            className="md:hidden text-black transition-colors duration-300"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {isOpen && (
          <nav className="md:hidden mt-6 pb-6 flex flex-col gap-4 border-t border-zinc-200 pt-6">
            <a
              href="/#how-it-works"
              onClick={(e) => handleSmoothScroll(e, 'how-it-works')}
              className="text-zinc-600 hover:text-black transition-colors cursor-pointer"
            >
              Mission
            </a>
            <a
              href="/#features"
              onClick={(e) => handleSmoothScroll(e, 'features')}
              className="text-zinc-600 hover:text-black transition-colors cursor-pointer"
            >
              Features
            </a>
            <a
              href="/#pricing"
              onClick={(e) => handleSmoothScroll(e, 'pricing')}
              className="text-zinc-600 hover:text-black transition-colors cursor-pointer"
            >
              Destinations
            </a>
            <a
              href="/#testimonials"
              onClick={(e) => handleSmoothScroll(e, 'testimonials')}
              className="text-zinc-600 hover:text-black transition-colors cursor-pointer"
            >
              Reviews
            </a>
            <a
              href="/#faq"
              onClick={(e) => handleSmoothScroll(e, 'faq')}
              className="text-zinc-600 hover:text-black transition-colors cursor-pointer"
            >
              FAQ
            </a>
            <div className="flex flex-col gap-3 mt-2 pt-4 border-t border-zinc-200">
              <a
                href="/#pricing"
                onClick={(e) => handleSmoothScroll(e, 'pricing')}
                className="relative flex items-center gap-0 border border-zinc-300 rounded-full pl-5 pr-1 py-1 w-fit transition-all duration-300 group overflow-hidden"
              >
                <span className="absolute inset-0 rounded-full scale-x-0 origin-right group-hover:scale-x-100 transition-transform duration-300 bg-black" />
                <span className="text-sm pr-3 relative z-10 transition-colors duration-300 text-black group-hover:text-white">
                  Book a plan
                </span>
                <span className="w-8 h-8 rounded-full flex items-center justify-center relative z-10">
                  <ArrowRight className="w-4 h-4 text-black group-hover:opacity-0 absolute transition-opacity duration-300" />
                  <ArrowUpRight className="w-4 h-4 text-black group-hover:text-white opacity-0 group-hover:opacity-100 transition-all duration-300" />
                </span>
              </a>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
