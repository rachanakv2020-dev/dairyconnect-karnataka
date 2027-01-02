import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { USE_MOCK_API } from '../../services/api';
import { ForgotPasswordModal } from './ForgotPasswordModal';
import { FormField } from '../../components/forms/FormField';
import { Button } from '../../components/common/Button';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [authError, setAuthError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    setAuthError('');
    try {
      await login(values, remember);
      showToast('Signed in to HasuMitra Admin Dashboard.', 'success');
      navigate('/');
    } catch (err) {
      setAuthError(err.message || 'Invalid email or password.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FFF8E8] px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-[#e7e0cf] bg-white shadow-xl md:grid-cols-12">
        {/* Left Brand Panel */}
        <div className="flex flex-col justify-between bg-[#155B35] p-8 text-white md:col-span-5">
          <div className="space-y-4">
            <div className="flex flex-col items-start gap-3">
              <img
                src="/assets/hasumitra-logo-dark.jpg"
                alt="HasuMitra (ಹಸುಮಿತ್ರ) Logo"
                className="w-44 max-w-full rounded-2xl border border-white/15 shadow-lg object-contain bg-[#062919]"
              />
            </div>
            <p className="text-xs leading-relaxed text-white/80">
              Manage bilingual Karnataka dairy guides, cattle breeds, nutrition schedules, healthcare advisories, shed planner templates, calculator defaults, verified government schemes, farmer surveys, and community Q&A from one central console.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-white/15 bg-white/10 p-4 text-[11px] leading-relaxed text-white/90">
            <strong className="text-[#F2C45B]">Security Notice:</strong> Production credentials are verified exclusively through the Express &amp; PostgreSQL backend API. No admin passwords are stored in frontend code.
          </div>
        </div>

        {/* Right Login Form */}
        <div className="p-8 sm:p-10 md:col-span-7 flex flex-col justify-center space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-[#155B35]">Admin Sign In</h1>
            <p className="mt-1 text-xs text-[#5c6b60]">
              Enter your administrator credentials to access the HasuMitra CMS.
            </p>
          </div>

          {USE_MOCK_API && (
            <div className="rounded-xl border border-[#F2C45B] bg-[#FFF8E8] px-3.5 py-2.5 text-[11px] text-[#5c4308]">
              <strong>Development Preview Mode:</strong> Backend mock adapter is active (<code className="font-mono">VITE_USE_MOCK_API=true</code>). Enter any valid email and password (4+ chars) to preview the dashboard.
            </div>
          )}

          {authError && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField label="Email Address" required error={errors.email?.message}>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#8c998f]" />
                <input
                  type="email"
                  autoComplete="email"
                  className="hm-input pl-9"
                  placeholder="name@hasumitra.in"
                  {...register('email', {
                    required: 'Email address is required.',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Please enter a valid email address.' },
                  })}
                />
              </div>
            </FormField>

            <FormField label="Password" required error={errors.password?.message}>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#8c998f]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="hm-input pl-9 pr-10"
                  placeholder="Enter your password"
                  {...register('password', {
                    required: 'Password is required.',
                    minLength: { value: 4, message: 'Password must be at least 4 characters.' },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-2.5 text-[#5c6b60] hover:text-[#155B35]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </FormField>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer text-[#5c6b60]">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#155B35]"
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="font-semibold text-[#155B35] hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in…' : 'Login to Dashboard'}
            </Button>
          </form>
        </div>
      </div>

      <ForgotPasswordModal open={forgotOpen} onClose={() => setForgotOpen(false)} />
    </div>
  );
}
