import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './Auth.css';

export default function Login() {
  const navigate = useNavigate();
  const { loginUser } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login(form);
      loginUser(res.data.token, res.data.user);
      toast.success(`Welcome back, ${res.data.user.name}!`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email) => setForm({ email, password: 'password123' });

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <img src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80" alt="" />
        <div className="auth-bg-overlay" />
      </div>
      <div className="auth-card-wrap">
        <div className="auth-card">
          <Link to="/" className="auth-logo">
            <span style={{ color: 'var(--gold)', fontSize: 20 }}>⬡</span>
            <span className="logo-lux">Dream</span><span className="logo-estate">Home</span>
          </Link>
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-sub">Sign in to access your account and saved properties.</p>

          {/* Demo accounts */}
          <div className="demo-accounts">
            <p className="demo-label">Quick Demo Login:</p>
            <div className="demo-btns">
              <button className="demo-btn" onClick={() => fillDemo('user@luxestate.com')}>👤 User</button>
              <button className="demo-btn" onClick={() => fillDemo('priya@luxestate.com')}>🏠 Agent</button>
              <button className="demo-btn" onClick={() => fillDemo('admin@luxestate.com')}>⚙ Admin</button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" placeholder="you@example.com"
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="pass-wrap">
                <input type={showPass ? 'text' : 'password'} className="form-input"
                  placeholder="Enter your password"
                  value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
                <button type="button" className="pass-toggle" onClick={() => setShowPass(!showPass)}>
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-gold" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In →'}
            </button>
          </form>
          <p className="auth-switch">Don't have an account? <Link to="/register">Create one</Link></p>
        </div>
      </div>
    </div>
  );
}
