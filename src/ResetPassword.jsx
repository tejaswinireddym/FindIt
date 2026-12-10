
import { useState, useEffect } from 'react'
import './Login.css'
import { supabase } from './supabase'

function ResetPassword() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('error')
  const [loading, setLoading] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [recoveryReady, setRecoveryReady] = useState(false)
  const [updated, setUpdated] = useState(false)

  useEffect(() => {
    let mounted = true

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' && session && mounted) {
        setRecoveryReady(true)
        setCheckingSession(false)
      }
    })

    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession()

      if (!mounted) return

      setRecoveryReady(!error && !!data.session)
      setCheckingSession(false)
    }

    checkSession()

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const handlePasswordUpdate = async (e) => {
    e.preventDefault()
    setMessage('')

    if (password.length < 8) {
      setMessage('Password must contain at least 8 characters.')
      setMessageType('error')
      return
    }

    if (password !== confirmPassword) {
      setMessage('Passwords do not match.')
      setMessageType('error')
      return
    }

    setLoading(true)

    const { error } = await supabase.auth.updateUser({
      password
    })

    setLoading(false)

    if (error) {
      setMessage(error.message)
      setMessageType('error')
    } else {
      setUpdated(true)
      setPassword('')
      setConfirmPassword('')
      setMessage('Your password has been updated successfully.')
      setMessageType('success')
    }
  }

  const PasswordIcon = ({ visible }) => (
    visible ? (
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
    )
  )

  return (
    <div className="auth-page login-page">
      <div className="auth-visual" aria-hidden="true">
        <div className="auth-glow" />

        <a href="/" className="brand brand-light auth-brand">
          <span className="brand-mark">◈</span>
          Find<span>It</span>
        </a>

        <div className="auth-visual-content">
          <h2>Secure your FindIt account.</h2>
          <p>
            Create a new password to regain access to your
            campus lost and found account.
          </p>
        </div>
      </div>

      <div className="auth-panel">
        <div className="login-card auth-card">
          <h1>Reset Password</h1>
          <p>Choose a new password for your account.</p>

          {checkingSession ? (
            <p>Verifying your reset link...</p>
          ) : !recoveryReady ? (
            <>
              <div className="alert alert-error" role="alert">
                This password reset link is invalid or expired.
                Please request a new reset link.
              </div>

              <a href="/login" className="btn btn-primary auth-submit">
                Back to Login
              </a>
            </>
          ) : updated ? (
            <>
              <div className="alert alert-success" role="status">
                {message}
              </div>

              <a href="/login" className="btn btn-primary auth-submit">
                Continue to Login
              </a>
            </>
          ) : (
            <form onSubmit={handlePasswordUpdate}>
              <div className="field">
                <label htmlFor="new-password">New Password</label>

                <div className="password-input-wrapper">
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    <PasswordIcon visible={showPassword} />
                  </button>
                </div>
              </div>

              <div className="field">
                <label htmlFor="confirm-password">
                  Confirm New Password
                </label>

                <div className="password-input-wrapper">
                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword ? 'Hide password' : 'Show password'
                    }
                    aria-pressed={showConfirmPassword}
                  >
                    <PasswordIcon visible={showConfirmPassword} />
                  </button>
                </div>
              </div>

              {message && (
                <div
                  className={`alert alert-${messageType}`}
                  role="alert"
                >
                  {message}
                </div>
              )}

              <button
                className="btn btn-primary auth-submit"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          )}

          <a href="/" className="back-home">
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  )
}

export default ResetPassword
