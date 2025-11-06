'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/lib/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle, Eye, EyeOff, Loader2, Mail, Lock, User, ArrowRight, ArrowLeft, CheckCircle2, Clock, Building2, Phone, Briefcase, Globe, Factory, Share2 } from 'lucide-react';
import Link from 'next/link';

export default function SignupPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [role, setRole] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [industry, setIndustry] = useState('');
  const [challenge, setChallenge] = useState('');
  const [referralSource, setReferralSource] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false);
  const [comingSoonMessage, setComingSoonMessage] = useState('');
  const [focusedField, setFocusedField] = useState<'email' | 'password' | 'confirmPassword' | 'firstName' | 'lastName' | 'companyName' | 'phoneNumber' | 'role' | 'websiteUrl' | 'industry' | 'challenge' | null>(null);

  // Capture referral source from URL parameters on mount
  useEffect(() => {
    const ref = searchParams.get('ref') || searchParams.get('source') || searchParams.get('utm_source');
    if (ref) {
      setReferralSource(ref);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Validation - Required fields
      if (!email || !password || !confirmPassword || !firstName || !lastName || !companyName || !role || !industry) {
        throw new Error('Please fill in all required fields');
      }

      if (!email.includes('@')) {
        throw new Error('Please enter a valid email address');
      }

      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      if (password !== confirmPassword) {
        throw new Error('Passwords do not match');
      }

      // Validate phone number format if provided
      if (phoneNumber && !/^[\d\s\-+()]+$/.test(phoneNumber)) {
        throw new Error('Please enter a valid phone number');
      }

      // Validate URL format if provided
      if (websiteUrl && websiteUrl.trim() && !websiteUrl.match(/^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/)) {
        throw new Error('Please enter a valid URL');
      }

      // Use real Supabase authentication (includes waitlist check)
      await register(
        email, 
        password, 
        firstName, 
        lastName, 
        companyName, 
        phoneNumber, 
        role, 
        websiteUrl, 
        industry, 
        challenge, 
        referralSource
      );

      router.push('/chat?new=true');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Registration failed';
      
      // Check if it's a "coming soon" / waitlist message
      if (errorMessage.toLowerCase().includes('closed beta') || 
          errorMessage.toLowerCase().includes('waitlist') ||
          errorMessage.toLowerCase().includes("we'll notify")) {
        setShowComingSoon(true);
        setComingSoonMessage(errorMessage);
      } else {
        setError(errorMessage);
      }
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
              Create Account
            </p>
            <div className="h-px w-8 bg-gradient-to-l from-transparent to-[#F3EAE0]/60"></div>
          </div>
          <p className="text-[#F3EAE0]/80 font-light text-sm">
            Join your intelligent business assistant
          </p>
        </div>

        {/* Premium card */}
        <Card className="relative backdrop-blur-2xl bg-[#F3EAE0]/98 border border-[#D2C7B8]/40 shadow-2xl rounded-2xl overflow-hidden group hover:shadow-3xl transition-all duration-500">
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

          <div className="relative p-10">
            <h2 className="text-3xl font-bold text-[#223148] mb-2">
              Get Started
            </h2>
            <p className="text-[#2B5288]/80 text-sm font-light mb-6">
              Create your account to get started
            </p>

            {/* Coming Soon / Waitlist message */}
            {showComingSoon && (
              <div className="mb-6 p-6 bg-gradient-to-br from-[#2B5288]/10 to-[#2F486D]/10 border-2 border-[#2B5288]/30 rounded-xl flex flex-col gap-4 animate-fade-in shadow-lg">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#2B5288] to-[#2F486D] rounded-full flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6 text-[#F3EAE0]" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-[#223148] mb-2">You're on the list! 🎉</h3>
                    <p className="text-sm text-[#2B5288] font-medium leading-relaxed mb-3">
                      We're rolling out early access in phases — keep an eye on your inbox for your invitation.
                    </p>
                    <div className="bg-white/60 rounded-lg p-3 border border-[#2B5288]/20">
                      <p className="text-xs text-[#223148]/80 font-medium mb-2">
                        <strong className="text-[#2B5288]">What happens next:</strong>
                      </p>
                      <ul className="text-xs text-[#223148]/70 space-y-1 ml-4 list-disc">
                        <li>You'll receive access details via email</li>
                        <li>Priority given to complete profiles</li>
                        <li>Early invites roll out weekly</li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="pt-3 border-t border-[#2B5288]/20">
                  <div className="flex items-start gap-3 mb-3">
                    <Share2 className="w-4 h-4 text-[#2B5288] mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-[#223148] font-semibold mb-1">Want to move up the queue?</p>
                      <p className="text-xs text-[#2B5288]/80">Share OLynk with your peers and help us grow the community.</p>
                  </div>
                </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      onClick={() => {
                        const shareText = "I just joined the OLynk AI waitlist! An intelligent business assistant for data-driven decision making. Check it out:";
                        const shareUrl = `${window.location.origin}/signup?ref=${firstName.toLowerCase()}`;
                        if (navigator.share) {
                          navigator.share({ title: 'OLynk AI', text: shareText, url: shareUrl });
                        } else {
                          navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
                          alert('Link copied to clipboard!');
                        }
                      }}
                      className="flex-1 bg-white hover:bg-[#F3EAE0] text-[#2B5288] border border-[#2B5288]/30 font-semibold py-2 rounded-lg transition-all duration-200 text-sm"
                    >
                      <Share2 className="w-3 h-3 mr-1.5 inline" />
                      Share
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Error message */}
            {error && !showComingSoon && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 animate-shake shadow-sm">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            )}

            {/* Signup form - hide if coming soon message shown */}
            {!showComingSoon && (
              <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name fields */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-[#2B5288] font-bold text-sm">
                    First Name
                  </Label>
                  <div className="relative group">
                    <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-all duration-300 ${focusedField === 'firstName' ? 'text-[#2B5288] scale-110' : 'text-[#D2C7B8]'}`}>
                      <User size={18} />
                    </div>
                    <Input
                      id="firstName"
                      type="text"
                      placeholder="John"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      onFocus={() => setFocusedField('firstName')}
                      onBlur={() => setFocusedField(null)}
                      className="bg-white border border-[#D2C7B8]/60 text-[#223148] placeholder-[#D2C7B8]/70 pl-12 pr-4 py-3 rounded-xl font-medium focus:border-[#2B5288] focus:ring-2 focus:ring-[#2B5288]/20 focus:bg-white transition-all duration-300 shadow-sm"
                      disabled={isLoading}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-[#2B5288] font-bold text-sm">
                    Last Name
                  </Label>
                  <div className="relative group">
                    <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-all duration-300 ${focusedField === 'lastName' ? 'text-[#2B5288] scale-110' : 'text-[#D2C7B8]'}`}>
                      <User size={18} />
                    </div>
                    <Input
                      id="lastName"
                      type="text"
                      placeholder="Doe"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      onFocus={() => setFocusedField('lastName')}
                      onBlur={() => setFocusedField(null)}
                      className="bg-white border border-[#D2C7B8]/60 text-[#223148] placeholder-[#D2C7B8]/70 pl-12 pr-4 py-3 rounded-xl font-medium focus:border-[#2B5288] focus:ring-2 focus:ring-[#2B5288]/20 focus:bg-white transition-all duration-300 shadow-sm"
                      disabled={isLoading}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Email field */}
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

              {/* Company Name field */}
              <div className="space-y-2">
                <Label htmlFor="companyName" className="text-[#2B5288] font-bold text-sm">
                  Company Name
                </Label>
                <div className="relative group">
                  <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-all duration-300 ${focusedField === 'companyName' ? 'text-[#2B5288] scale-110' : 'text-[#D2C7B8]'}`}>
                    <Building2 size={18} />
                  </div>
                  <Input
                    id="companyName"
                    type="text"
                    placeholder="Acme Corporation"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    onFocus={() => setFocusedField('companyName')}
                    onBlur={() => setFocusedField(null)}
                    className="bg-white border border-[#D2C7B8]/60 text-[#223148] placeholder-[#D2C7B8]/70 pl-12 pr-4 py-3 rounded-xl font-medium focus:border-[#2B5288] focus:ring-2 focus:ring-[#2B5288]/20 focus:bg-white transition-all duration-300 shadow-sm"
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              {/* Phone Number field */}
              <div className="space-y-2">
                <Label htmlFor="phoneNumber" className="text-[#2B5288] font-bold text-sm">
                  Phone Number <span className="text-[#D2C7B8] font-normal text-xs">(Optional)</span>
                </Label>
                <div className="relative group">
                  <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-all duration-300 ${focusedField === 'phoneNumber' ? 'text-[#2B5288] scale-110' : 'text-[#D2C7B8]'}`}>
                    <Phone size={18} />
                  </div>
                  <Input
                    id="phoneNumber"
                    type="tel"
                    placeholder="+1 (555) 123-4567"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    onFocus={() => setFocusedField('phoneNumber')}
                    onBlur={() => setFocusedField(null)}
                    className="bg-white border border-[#D2C7B8]/60 text-[#223148] placeholder-[#D2C7B8]/70 pl-12 pr-4 py-3 rounded-xl font-medium focus:border-[#2B5288] focus:ring-2 focus:ring-[#2B5288]/20 focus:bg-white transition-all duration-300 shadow-sm"
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Role/Title field */}
              <div className="space-y-2">
                <Label htmlFor="role" className="text-[#2B5288] font-bold text-sm">
                  Role / Title
                </Label>
                <div className="relative group">
                  <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-all duration-300 ${focusedField === 'role' ? 'text-[#2B5288] scale-110' : 'text-[#D2C7B8]'}`}>
                    <Briefcase size={18} />
                  </div>
                  <Input
                    id="role"
                    type="text"
                    placeholder="e.g., Marketing Manager, CEO, Director"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    onFocus={() => setFocusedField('role')}
                    onBlur={() => setFocusedField(null)}
                    className="bg-white border border-[#D2C7B8]/60 text-[#223148] placeholder-[#D2C7B8]/70 pl-12 pr-4 py-3 rounded-xl font-medium focus:border-[#2B5288] focus:ring-2 focus:ring-[#2B5288]/20 focus:bg-white transition-all duration-300 shadow-sm"
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              {/* Website/LinkedIn URL field */}
              <div className="space-y-2">
                <Label htmlFor="websiteUrl" className="text-[#2B5288] font-bold text-sm">
                  Website / LinkedIn URL <span className="text-[#D2C7B8] font-normal text-xs">(Optional)</span>
                </Label>
                <div className="relative group">
                  <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-all duration-300 ${focusedField === 'websiteUrl' ? 'text-[#2B5288] scale-110' : 'text-[#D2C7B8]'}`}>
                    <Globe size={18} />
                  </div>
                  <Input
                    id="websiteUrl"
                    type="url"
                    placeholder="https://yourcompany.com or linkedin.com/in/yourname"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    onFocus={() => setFocusedField('websiteUrl')}
                    onBlur={() => setFocusedField(null)}
                    className="bg-white border border-[#D2C7B8]/60 text-[#223148] placeholder-[#D2C7B8]/70 pl-12 pr-4 py-3 rounded-xl font-medium focus:border-[#2B5288] focus:ring-2 focus:ring-[#2B5288]/20 focus:bg-white transition-all duration-300 shadow-sm"
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Industry field */}
              <div className="space-y-2">
                <Label htmlFor="industry" className="text-[#2B5288] font-bold text-sm">
                  Industry
                </Label>
                <div className="relative group">
                  <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-all duration-300 ${focusedField === 'industry' ? 'text-[#2B5288] scale-110' : 'text-[#D2C7B8]'}`}>
                    <Factory size={18} />
                  </div>
                  <Input
                    id="industry"
                    type="text"
                    placeholder="e.g., E-commerce, SaaS, Healthcare"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    onFocus={() => setFocusedField('industry')}
                    onBlur={() => setFocusedField(null)}
                    className="bg-white border border-[#D2C7B8]/60 text-[#223148] placeholder-[#D2C7B8]/70 pl-12 pr-4 py-3 rounded-xl font-medium focus:border-[#2B5288] focus:ring-2 focus:ring-[#2B5288]/20 focus:bg-white transition-all duration-300 shadow-sm"
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              {/* Challenge field */}
              <div className="space-y-2">
                <Label htmlFor="challenge" className="text-[#2B5288] font-bold text-sm">
                  Biggest Operational Challenge <span className="text-[#D2C7B8] font-normal text-xs">(Optional)</span>
                </Label>
                <Textarea
                  id="challenge"
                  placeholder="Tell us about the main challenge you're facing in your business operations..."
                  value={challenge}
                  onChange={(e) => setChallenge(e.target.value)}
                  onFocus={() => setFocusedField('challenge')}
                  onBlur={() => setFocusedField(null)}
                  rows={3}
                  className="bg-white border border-[#D2C7B8]/60 text-[#223148] placeholder-[#D2C7B8]/70 px-4 py-3 rounded-xl font-medium focus:border-[#2B5288] focus:ring-2 focus:ring-[#2B5288]/20 focus:bg-white transition-all duration-300 shadow-sm resize-none"
                  disabled={isLoading}
                />
              </div>

              {/* Password field */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-[#2B5288] font-bold text-sm">
                  Password
                </Label>
                <div className="relative group">
                  <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-all duration-300 ${focusedField === 'password' ? 'text-[#2B5288] scale-110' : 'text-[#D2C7B8]'}`}>
                    <Lock size={18} />
                  </div>
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    className="bg-white border border-[#D2C7B8]/60 text-[#223148] placeholder-[#D2C7B8]/70 pl-12 pr-12 py-3 rounded-xl font-medium focus:border-[#2B5288] focus:ring-2 focus:ring-[#2B5288]/20 focus:bg-white transition-all duration-300 shadow-sm"
                    disabled={isLoading}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#D2C7B8] hover:text-[#2B5288] transition-colors duration-300"
                    disabled={isLoading}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password field */}
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-[#2B5288] font-bold text-sm">
                  Confirm Password
                </Label>
                <div className="relative group">
                  <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-all duration-300 ${focusedField === 'confirmPassword' ? 'text-[#2B5288] scale-110' : 'text-[#D2C7B8]'}`}>
                    <Lock size={18} />
                  </div>
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onFocus={() => setFocusedField('confirmPassword')}
                    onBlur={() => setFocusedField(null)}
                    className="bg-white border border-[#D2C7B8]/60 text-[#223148] placeholder-[#D2C7B8]/70 pl-12 pr-12 py-3 rounded-xl font-medium focus:border-[#2B5288] focus:ring-2 focus:ring-[#2B5288]/20 focus:bg-white transition-all duration-300 shadow-sm"
                    disabled={isLoading}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#D2C7B8] hover:text-[#2B5288] transition-colors duration-300"
                    disabled={isLoading}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Submit button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-[#2B5288] to-[#2F486D] hover:from-[#223148] hover:to-[#2B5288] text-[#F3EAE0] font-bold py-3 rounded-xl transition-all duration-300 mt-6 shadow-lg hover:shadow-2xl hover:shadow-[#2B5288]/40 group relative overflow-hidden transform hover:scale-105 active:scale-95"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative flex items-center justify-center gap-2">
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Creating account...</span>
                    </>
                  ) : (
                    <>
                      <span>Create Account</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                    </>
                  )}
                </div>
              </Button>
            </form>
            )}

            {/* Show back to login button if coming soon */}
            {showComingSoon && (
              <div className="mt-6">
                <Button
                  onClick={() => router.push('/login')}
                  className="w-full bg-gradient-to-r from-[#2B5288] to-[#2F486D] hover:from-[#223148] hover:to-[#2B5288] text-[#F3EAE0] font-bold py-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-2xl"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Login
                </Button>
              </div>
            )}

            {/* Sign in link - only show if not coming soon */}
            {!showComingSoon && (
              <div className="text-center mt-6">
                <p className="text-[#2B5288]/70 text-sm font-medium">
                  Already have an account?{' '}
                  <Link href="/login" className="text-[#223148] hover:text-[#2B5288] font-bold transition-colors duration-300 hover:underline inline-flex items-center gap-1">
                    <ArrowLeft className="w-3 h-3" />
                    Sign In
                  </Link>
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8 text-[#D2C7B8]/60 text-xs font-light tracking-wide">
          <p>© 2025 OLynk AI. Enterprise Intelligence Platform.</p>
          <p className="mt-2">Secure • Encrypted • Enterprise-Grade</p>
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

