
import React, { useState } from 'react';
import { UserRole, User } from '../types';
import { db } from '../services/db';
import { ArrowRight, Shield, BookOpen, GraduationCap, AlertCircle, ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { Button, InputField } from '../components/Common';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // View State: 'login' | 'forgot'
  const [view, setView] = useState<'login' | 'forgot'>('login');
  const [resetStatus, setResetStatus] = useState<'idle' | 'success'>('idle');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    // Simulating network request
    setTimeout(() => {
      const user = db.users.find(email);
      
      // Verification logic
      if (user && (user.password === password || (!user.password && password === 'password123'))) {
          onLogin(user);
      } else {
          setError('Invalid email or password. Please try again.');
      }
      
      setIsLoading(false);
    }, 1000);
  };

  const handleForgotPassword = (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      setIsLoading(true);

      setTimeout(() => {
          // Simulate API call
          const user = db.users.find(email);
          // In a real app, we wouldn't necessarily tell the UI if the user exists for security scanning prevention,
          // but for this demo, we just show success to indicate the "email was sent".
          console.log(`[DEMO] Password reset requested for: ${email}. User exists: ${!!user}`);
          
          setResetStatus('success');
          setIsLoading(false);
      }, 1500);
  };

  const demoLogin = (role: UserRole) => {
    const users = db.users.getAll();
    const user = users.find(u => u.role === role);
    if (user) {
        setEmail(user.email || '');
        setPassword(user.password || 'password123');
        setError('');
        setView('login'); // Ensure we are on login view
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl flex flex-col md:flex-row max-w-4xl w-full overflow-hidden min-h-[600px]">
        
        {/* Left Side - Visuals */}
        <div className="md:w-1/2 bg-blue-600 p-12 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          <div className="relative z-10">
             <div className="flex items-center gap-3 text-2xl font-bold mb-2">
                <div className="w-10 h-10 bg-white text-blue-600 rounded-lg flex items-center justify-center">L</div>
                Lumina LMS
             </div>
             <p className="text-blue-100">Empowering Education, Anywhere.</p>
          </div>

          <div className="relative z-10 space-y-6">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center shrink-0">
                    <GraduationCap size={24} />
                </div>
                <div>
                    <h3 className="font-bold text-lg">Interactive Learning</h3>
                    <p className="text-blue-100 text-sm">Engage with live classes and interactive content.</p>
                </div>
             </div>
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center shrink-0">
                    <Shield size={24} />
                </div>
                <div>
                    <h3 className="font-bold text-lg">Secure Platform</h3>
                    <p className="text-blue-100 text-sm">Enterprise-grade security for your data and content.</p>
                </div>
             </div>
          </div>
          
          <p className="text-xs text-blue-200 relative z-10">© 2023 Lumina Education Inc.</p>
        </div>

        {/* Right Side - Login / Forgot Password Form */}
        <div className="md:w-1/2 p-12 flex flex-col justify-center relative">
          
          {/* VIEW: LOGIN */}
          {view === 'login' && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome Back</h2>
                    <p className="text-slate-500">Please sign in to continue to your dashboard.</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    {error && (
                        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center gap-2">
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}
                    <InputField 
                        label="Email Address" 
                        type="email" 
                        placeholder="you@example.com" 
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />
                    <div>
                        <InputField 
                            label="Password" 
                            type="password" 
                            placeholder="••••••••" 
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                        />
                        <div className="flex justify-end mt-1">
                            <button 
                                type="button"
                                onClick={() => { setView('forgot'); setResetStatus('idle'); setError(''); }} 
                                className="text-xs text-blue-600 hover:underline focus:outline-none"
                            >
                                Forgot password?
                            </button>
                        </div>
                    </div>

                    <Button type="submit" className="w-full py-3" isLoading={isLoading}>
                        Sign In <ArrowRight size={18} />
                    </Button>
                </form>
                
                {/* Demo Shortcuts */}
                <div className="mt-8 pt-8 border-t border-slate-100">
                    <p className="text-xs text-center text-slate-400 uppercase tracking-wider mb-4">Try Demo Accounts</p>
                    <div className="flex gap-2 justify-center">
                        <button onClick={() => demoLogin('admin')} className="px-3 py-1 bg-slate-100 text-slate-600 text-xs rounded hover:bg-slate-200">Admin</button>
                        <button onClick={() => demoLogin('teacher')} className="px-3 py-1 bg-slate-100 text-slate-600 text-xs rounded hover:bg-slate-200">Teacher</button>
                        <button onClick={() => demoLogin('student')} className="px-3 py-1 bg-slate-100 text-slate-600 text-xs rounded hover:bg-slate-200">Student</button>
                    </div>
                </div>
            </div>
          )}

          {/* VIEW: FORGOT PASSWORD */}
          {view === 'forgot' && (
             <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                <button 
                    onClick={() => setView('login')} 
                    className="flex items-center gap-1 text-slate-500 hover:text-slate-800 text-sm mb-6 transition-colors"
                >
                    <ArrowLeft size={16} /> Back to Sign In
                </button>

                {resetStatus === 'idle' ? (
                    <>
                        <div className="mb-8">
                            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-4">
                                <Shield size={24} />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-900 mb-2">Forgot Password?</h2>
                            <p className="text-slate-500">No worries, we'll send you reset instructions.</p>
                        </div>

                        <form onSubmit={handleForgotPassword} className="space-y-6">
                             <InputField 
                                label="Email Address" 
                                type="email" 
                                placeholder="Enter your email" 
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                                autoFocus
                            />
                            <Button type="submit" className="w-full py-3" isLoading={isLoading}>
                                Send Reset Link
                            </Button>
                        </form>
                    </>
                ) : (
                    <div className="text-center py-8">
                        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-in zoom-in duration-300">
                            <CheckCircle2 size={32} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">Check your email</h2>
                        <p className="text-slate-500 mb-8">
                            We have sent a password reset link to <span className="font-semibold text-slate-800">{email}</span>.
                        </p>
                        <Button variant="secondary" className="w-full" onClick={() => setView('login')}>
                            Back to Sign In
                        </Button>
                        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-500">
                            <Mail size={16} />
                            <span>Didn't receive the email? <button onClick={() => setResetStatus('idle')} className="text-blue-600 hover:underline">Click to resend</button></span>
                        </div>
                    </div>
                )}
             </div>
          )}

        </div>

      </div>
    </div>
  );
};
