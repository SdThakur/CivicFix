'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Mail, Lock, LogIn, ArrowRight } from 'lucide-react';
import { authApi } from '@/lib/api';
import { homeForRole } from '@/config/navigation';
import { useI18n } from '@/lib/i18n';

export default function LoginPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const tokenRes = await authApi.login(email, password);
      localStorage.setItem('civicfix_token', tokenRes.access_token);
      
      const userRes = await authApi.me();
      localStorage.setItem('civicfix_user', JSON.stringify(userRes));

      router.push(homeForRole(userRes.role));
    } catch (err: any) {
      setError(err.response?.data?.detail || t("Invalid email or password. Try citizen@civicfix.gov / password123"));
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (demoRole: string) => {
    setPassword('password123');
    if (demoRole === 'citizen') {
      setEmail('citizen@civicfix.gov');
    } else if (demoRole === 'employee') {
      setEmail('employee@civicfix.gov');
    } else if (demoRole === 'manager') {
      setEmail('manager@civicfix.gov');
    } else if (demoRole === 'admin') {
      setEmail('admin@civicfix.gov');
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl overflow-hidden bg-surface-card border border-surface-border-strong p-1.5 flex items-center justify-center mx-auto shadow-md">
          <Image
            src="/logo.webp"
            alt={t("CivicFix Logo")}
            width={48}
            height={48}
            className="w-full h-full object-contain"
            priority
          />
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-content-primary leading-[1.02]">{t("Sign in to CivicFix")}</h1>
        <p className="text-content-secondary text-sm">{t("Access your citizen dashboard or municipal portal")}</p>
      </div>

      <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-surface-border space-y-6">
        {error && (
          <div className="p-3.5 rounded-xl bg-md-red-subtle border border-status-danger-border text-md-red text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-content-primary uppercase tracking-wider">{t("Email Address")}</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-content-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("citizen@civicfix.gov")}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-card border border-surface-border text-content-primary placeholder:text-content-muted focus:outline-none focus:border-md-black text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-content-primary uppercase tracking-wider">{t("Password")}</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-content-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-card border border-surface-border text-content-primary placeholder:text-content-muted focus:outline-none focus:border-md-black text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-action-primary hover:bg-action-primary-hover text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            {loading ? t("Authenticating...") : t("Sign In")}
            <LogIn className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Fast Login Pills */}
        <div className="pt-4 border-t border-surface-border space-y-2">
          <div className="flex items-center justify-between text-xs text-content-secondary font-medium">
            <span>{t("Quick Demo Login:")}</span>
            <span className="text-[11px] text-content-muted font-mono">{t("pwd: password123")}</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={() => handleQuickLogin('citizen')}
              className="py-1.5 px-2 rounded-lg bg-surface-card border border-surface-border hover:border-surface-border-strong hover:bg-surface-card-hover text-[11px] font-medium text-content-primary transition-colors"
            >
              {t("Citizen")}
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('employee')}
              className="py-1.5 px-2 rounded-lg bg-surface-card border border-surface-border hover:border-surface-border-strong hover:bg-surface-card-hover text-[11px] font-medium text-content-primary transition-colors"
            >
              {t("Worker")}
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('manager')}
              className="py-1.5 px-2 rounded-lg bg-surface-card border border-surface-border hover:border-surface-border-strong hover:bg-surface-card-hover text-[11px] font-medium text-content-primary transition-colors"
            >
              {t("Manager")}
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('admin')}
              className="py-1.5 px-2 rounded-lg bg-surface-card border border-surface-border hover:border-surface-border-strong hover:bg-surface-card-hover text-[11px] font-medium text-content-primary transition-colors"
            >
              {t("Admin")}
            </button>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-content-secondary">
        {t("Don't have an account?")}{' '}
        <Link href="/register" className="text-content-primary font-semibold hover:underline">
          {t("Register as Citizen")}
        </Link>
      </p>
    </div>
  );
}
