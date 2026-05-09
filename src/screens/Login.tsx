import React, { useState } from 'react';
import { useAppContext } from '../AppContext';

interface LoginProps {
  onComplete: () => void;
}

export default function Login({ onComplete }: LoginProps) {
  const { login, loginError, isLoggedIn } = useAppContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email || !password) return;
    setIsSubmitting(true);
    const success = await login(email, password);
    setIsSubmitting(false);
    if (success) {
      onComplete();
    }
  };

  const handleForgotPassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!resetEmail) return;

    // For demo purposes, just show a success message
    // In a real app, this would call Supabase's resetPasswordForEmail
    setResetMessage('If an account with that email exists, we\'ve sent you a password reset link.');
    setTimeout(() => {
      setShowForgotPassword(false);
      setResetEmail('');
      setResetMessage('');
    }, 3000);
  };

  if (isLoggedIn) {
    onComplete();
    return null;
  }

  return (
    <div className="w-full h-full bg-base flex flex-col justify-between p-6 relative">
      <div className="flex flex-col gap-3 mt-12">
        <div className="font-heading text-[1.5rem] text-primary">Welcome back.</div>
        <p className="font-body text-[15px] text-secondary max-w-lg">
          Sign in to continue syncing your usage data and keeping your Mirror profile up to date.
        </p>
      </div>

      <form onSubmit={showForgotPassword ? handleForgotPassword : handleSubmit} className="flex flex-col gap-4">
        {showForgotPassword ? (
          <>
            <label className="font-mono text-[11px] text-ghost uppercase tracking-[0.18em]">Reset Password</label>
            <input
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              className="w-full bg-surface-container rounded-sm border border-border-subtle px-3 py-3 text-primary outline-none"
              placeholder="Enter your email address"
              required
            />

            <button
              type="submit"
              className="w-full bg-primary text-inverse rounded-md py-4 font-heading text-[0.95rem] transition-opacity hover:opacity-90"
            >
              Send Reset Link
            </button>

            <button
              type="button"
              onClick={() => {
                setShowForgotPassword(false);
                setResetEmail('');
                setResetMessage('');
              }}
              className="w-full font-body text-[13px] text-secondary py-2 hover:text-primary transition-colors"
            >
              Back to Sign In
            </button>
          </>
        ) : (
          <>
            <label className="font-mono text-[11px] text-ghost uppercase tracking-[0.18em]">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-surface-container rounded-sm border border-border-subtle px-3 py-3 text-primary outline-none"
              placeholder="you@example.com"
              required
            />

            <label className="font-mono text-[11px] text-ghost uppercase tracking-[0.18em]">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-surface-container rounded-sm border border-border-subtle px-3 py-3 text-primary outline-none"
              placeholder="Enter your password"
              required
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowForgotPassword(true)}
                className="font-body text-[13px] text-secondary hover:text-primary transition-colors"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary text-inverse rounded-md py-4 font-heading text-[0.95rem] transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </>
        )}
      </form>

      {(loginError && !showForgotPassword) && (
        <div className="bg-[#FF453A]/10 border border-[#FF453A]/20 rounded p-3 text-[13px] text-[#FF453A]">
          {loginError}
        </div>
      )}

      {resetMessage && (
        <div className="bg-[#30D158]/10 border border-[#30D158]/20 rounded p-3 text-[13px] text-[#30D158]">
          {resetMessage}
        </div>
      )}

      {!showForgotPassword && (
        <div className="text-center font-body text-[13px] text-secondary mt-6">
          Contact your administrator if you need access to Mirror.
        </div>
      )}
    </div>
  );
}
