
import { useState } from 'react'
import './Login.css'
import { supabase } from './supabase'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('error')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    setLoading(false)

    if (error) {
      setMessage(error.message)
      setMessageType('error')
    } else {
      window.location.href = '/'
    }
  }

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setMessage('Please enter your registered email address first.')
      setMessageType('error')
      return
    }

    setMessage('')
    setLoading(true)

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: `${window.location.origin}/reset-password`
      }
    )

    setLoading(false)

    if (error) {
      setMessage(error.message)
      setMessageType('error')
    } else {
      setMessage(
        'If an account exists for this email, a password reset link will be sent.'
      )
      setMessageType('success')
    }
  }

  return (
    <div className="auth-page login-page">
      <div className="auth-visual" aria-hidden="true">
        <div className="auth-glow" />
        <a href="/" className="brand brand-light auth-brand">
          <span className="brand-mark">◈</span>
          Find<span>It</span>
        </a>

        <div className="auth-visual-content">
          <h2>Welcome back to FindIt.</h2>
          <p>
            Sign in to report items, browse campus reports and
            recover what belongs to you.
          </p>

          <div className="auth-points">
            <div className="auth-point">
              <span className="point-dot" />
              Report lost &amp; found items in seconds
            </div>
            <div className="auth-point">
              <span className="point-dot" />
              Smart match suggestions with reasons
            </div>
            <div className="auth-point">
              <span className="point-dot" />
              Admin-verified, secure claim process
            </div>
          </div>
        </div>
      </div>

      <div className="auth-panel">
        <div className="login-card auth-card">
          <h1>Welcome Back!</h1>
          <p>Sign in to your FindIt account</p>

          <form onSubmit={handleLogin}>
            <div className="field">
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="login-password">Password</label>

              <div className="password-input-wrapper">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M3 3l18 18" />
                      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                      <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1.1-1.2 2.3-2.3 3.3" />
                      <path d="M6.2 6.2C3.9 7.7 2.7 10 2.5 12c1 2.5 4.5 7 9.5 7 1 0 2-.2 2.9-.5" />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="forgot-password">
              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={loading}
              >
                Forgot Password?
              </button>
            </div>

            {message && (
              <div
                className={`alert ${
                  messageType === 'success'
                    ? 'alert-success'
                    : 'alert-error'
                }`}
                role="status"
              >
                {message}
              </div>
            )}

            <button
              className="btn btn-primary auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Please wait…' : 'Login'}
            </button>
          </form>

          <p className="signup-text">
            Don&apos;t have an account? <a href="/signup">Sign Up</a>
          </p>

          <a href="/" className="back-home">← Back to Home</a>
        </div>
      </div>
    </div>
  )
}

export default Login
