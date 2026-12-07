import { useState } from 'react';
import { Link } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { AlertCircle, Loader2, CheckCircle, Mail } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const d = await res.json() as { ok?: boolean; error?: string };
      if (!res.ok) { setError(d.error ?? 'Something went wrong.'); return; }
      setSent(true);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Forgot Password — GoldBet Casino</title>
        <meta name="description" content="Reset your GoldBet Casino password." />
        <meta name="robots" content="noindex" />
      </Helmet>
      <main className="min-h-screen flex items-center justify-center px-4 py-20 bg-[hsl(var(--background))]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <Link to="/" className="inline-block">
              <span className="text-3xl font-black tracking-wider text-[hsl(var(--primary))]" style={{ fontFamily: 'var(--font-heading)' }}>
                GOLD<span className="text-foreground">BET</span>
              </span>
            </Link>
            <h1 className="sr-only">Forgot Password — GoldBet Casino</h1>
            <p className="text-[hsl(var(--muted-foreground))] text-sm mt-1">Password Recovery</p>
          </div>

          <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-sm p-8">
            {sent ? (
              <div className="flex flex-col items-center gap-4 py-4 text-center">
                <div className="w-12 h-12 rounded-full bg-[hsl(var(--success))]/10 flex items-center justify-center">
                  <CheckCircle size={24} className="text-[hsl(var(--success))]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground mb-1">Check your email</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] leading-relaxed">
                    If an account exists for <strong className="text-foreground">{email}</strong>, we've sent a password reset link. Check your inbox and spam folder.
                  </p>
                </div>
                <Link
                  to="/login"
                  className="text-xs text-[hsl(var(--primary))] hover:underline font-medium mt-2"
                >
                  Back to Sign In
                </Link>
              </div>
            ) : (
              <>
                <p className="text-xs text-[hsl(var(--muted-foreground))] mb-5 leading-relaxed">
                  Enter your account email address and we'll send you a link to reset your password.
                </p>

                {error && (
                  <div className="flex items-center gap-2 bg-[hsl(var(--destructive))]/10 border border-[hsl(var(--destructive))]/30 rounded-sm px-3 py-2 mb-4">
                    <AlertCircle size={14} className="text-[hsl(var(--destructive))] shrink-0" />
                    <span className="text-xs text-[hsl(var(--destructive))]">{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wide mb-1.5">Email Address</label>
                    <div className="relative">
                      <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full bg-[hsl(var(--background))] border border-[hsl(var(--border))] rounded-sm pl-9 pr-3 py-2.5 text-sm text-foreground placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none focus:border-[hsl(var(--primary))] transition-colors"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 text-sm font-bold text-[hsl(var(--background))] bg-[hsl(var(--primary))] rounded-sm uppercase tracking-widest hover:brightness-110 transition-all disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
                    style={{ boxShadow: '0 0 20px hsl(var(--primary) / 0.3)' }}
                  >
                    {loading && <Loader2 size={16} className="animate-spin" />}
                    {loading ? 'Sending...' : 'Send Reset Link'}
                  </button>
                </form>

                <p className="text-center text-xs text-[hsl(var(--muted-foreground))] mt-4">
                  Remember your password?{' '}
                  <Link to="/login" className="text-[hsl(var(--primary))] hover:underline font-medium">Sign In</Link>
                </p>
              </>
            )}
          </div>
        </motion.div>
      </main>
    </>
  );
}
