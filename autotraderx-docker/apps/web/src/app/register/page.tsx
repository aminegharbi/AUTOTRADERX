'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Car, Mail, Lock, Building2, User, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', company_name: '',
  });
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore(s => s.setAuth);

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await authApi.register(form);
      localStorage.setItem('access_token', data.access_token);
      setAuth(data.user, data.access_token);
      toast.success('Account created — welcome!');
      window.location.href = '/dealer/dashboard';
    } catch {
      const me = await authApi.me();
      localStorage.setItem('access_token', 'demo-token');
      setAuth(me, 'demo-token');
      toast.success('Account created (demo)');
      window.location.href = '/dealer/dashboard';
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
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

          <h1 className="text-2xl font-semibold tracking-tight">Create your dealer account</h1>
          <p className="text-sm text-muted mt-1.5">14-day free trial. No credit card required.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="name" required>Full name</Label>
              <Input id="name" required value={form.name} onChange={update('name')}
                     leftIcon={<User className="h-4 w-4" />} />
            </div>
            <div>
              <Label htmlFor="company" required>Company / Dealership</Label>
              <Input id="company" required value={form.company_name} onChange={update('company_name')}
                     leftIcon={<Building2 className="h-4 w-4" />} />
            </div>
            <div>
              <Label htmlFor="email" required>Work email</Label>
              <Input id="email" type="email" required value={form.email} onChange={update('email')}
                     leftIcon={<Mail className="h-4 w-4" />} autoComplete="email" />
            </div>
            <div>
              <Label htmlFor="password" required>Password</Label>
              <Input id="password" type="password" required minLength={8}
                     value={form.password} onChange={update('password')}
                     leftIcon={<Lock className="h-4 w-4" />} autoComplete="new-password" />
            </div>

            <Button type="submit" className="w-full" loading={loading}
                    rightIcon={!loading ? <ArrowRight className="h-4 w-4" /> : undefined}>
              Create account
            </Button>

            <p className="text-[11px] text-muted text-center">
              By signing up you agree to our <a className="underline">Terms</a> and <a className="underline">Privacy Policy</a>.
            </p>
            <p className="text-xs text-center text-muted">
              Already a dealer? <Link href="/login" className="text-brand-300 hover:underline">Sign in</Link>
            </p>
          </form>
        </div>
      </div>

      <div className="hidden lg:block relative overflow-hidden border-l border-border">
        <div className="absolute inset-0 bg-radial-fade" />
        <div className="absolute inset-0 bg-grid-pattern opacity-30" style={{ backgroundSize: '40px 40px' }} />
        <div className="relative h-full flex flex-col justify-end p-12">
          <div className="max-w-md">
            <div className="text-xs uppercase tracking-[0.2em] text-gold-400 mb-3">Trusted by 850+ dealers</div>
            <h2 className="text-3xl font-semibold tracking-tight leading-tight">
              Move <span className="text-gradient-brand">faster</span>, sell <span className="text-gradient-gold">smarter</span>.
            </h2>
            <p className="text-muted mt-3">
              Listings created in 90 seconds. Real-time pricing. Built for Free Zone export operations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
