'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { AlertCircle, Mail, Loader2, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setIsLoading(true);

    try {
      if (!email) {
        throw new Error('Please enter your email address');
      }

      if (!email.includes('@')) {
        throw new Error('Please enter a valid email address');
      }

      // Send password reset email via Supabase
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (resetError) {
        throw new Error(resetError.message || 'Failed to send reset email');
      }

      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send reset email');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1f2e] via-[#223148]/50 to-[#1a1f2e] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-b from-[#2B5288]/30 to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDuration: '4s' }}></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-t from-[#2F486D]/20 to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDuration: '5s', animationDelay: '0.5s' }}></div>
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-[#2B5288]/20 to-transparent"></div>
      </div>

      <div className="relative w-full max-w-md z-10">
        {/* Header section */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="flex items-center justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-[#2B5288] to-[#2F486D] rounded-xl blur-lg opacity-40"></div>
              <div className="relative w-14 h-14 bg-gradient-to-br from-[#2B5288] to-[#2F486D] rounded-xl flex items-center justify-center shadow-2xl border border-[#F3EAE0]/10">
                <span className="text-2xl font-black text-[#F3EAE0]">OL</span>
              </div>
            </div>
          </div>

          <h1 className="text-5xl font-black text-white mb-3 tracking-tight">
            OLynk AI
          </h1>
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="h-px w-8 bg-gradient-to-r from-transparent to-[#F3EAE0]/60"></div>
            <p className="text-[#F3EAE0]/90 font-medium text-sm tracking-widest uppercase">
              Reset Password
            </p>
            <div className="h-px w-8 bg-gradient-to-l from-transparent to-[#F3EAE0]/60"></div>
          </div>
          <p className="text-[#F3EAE0]/80 font-light text-sm">
            We'll send you a password reset link
          </p>
        </div>

        {/* Premium card */}
        <Card className="relative backdrop-blur-2xl bg-[#F3EAE0]/98 border border-[#D2C7B8]/40 shadow-2xl rounded-2xl overflow-hidden group hover:shadow-3xl transition-all duration-500">
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

          <div className="relative p-10">
            {success ? (
              <>
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-[#223148] mb-2">
                    Check Your Email
                  </h2>
                  <p className="text-[#2B5288]/80 text-sm font-light mb-4">
                    We've sent a password reset link to <strong>{email}</strong>
                  </p>
                  <p className="text-[#2B5288]/70 text-xs">
                    Click the link in the email to reset your password. The link will expire in 1 hour.
                  </p>
                </div>

                <Button
                  onClick={() => router.push('/login')}
                  className="w-full bg-gradient-to-r from-[#2B5288] to-[#2F486D] hover:from-[#223148] hover:to-[#2B5288] text-[#F3EAE0] font-bold py-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-2xl"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Login
                </Button>
              </>
            ) : (
              <>
                <h2 className="text-3xl font-bold text-[#223148] mb-2">
                  Forgot Password?
                </h2>
                <p className="text-[#2B5288]/80 text-sm font-light mb-6">
                  Enter your email address and we'll send you a link to reset your password
                </p>

                {/* Error message */}
                {error && (
                  <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 animate-shake shadow-sm">
                    <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-red-700 font-medium">{error}</p>
                  </div>
                )}

                {/* Reset form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-[#2B5288] font-bold text-sm">
                      Email Address
                    </Label>
                    <div className="relative group">
                      <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-all duration-300 ${focusedField === 'email' ? 'text-[#2B5288] scale-110' : 'text-[#D2C7B8]'}`}>
                        <Mail size={18} />
                      </div>
                      <Input
                        id="email"
                        type="email"
                        placeholder="name@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onFocus={() => setFocusedField('email')}
                        onBlur={() => setFocusedField(null)}
                        className="bg-white border border-[#D2C7B8]/60 text-[#223148] placeholder-[#D2C7B8]/70 pl-12 pr-4 py-3 rounded-xl font-medium focus:border-[#2B5288] focus:ring-2 focus:ring-[#2B5288]/20 focus:bg-white transition-all duration-300 shadow-sm"
                        disabled={isLoading}
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-[#2B5288] to-[#2F486D] hover:from-[#223148] hover:to-[#2B5288] text-[#F3EAE0] font-bold py-3 rounded-xl transition-all duration-300 mt-8 shadow-lg hover:shadow-2xl hover:shadow-[#2B5288]/40 group relative overflow-hidden transform hover:scale-105 active:scale-95"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="relative flex items-center justify-center gap-2">
                      {isLoading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Reset Link</span>
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                        </>
                      )}
                    </div>
                  </Button>
                </form>

                {/* Back to login link */}
                <div className="text-center mt-6">
                  <Link
                    href="/login"
                    className="text-sm text-[#2B5288]/70 hover:text-[#2B5288] font-medium transition-colors duration-300 inline-flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    Back to Login
                  </Link>
                </div>
              </>
            )}
          </div>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8 text-[#D2C7B8]/60 text-xs font-light tracking-wide">
          <p>© 2025 OLynk AI. Enterprise Intelligence Platform.</p>
        </div>
      </div>

      {/* CSS animations */}
      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }

        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }

        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
      `}</style>
    </div>
  );
}

