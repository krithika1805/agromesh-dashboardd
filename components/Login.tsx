import React, { useState, useEffect } from 'react';
import { Leaf, Lock, Mail, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [step, setStep] = useState<'credentials' | 'verification'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Check for saved email on mount
  useEffect(() => {
    const savedEmail = localStorage.getItem('agromesh_user_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate API verification delay
    setTimeout(() => {
      if (email && password) {
        if (password.length >= 4) {
           // Move to step 2
           setIsLoading(false);
           setStep('verification');
        } else {
           setError('Password must be at least 4 characters');
           setIsLoading(false);
        }
      } else {
        setError('Please fill in all fields');
        setIsLoading(false);
      }
    }, 1000);
  };

  const handleVerificationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      // Demo validation: Accept '123456'
      if (verificationCode === '123456') {
        // Save remember me preference only on full success
        if (rememberMe) {
          localStorage.setItem('agromesh_user_email', email);
        } else {
          localStorage.removeItem('agromesh_user_email');
        }
        onLogin();
      } else {
        setError('Invalid verification code. Try 123456');
        setIsLoading(false);
      }
    }, 1000);
  };

  const handleBack = () => {
    setStep('credentials');
    setError('');
    setVerificationCode('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-green-600 p-8 text-center transition-all duration-300">
          <div className="mx-auto bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center backdrop-blur-sm mb-4 shadow-inner">
            {step === 'credentials' ? (
              <Leaf className="text-white h-8 w-8" />
            ) : (
              <ShieldCheck className="text-white h-8 w-8" />
            )}
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">AgroMesh</h2>
          <p className="text-green-100 font-medium">
            {step === 'credentials' ? 'Smart Agriculture Monitoring' : 'Two-Step Verification'}
          </p>
        </div>
        
        <div className="p-8">
          {step === 'credentials' ? (
            /* STEP 1: CREDENTIALS */
            <form onSubmit={handleCredentialsSubmit} className="space-y-6 animate-fade-in">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition-colors"
                    placeholder="farmer@agromesh.com"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition-colors"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded cursor-pointer"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700 cursor-pointer select-none">
                    Remember me
                  </label>
                </div>
                <div className="text-sm">
                  <a href="#" className="font-medium text-green-600 hover:text-green-500">
                    Forgot password?
                  </a>
                </div>
              </div>

              {error && (
                <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-lg border border-red-100 animate-pulse">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
              >
                {isLoading ? (
                  'Verifying...'
                ) : (
                  <>
                    Sign In <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* STEP 2: VERIFICATION CODE */
            <form onSubmit={handleVerificationSubmit} className="space-y-6 animate-fade-in">
               <div className="text-center">
                  <p className="text-sm text-gray-600 mb-4">
                    We've sent a 6-digit verification code to <strong>{email}</strong>
                  </p>
                  <div className="inline-block bg-blue-50 text-blue-800 text-xs px-2 py-1 rounded mb-4 border border-blue-100">
                    Demo Code: 123456
                  </div>
               </div>

               <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 text-center">Verification Code</label>
                <div className="relative">
                  <input
                    type="text"
                    maxLength={6}
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, ''))}
                    className="block w-full text-center tracking-[0.5em] text-2xl font-bold py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition-colors"
                    placeholder="000000"
                    autoFocus
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-lg border border-red-100 animate-pulse">
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-3">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                >
                  {isLoading ? 'Verifying...' : 'Verify & Login'}
                </button>
                
                <button
                  type="button"
                  onClick={handleBack}
                  className="w-full flex items-center justify-center gap-2 text-gray-600 hover:text-gray-900 font-medium py-2 px-4 transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" /> Back to Login
                </button>
              </div>

              <div className="text-center mt-4">
                 <button type="button" className="text-sm text-green-600 font-medium hover:underline">
                    Resend Code
                 </button>
              </div>
            </form>
          )}
          
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              By signing in, you agree to our <a href="#" className="text-green-600 font-medium hover:underline">Terms of Service</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;