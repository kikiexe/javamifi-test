'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Wifi,
  FileText,
  ShoppingBag,
  Workflow,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { clearStoredToken, getStoredToken } from '@/lib/api';

const NAV_ITEMS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/plans', label: 'Plans Catalog', icon: Wifi },
  { href: '/admin/content', label: 'CMS Content', icon: FileText },
  { href: '/admin/orders', label: 'Orders & Payments', icon: ShoppingBag },
  { href: '/admin/automations', label: 'n8n Automations', icon: Workflow },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  const isLoginRoute = pathname === '/admin/login';

  useEffect(() => {
    if (isLoginRoute) {
      setReady(true);
      return;
    }
    const token = getStoredToken();
    if (!token) {
      router.replace('/admin/login');
      return;
    }
    setReady(true);
  }, [isLoginRoute, router]);

  if (isLoginRoute) {
    return <>{children}</>;
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Checking session...
      </div>
    );
  }

  function handleLogout() {
    clearStoredToken();
    router.push('/admin/login');
  }

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="w-64 shrink-0 border-r border-border bg-white flex flex-col justify-between">
        <div>
          <div className="flex h-18 items-center gap-2.5 border-b border-border px-6">
            <img
              src="/logo-nobg.webp"
              alt="RoamFi Logo"
              className="h-7 w-7 object-contain"
            />
            <span className="font-serif text-xl text-foreground">RoamFi CMS</span>
          </div>

          <nav className="p-4 space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-foreground text-background'
                      : 'text-muted-foreground hover:bg-zinc-100 hover:text-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-border p-4 space-y-1.5">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-xs font-medium text-foreground hover:bg-zinc-100"
          >
            <ExternalLink className="h-4 w-4" />
            View Public Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-6 lg:p-10">{children}</main>
    </div>
  );
}
