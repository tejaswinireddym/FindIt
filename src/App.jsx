
import './App.css'
import Login from './Login'
import Signup from './Signup'
import ResetPassword from './ResetPassword'
import Profile from './Profile'
import Dashboard from './Dashboard'
import ReportLost from './ReportLost'
import ReportFound from './ReportFound'
import BrowseReports from './BrowseReports'
import Admin from './Admin'
import ClaimNotifications from './ClaimNotifications'
import NotificationCenter from './NotificationCenter'
import { supabase } from './supabase'
import { useState, useEffect } from 'react'

function RedirectToLogin() {
  useEffect(() => {
    window.location.href = '/login'
  }, [])

  return null
}

function App() {
  const currentPath = window.location.pathname

  const [session, setSession] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    const getSession = async () => {
      const { data } = await supabase.auth.getSession()
      setSession(data.session)
      setCheckingSession(false)
    }

    getSession()

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (checkingSession) {
    return <div className="page-loading">Loading FindIt…</div>
  }

  if (currentPath === '/login') {
    return <Login />
  }

  if (currentPath === '/signup') {
    return <Signup />
  }

  if (currentPath === '/reset-password') {
    return <ResetPassword />
  }

  // USER PROFILE
  if (currentPath === '/profile') {
    if (!session) {
      return <RedirectToLogin />
    }

    return (
      <>
        <ClaimNotifications userId={session.user.id} />
        <NotificationCenter userId={session.user.id} />
        <Profile />
      </>
    )
  }

  if (currentPath === '/admin') {
    if (!session) {
      return <RedirectToLogin />
    }

    return (
      <>
        <ClaimNotifications userId={session.user.id} />
        <NotificationCenter userId={session.user.id} />
        <Admin />
      </>
    )
  }

  if (currentPath === '/report-lost') {
    if (!session) {
      return <RedirectToLogin />
    }

    return (
      <>
        <ClaimNotifications userId={session.user.id} />
        <NotificationCenter userId={session.user.id} />
        <ReportLost />
      </>
    )
  }

  if (currentPath === '/report-found') {
    if (!session) {
      return <RedirectToLogin />
    }

    return (
      <>
        <ClaimNotifications userId={session.user.id} />
        <NotificationCenter userId={session.user.id} />
        <ReportFound />
      </>
    )
  }

  if (currentPath === '/browse-reports') {
    if (!session) {
      return <RedirectToLogin />
    }

    return (
      <>
        <ClaimNotifications userId={session.user.id} />
        <NotificationCenter userId={session.user.id} />
        <BrowseReports />
      </>
    )
  }

  if (session) {
    return (
      <>
        <ClaimNotifications userId={session.user.id} />
        <NotificationCenter userId={session.user.id} />
        <Dashboard />
      </>
    )
  }

  return (
    <div className="app">
      <nav className="navbar">
        <a href="/" className="brand">
          <span className="brand-mark">◈</span>
          Find<span>It</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">How It Works</a>
          <a href="#contact">Contact</a>
        </div>

        <div className="nav-actions">
          <a href="/signup" className="signup-link">Sign Up</a>
          <a href="/login" className="btn btn-primary login-btn">Login</a>
        </div>
      </nav>

      <main className="hero" id="home">
        <div className="hero-glow hero-glow-left" aria-hidden="true" />
        <div className="hero-glow hero-glow-right" aria-hidden="true" />

        <div className="hero-content rise">
          <p className="tagline">SMART CAMPUS LOST &amp; FOUND</p>

          <h1>
            Lost Something?
            <br />
            <span>Let&apos;s Find It.</span>
          </h1>

          <p className="description">
            A smarter way to report, search and recover lost
            belongings across your campus — with automatic matching
            that connects lost reports to found items.
          </p>

          <div className="hero-buttons">
            <button
              className="btn btn-primary"
              onClick={() => window.location.href = '/login'}
            >
              Report Lost Item
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => window.location.href = '/login'}
            >
              Report Found Item
            </button>
          </div>

          <div className="hero-stats">
            <div className="hero-stat">
              <strong>Fast</strong>
              <span>Report in under a minute</span>
            </div>
            <div className="hero-stat">
              <strong>Smart</strong>
              <span>Automatic match suggestions</span>
            </div>
            <div className="hero-stat">
              <strong>Safe</strong>
              <span>Admin-verified claims</span>
            </div>
          </div>
        </div>

        <div className="hero-card rise">
          <div className="search-icon">🔎</div>
          <h2>Find what matters.</h2>

          <p>
            Search campus reports and discover possible
            matches for your missing belongings.
          </p>

          <div className="hero-card-points">
            <div className="point">
              <span className="point-dot" />
              Browse every lost &amp; found report
            </div>
            <div className="point">
              <span className="point-dot" />
              Get match suggestions with reasons
            </div>
            <div className="point">
              <span className="point-dot" />
              Claim securely, verified by admins
            </div>
          </div>

          <div className="card-label">YOUR CAMPUS, CONNECTED.</div>
        </div>
      </main>

      <section className="features" id="about">
        <h2>How FindIt Works</h2>

        <p className="features-subtitle">
          Recover your belongings in three simple steps.
        </p>

        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon">📝</div>
            <h3>Report an Item</h3>
            <p>Submit details about something you&apos;ve lost or found.</p>
          </div>

          <div className="feature-card feature-card-accent">
            <div className="feature-icon">🔍</div>
            <h3>Search &amp; Match</h3>
            <p>Browse reports and discover possible matching items.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🎉</div>
            <h3>Get It Back</h3>
            <p>Submit a claim and let the admin verify ownership.</p>
          </div>
        </div>
      </section>

      <footer id="contact">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="brand brand-light">
              <span className="brand-mark">◈</span>
              Find<span>It</span>
            </div>
            <p>Making campus lost and found simpler.</p>
          </div>

          <div className="footer-links">
            <a href="#home">Home</a>
            <a href="#about">How It Works</a>
            <a href="/login">Login</a>
            <a href="/signup">Sign Up</a>
          </div>
        </div>

        <p className="footer-copy">© 2026 FindIt. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default App
