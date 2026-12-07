import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { Crown, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';
import { signUp } from '@/lib/auth/auth-client';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const refCode = searchParams.get('ref') ?? '';

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', ref: refCode });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setLoading(true);
    try {
      const result = await signUp.email({ email: form.email, password: form.password, name: form.name });
      if (result.error) { setError(result.error.message ?? 'Registration failed.'); return; }
      // Record referral if a code was provided
      if (form.ref) {
        try {
          await fetch('/api/referral/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ referralCode: form.ref }),
          });
        } catch {
          // Non-blocking — referral failure should not block registration
        }
      }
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
        <title>Create Account — Claim 100% Welcome Bonus | GoldBet Casino</title>
        <meta name="description" content="Join GoldBet Casino free. Create your account in seconds and claim your 100% welcome bonus up to $1,000 + 200 free spins." />
        <meta property="og:title" content="Create Account — Claim 100% Welcome Bonus | GoldBet Casino" />
        <meta property="og:description" content="Join free and claim your 100% welcome bonus up to $1,000 + 200 free spins." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://777clubbet.win/register" />
        <meta property="og:image" content="https://777clubbet.win/og-image.svg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://777clubbet.win/og-image.svg" />
        <meta name="robots" content="noindex" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          '@id': 'https://777clubbet.win/register#webpage',
          name: 'Create Account — GoldBet Casino',
          url: 'https://777clubbet.win/register',
          description: 'Create a free GoldBet Casino account and claim your 100% welcome bonus up to $1,000.',
          isPartOf: { '@id': 'https://777clubbet.win/#website' },
        }).replace(/</g, '\u003c')}</script>
      </Helmet>
      <main className="min-h-screen flex items-center justify-center px-4 py-20 bg-[hsl(var(--background))]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-block">
              <span className="text-3xl font-black tracking-wider text-[hsl(var(--primary))]" style={{ fontFamily: 'var(--font-heading)' }}>
                GOLD<span className="text-foreground">BET</span>
              </span>
            </Link>
            <h1 className="sr-only">Create Your GoldBet Casino Account</h1>
            <p className="text-[hsl(var(--muted-foreground))] text-sm mt-1">Create your free account</p>
          </div>

          <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-sm p-8">
            {/* Welcome bonus badge */}
            <div className="flex items-center gap-2 bg-[hsl(var(--primary))]/10 border border-[hsl(var(--primary))]/30 rounded-sm px-3 py-2 mb-6">
              <Crown size={14} className="text-[hsl(var(--primary))] shrink-0" />
              <span className="text-xs text-[hsl(var(--primary))] font-medium">Welcome Bonus: 100% up to $1,000 + 200 Free Spins</span>
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-[hsl(var(--destructive))]/10 border border-[hsl(var(--destructive))]/30 rounded-sm px-3 py-2 mb-4">
                <AlertCircle size={14} className="text-[hsl(var(--destructive))] shrink-0" />
                <span className="text-xs text-[hsl(var(--destructive))]">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wide mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="John Doe"
                  className="w-full bg-[hsl(var(--background))] border border-[hsl(var(--border))] rounded-sm px-3 py-2.5 text-sm text-foreground placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none focus:border-[hsl(var(--primary))] transition-colors"
                />
              </div>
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
                    placeholder="Min. 8 characters"
                    className="w-full bg-[hsl(var(--background))] border border-[hsl(var(--border))] rounded-sm px-3 py-2.5 pr-10 text-sm text-foreground placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none focus:border-[hsl(var(--primary))] transition-colors"
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))] hover:text-foreground">
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wide mb-1.5">Confirm Password</label>
                <input
                  type="password"
                  required
                  value={form.confirm}
                  onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                  placeholder="Repeat password"
                  className="w-full bg-[hsl(var(--background))] border border-[hsl(var(--border))] rounded-sm px-3 py-2.5 text-sm text-foreground placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none focus:border-[hsl(var(--primary))] transition-colors"
                />
              </div>
              {refCode && (
                <div>
                  <label className="block text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wide mb-1.5">Referral Code</label>
                  <input
                    type="text"
                    readOnly
                    value={form.ref}
                    className="w-full bg-[hsl(var(--primary))]/5 border border-[hsl(var(--primary))]/30 rounded-sm px-3 py-2.5 text-sm text-[hsl(var(--primary))] cursor-not-allowed"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 text-sm font-bold text-[hsl(var(--background))] bg-[hsl(var(--primary))] rounded-sm uppercase tracking-widest hover:brightness-110 transition-all disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
                style={{ boxShadow: '0 0 20px hsl(var(--primary) / 0.3)' }}
              >
                {loading && <Loader2 size={16} className="animate-spin" />}
                {loading ? 'Creating Account...' : 'Create Free Account'}
              </button>
            </form>

            <p className="text-center text-xs text-[hsl(var(--muted-foreground))] mt-4">
              Already have an account?{' '}
              <Link to="/login" className="text-[hsl(var(--primary))] hover:underline font-medium">Sign In</Link>
            </p>
            <p className="text-center text-[10px] text-[hsl(var(--muted-foreground))] mt-3">
              By registering you confirm you are 18+ and agree to our Terms & Conditions. Gamble responsibly.
            </p>
          </div>
        </motion.div>
      </main>
    </>
  );
}
