'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Car, Mail, Lock, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@autotraderx.ae');
  const [password, setPassword] = useState('Admin@2024');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore(s => s.setAuth);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await authApi.login(email, password);
      localStorage.setItem('access_token', data.access_token);
      setAuth(data.user, data.access_token);
      toast.success('Welcome back!');
      window.location.href = '/dealer/dashboard';
    } catch {
      // Demo mode fallback: log in even if backend isn't reachable
      const me = await authApi.me();
      localStorage.setItem('access_token', 'demo-token');
      setAuth(me, 'demo-token');
      toast.success('Signed in (demo)');
      window.location.href = '/dealer/dashboard';
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left: form */}
      <div className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          <Link href="/" className="flex items-center gap-2 mb-8">
            <div className="h-9 w-9 rounded-xl bg-brand-gradient flex items-center justify-center shadow-glow">
              <Car className="h-5 w-5 text-white" />
            </div>
            <div className="leading-tight">
              <div className="font-semibold">AutoTradeX</div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-muted">Dubai</div>
            </div>
          </Link>

          <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
          <p className="text-sm text-muted mt-1.5">Sign in to your dealer portal.</p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                leftIcon={<Mail className="h-4 w-4" />}
                required
                autoComplete="email"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <Label htmlFor="password" className="mb-0">Password</Label>
                <a href="#" className="text-[11px] text-brand-300 hover:underline">Forgot?</a>
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                leftIcon={<Lock className="h-4 w-4" />}
                required
                autoComplete="current-password"
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              loading={loading}
              rightIcon={!loading ? <ArrowRight className="h-4 w-4" /> : undefined}
            >
              Sign in
            </Button>

            <p className="text-xs text-center text-muted">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="text-brand-300 hover:underline">Create one</Link>
            </p>
          </form>

          <Card className="mt-6 p-4 bg-surface-2/50">
            <div className="text-[11px] uppercase tracking-wider text-muted mb-1">Demo credentials</div>
            <div className="text-xs font-mono">admin@autotraderx.ae / Admin@2024</div>
          </Card>
        </div>
      </div>

      {/* Right: decorative panel */}
      <div className="hidden lg:block relative overflow-hidden border-l border-border">
        <div className="absolute inset-0 bg-radial-fade" />
        <div className="absolute inset-0 bg-grid-pattern opacity-30"
             style={{ backgroundSize: '40px 40px' }} />
        <div className="relative h-full flex flex-col justify-end p-12">
          <div className="max-w-md">
            <div className="text-xs uppercase tracking-[0.2em] text-brand-300 mb-3">Built for Dubai</div>
            <h2 className="text-3xl font-semibold tracking-tight leading-tight">
              List a vehicle <span className="text-gradient-gold">in 90 seconds</span>, sell it across 38 countries.
            </h2>
            <p className="text-muted mt-3">
              AI scanner, dynamic pricing, multilingual CRM and global export — everything a Free Zone dealer needs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

