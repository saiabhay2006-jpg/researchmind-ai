import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const getPasswordStrength = () => {
    if (!password) return { width: '0%', color: 'bg-surface-600', label: '' };
    if (password.length < 6) return { width: '25%', color: 'bg-red-400', label: 'Weak' };
    if (password.length < 8) return { width: '50%', color: 'bg-amber-400', label: 'Fair' };
    const hasUpper = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*]/.test(password);
    const score = [hasUpper, hasNumber, hasSpecial].filter(Boolean).length;
    if (score >= 2 && password.length >= 10) return { width: '100%', color: 'bg-emerald-400', label: 'Strong' };
    if (score >= 1) return { width: '75%', color: 'bg-accent-400', label: 'Good' };
    return { width: '50%', color: 'bg-amber-400', label: 'Fair' };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    const result = await register(email, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  const strength = getPasswordStrength();

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative floating orbs */}
      <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-violet-500/[0.04] rounded-full blur-[100px] animate-float"></div>
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-accent-500/[0.04] rounded-full blur-[120px] animate-float-delayed"></div>
      <div className="absolute bottom-10 right-1/3 w-48 h-48 bg-violet-400/[0.03] rounded-full blur-[80px] animate-float"></div>

      <div className="w-full max-w-[400px] relative z-10 flex flex-col items-center">
        {/* Logo */}
        <div className="text-center mb-8 animate-fade-in flex flex-col items-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 mb-5 shadow-lg shadow-black/20 select-none">
            <span className="text-3xl">🧠</span>
          </div>
          <h1 className="text-3xl font-bold gradient-text tracking-tight select-none">Create Account</h1>
          <p className="text-zinc-450 text-sm mt-2.5 font-light select-none">Start your AI-powered research journey</p>
        </div>

        {/* Form Card */}
        <form onSubmit={handleSubmit} className="form animate-slide-up relative noise-overlay">
          {error && (
            <div style={{
              padding: '10px',
              borderRadius: '8px',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              color: '#f87171',
              fontSize: '12px',
              textAlign: 'center',
              marginBottom: '12px'
            }}>
              {error}
            </div>
          )}

          <div className="input-container">
            <input
              type="email"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div className="input-container">
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <div className="input-container">
            <input
              type="password"
              placeholder="Confirm password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <button type="submit" disabled={loading || password !== confirmPassword} className="submit mt-4">
            {loading ? 'Creating account...' : 'Create Account'}
          </button>

          <p className="signup-link">
            Already have an account?{' '}
            <Link to="/login">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
