import { useState } from 'react'
import './Login.css'
import { supabase } from './supabase'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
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
    } else {
      window.location.href = '/'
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
              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {message && <div className="alert alert-error">{message}</div>}

            <button className="btn btn-primary auth-submit" type="submit" disabled={loading}>
              {loading ? 'Logging in…' : 'Login'}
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
