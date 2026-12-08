import { useState } from 'react'
import './Signup.css'
import { supabase } from './supabase'

function Signup() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSignup = async (e) => {
    e.preventDefault()
    setMessage('')

    if (password !== confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    if (password.length < 8) {
      setMessage('Password must be at least 8 characters.')
      return
    }

    setLoading(true)

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: role
        }
      }
    })

    setLoading(false)

    if (error) {
      setMessage(error.message)
    } else {
      setMessage(
        'Account created! Please check your email for confirmation.'
      )
    }
  }

  return (
    <div className="auth-page signup-page">
      <div className="auth-visual" aria-hidden="true">
        <div className="auth-glow" />
        <a href="/" className="brand brand-light auth-brand">
          <span className="brand-mark">◈</span>
          Find<span>It</span>
        </a>

        <div className="auth-visual-content">
          <h2>Join your campus community.</h2>
          <p>
            Create a free account and start reporting, matching
            and recovering lost belongings today.
          </p>

          <div className="auth-points">
            <div className="auth-point">
              <span className="point-dot" />
              Free for all students and staff
            </div>
            <div className="auth-point">
              <span className="point-dot" />
              Automatic matching across campus
            </div>
            <div className="auth-point">
              <span className="point-dot" />
              Safe, verified claim process
            </div>
          </div>
        </div>
      </div>

      <div className="auth-panel">
        <div className="signup-card auth-card">
          <h1>Create Account</h1>
          <p>Join your campus FindIt community</p>

          <form onSubmit={handleSignup}>
            <div className="field">
              <label htmlFor="signup-name">Full Name</label>
              <input
                id="signup-name"
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="signup-email">College Email</label>
              <input
                id="signup-email"
                type="email"
                placeholder="Enter your college email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="signup-password">Password</label>
              <input
                id="signup-password"
                type="password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
              />
            </div>

            <div className="field">
              <label htmlFor="signup-confirm">Confirm Password</label>
              <input
                id="signup-confirm"
                type="password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="signup-role">Account Type</label>
              <select
                id="signup-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="">Select your role</option>
                <option value="student">Student</option>
                <option value="staff">Staff</option>
              </select>
            </div>

            {message && (
              <div
                className={
                  message.startsWith('Account created')
                    ? 'alert alert-success'
                    : 'alert alert-error'
                }
              >
                {message}
              </div>
            )}

            <button className="btn btn-primary auth-submit" type="submit" disabled={loading}>
              {loading ? 'Creating Account…' : 'Create Account'}
            </button>
          </form>

          <p className="signin-text">
            Already have an account? <a href="/login">Login</a>
          </p>

          <a href="/" className="back-home">← Back to Home</a>
        </div>
      </div>
    </div>
  )
}

export default Signup
