import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';


const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
<<<<<<< HEAD
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Invalid email or password');
      }

      const data = await res.json();
      const token = data.accessToken || data.token || data.data?.accessToken;

      if (token) {
        localStorage.setItem('accessToken', token);
      }
      if (data.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken);
      }

      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userEmail', email);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
=======
    localStorage.setItem('isLoggedIn', 'true');
    navigate('/');
>>>>>>> 5ecccd952b9b6641be006978361f3635a887204b
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#060610',
      fontFamily: "'DM Sans', sans-serif"
    }}>
      <div style={{
        width: '100%',
        maxWidth: '420px',
        padding: '40px',
        boxSizing: 'border-box'
      }}>
        <h2 style={{ fontSize: '32px', color: '#fff', marginBottom: '8px', fontWeight: '700', marginTop: 0 }}>
          Welcome Back
        </h2>
        <p style={{ color: '#8888a8', marginBottom: '24px', fontSize: '15px', marginTop: 0 }}>
          Sign in to continue watching
        </p>

<<<<<<< HEAD
        {error && (
          <div style={{
            marginBottom: '18px',
            padding: '12px 14px',
            borderRadius: '8px',
            backgroundColor: 'rgba(255, 45, 85, 0.14)',
            border: '1px solid rgba(255, 45, 85, 0.4)',
            color: '#ff8da1',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

=======
>>>>>>> 5ecccd952b9b6641be006978361f3635a887204b
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '13px', color: '#8888a8', marginBottom: '8px', fontWeight: '500' }}>
              Email Address
            </label>
            <input
              type="email"
<<<<<<< HEAD
              value={email}
              onChange={(e) => setEmail(e.target.value)}
=======
>>>>>>> 5ecccd952b9b6641be006978361f3635a887204b
              placeholder="you@example.com"
              required
              style={{
                width: '100%',
                padding: '14px 16px',
                backgroundColor: '#111125',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: '8px',
                color: '#fff',
                fontSize: '15px',
                boxSizing: 'border-box',
                outline: 'none'
              }}
            />
          </div>

<<<<<<< HEAD
=======
          {/* Password Input */}
>>>>>>> 5ecccd952b9b6641be006978361f3635a887204b
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '13px', color: '#8888a8', marginBottom: '8px', fontWeight: '500' }}>
              Password
            </label>
            <input
              type="password"
<<<<<<< HEAD
              value={password}
              onChange={(e) => setPassword(e.target.value)}
=======
>>>>>>> 5ecccd952b9b6641be006978361f3635a887204b
              placeholder="Enter your password"
              required
              style={{
                width: '100%',
                padding: '14px 16px',
                backgroundColor: '#111125',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: '8px',
                color: '#fff',
                fontSize: '15px',
                boxSizing: 'border-box',
                outline: 'none'
              }}
            />
          </div>

<<<<<<< HEAD
=======
          {/* Options Row */}
>>>>>>> 5ecccd952b9b6641be006978361f3635a887204b
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#8888a8', cursor: 'pointer' }}>
              <input type="checkbox" style={{ accentColor: '#ff2d55', width: '16px', height: '16px' }} />
              Remember me
            </label>
            <a href="#" style={{ fontSize: '14px', color: '#ff2d55', textDecoration: 'none' }}>
              Forgot Password?
            </a>
          </div>

<<<<<<< HEAD
          <button
            type="submit"
            disabled={loading}
=======
          {/* Submit Button */}
          <button
            type="submit"
>>>>>>> 5ecccd952b9b6641be006978361f3635a887204b
            style={{
              width: '100%',
              padding: '16px',
              backgroundColor: '#ff2d55',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.75 : 1,
              boxShadow: '0 4px 16px rgba(255, 45, 85, 0.3)'
            }}
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '32px', fontSize: '14px', color: '#8888a8' }}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ color: '#ff2d55', textDecoration: 'none', fontWeight: '500' }}>
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}