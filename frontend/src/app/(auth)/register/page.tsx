'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ShieldAlert, User, Mail, Lock, Phone, UserPlus } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useI18n } from '@/lib/i18n';

export default function RegisterPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await authApi.register({
        full_name: fullName,
        email,
        password,
        phone_number: phone,
      });

      // Auto login after registration
      const tokenRes = await authApi.login(email, password);
      localStorage.setItem('civicfix_token', tokenRes.access_token);
      
      const userRes = await authApi.me();
      localStorage.setItem('civicfix_user', JSON.stringify(userRes));

      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || t("Failed to create account. Please try again."));
    } finally {
      setLoading(false);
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
        <h1 className="text-4xl sm:text-5xl font-extrabold text-content-primary leading-[1.02]">{t("Create Citizen Account")}</h1>
        <p className="text-content-secondary text-sm">{t("Report & track city infrastructure repairs")}</p>
      </div>

      <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-surface-border space-y-6">
        {error && (
          <div className="p-3.5 rounded-xl bg-md-red-subtle border border-status-danger-border text-md-red text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-content-primary uppercase tracking-wider">{t("Full Name")}</label>
            <div className="relative">
              <User className="w-4 h-4 text-content-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t("Jane Citizen")}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-card border border-surface-border text-content-primary placeholder:text-content-muted focus:outline-none focus:border-md-black text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-content-primary uppercase tracking-wider">{t("Email Address")}</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-content-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("jane@example.com")}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-card border border-surface-border text-content-primary placeholder:text-content-muted focus:outline-none focus:border-md-black text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-content-primary uppercase tracking-wider">{t("Phone Number (Optional)")}</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-content-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(555) 019-2834"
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
                placeholder={t("Minimum 8 characters")}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-card border border-surface-border text-content-primary placeholder:text-content-muted focus:outline-none focus:border-md-black text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-action-primary hover:bg-action-primary-hover text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            {loading ? t("Creating Account...") : t("Register Account")}
            <UserPlus className="w-4 h-4" />
          </button>
        </form>
      </div>

      <p className="text-center text-xs text-content-secondary">
        {t("Already registered?")}{' '}
        <Link href="/login" className="text-content-primary font-semibold hover:underline">
          {t("Sign In")}
        </Link>
      </p>
    </div>
  );
}
