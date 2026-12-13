import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export default function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          fullName: name.trim(),
          email: email.trim(),
          password,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Registration failed');
      }

      navigate('/login', {
        replace: true,
        state: { registeredEmail: email.trim() },
      });
    } catch (err) {
      setError(err.message || 'Could not create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: '#060610',
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          padding: '40px',
          boxSizing: 'border-box',
        }}
      >
        <h2
          style={{
            fontSize: '32px',
            color: '#fff',
            marginBottom: '8px',
            fontWeight: '700',
            marginTop: 0,
          }}
        >
          Create Account
        </h2>
        <p
          style={{
            color: '#8888a8',
            marginBottom: '24px',
            fontSize: '15px',
            marginTop: 0,
          }}
        >
          Sign up to start watching on StreamVault
        </p>

        {error && (
          <div
            style={{
              marginBottom: '18px',
              padding: '12px 14px',
              borderRadius: '8px',
              backgroundColor: 'rgba(255, 45, 85, 0.14)',
              border: '1px solid rgba(255, 45, 85, 0.4)',
              color: '#ff8da1',
              fontSize: '14px',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSignup}>
          <div style={{ marginBottom: '18px' }}>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                color: '#8888a8',
                marginBottom: '8px',
                fontWeight: '500',
              }}
            >
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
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
                outline: 'none',
              }}
            />
          </div>

          <div style={{ marginBottom: '18px' }}>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                color: '#8888a8',
                marginBottom: '8px',
                fontWeight: '500',
              }}
            >
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
                outline: 'none',
              }}
            />
          </div>

          <div style={{ marginBottom: '18px' }}>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                color: '#8888a8',
                marginBottom: '8px',
                fontWeight: '500',
              }}
            >
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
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
                outline: 'none',
              }}
            />
          </div>

          <div style={{ marginBottom: '28px' }}>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                color: '#8888a8',
                marginBottom: '8px',
                fontWeight: '500',
              }}
            >
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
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
                outline: 'none',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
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
              boxShadow: '0 4px 16px rgba(255, 45, 85, 0.3)',
            }}
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p
          style={{
            textAlign: 'center',
            marginTop: '28px',
            fontSize: '14px',
            color: '#8888a8',
          }}
        >
          Already have an account?{' '}
          <Link
            to="/login"
            style={{ color: '#ff2d55', textDecoration: 'none', fontWeight: '500' }}
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}