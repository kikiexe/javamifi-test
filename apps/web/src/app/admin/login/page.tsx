'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowUpRight, Wifi } from 'lucide-react';
import { apiFetch, setStoredToken } from '@/lib/api';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@roamfi.id');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ accessToken: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setStoredToken(res.accessToken);
      router.push('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 sm:p-10 card-shadow">
        <div className="flex items-center gap-3">
          <img
            src="/logo-nobg.webp"
            alt="RoamFi Logo"
            className="h-9 w-9 object-contain"
          />
          <div>
            <h1 className="font-serif text-2xl font-normal text-foreground">RoamFi CMS</h1>
            <p className="text-xs text-muted-foreground">
              Sign in to manage plans, guides, and n8n logs
            </p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="mt-7 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Admin Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input mt-1.5"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input mt-1.5"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full relative flex items-center justify-between bg-foreground text-background rounded-full pl-6 pr-1.5 py-1.5 transition-all duration-300 hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            <span className="text-sm font-medium">{loading ? 'Signing in...' : 'Sign In'}</span>
            <span className="w-10 h-10 bg-background rounded-full flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4 text-foreground" />
            </span>
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
          <span>Seeded: admin@roamfi.id / admin123</span>
          <Link href="/" className="font-semibold text-foreground underline">
            Storefront
          </Link>
        </div>
      </div>
    </main>
  );
}
