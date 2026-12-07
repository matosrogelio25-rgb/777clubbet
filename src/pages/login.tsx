import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';
import { signIn } from '@/lib/auth/auth-client';

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await signIn.email({ email: form.email, password: form.password });
      if (result.error) { setError(result.error.message ?? 'Sign in failed.'); return; }
      navigate('/dashboard');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Sign In — GoldBet Casino</title>
        <meta name="description" content="Sign in to your GoldBet Casino account to play slots, claim bonuses, and manage your wallet." />
        <meta property="og:title" content="Sign In — GoldBet Casino" />
        <meta property="og:description" content="Sign in to your GoldBet Casino account." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://777clubbet.win/login" />
        <meta property="og:image" content="https://777clubbet.win/og-image.svg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://777clubbet.win/og-image.svg" />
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
            <h1 className="sr-only">Sign In to GoldBet Casino</h1>
            <p className="text-[hsl(var(--muted-foreground))] text-sm mt-1">Welcome back, player</p>
          </div>

          <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-sm p-8">
            {error && (
              <div className="flex items-center gap-2 bg-[hsl(var(--destructive))]/10 border border-[hsl(var(--destructive))]/30 rounded-sm px-3 py-2 mb-4">
                <AlertCircle size={14} className="text-[hsl(var(--destructive))] shrink-0" />
                <span className="text-xs text-[hsl(var(--destructive))]">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wide mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full bg-[hsl(var(--background))] border border-[hsl(var(--border))] rounded-sm px-3 py-2.5 text-sm text-foreground placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none focus:border-[hsl(var(--primary))] transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wide mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Your password"
                    className="w-full bg-[hsl(var(--background))] border border-[hsl(var(--border))] rounded-sm px-3 py-2.5 pr-10 text-sm text-foreground placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none focus:border-[hsl(var(--primary))] transition-colors"
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))] hover:text-foreground">
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 text-sm font-bold text-[hsl(var(--background))] bg-[hsl(var(--primary))] rounded-sm uppercase tracking-widest hover:brightness-110 transition-all disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
                style={{ boxShadow: '0 0 20px hsl(var(--primary) / 0.3)' }}
              >
                {loading && <Loader2 size={16} className="animate-spin" />}
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            <div className="flex flex-col items-center gap-1.5 mt-4">
              <Link to="/forgot-password" className="text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))] transition-colors">
                Forgot your password?
              </Link>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">
                Don't have an account?{' '}
                <Link to="/register" className="text-[hsl(var(--primary))] hover:underline font-medium">Create Account</Link>
              </p>
            </div>
          </div>
        </motion.div>
      </main>
    </>
  );
}
