
import './App.css'
import Login from './Login'
import Signup from './Signup'
import Dashboard from './Dashboard'
import ReportLost from './ReportLost'
import ReportFound from './ReportFound'
import BrowseReports from './BrowseReports'
import Admin from './Admin'
import { supabase } from './supabase'
import { useState, useEffect } from 'react'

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
    return <p>Loading...</p>
  }

  if (currentPath === '/login') {
    return <Login />
  }

  if (currentPath === '/signup') {
    return <Signup />
  }

  if (currentPath === '/admin') {
    if (!session) {
      window.location.href = '/login'
      return null
    }

    return <Admin />
  }

  if (currentPath === '/report-lost') {
    if (!session) {
      window.location.href = '/login'
      return null
    }

    return <ReportLost />
  }

  if (currentPath === '/report-found') {
    if (!session) {
      window.location.href = '/login'
      return null
    }

    return <ReportFound />
  }

  if (currentPath === '/browse-reports') {
    if (!session) {
      window.location.href = '/login'
      return null
    }

    return <BrowseReports />
  }

  if (session) {
    return <Dashboard />
  }

  return (
    <div className="app">
      <nav className="navbar">
        <h2 className="logo">Find<span>It</span></h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </div>

        <a href="/login" className="login-btn">Login</a>
      </nav>

      <main className="hero" id="home">
        <div className="hero-content">
          <p className="tagline">SMART CAMPUS LOST & FOUND</p>

          <h1>
            Lost Something?
            <br />
            <span>Let's Find It.</span>
          </h1>

          <p className="description">
            A smarter way to report, search and recover lost
            belongings across your campus.
          </p>

          <div className="hero-buttons">
            <button
              className="primary-btn"
              onClick={() => window.location.href = '/login'}
            >
              Report Lost Item
            </button>

            <button
              className="secondary-btn"
              onClick={() => window.location.href = '/login'}
            >
              Report Found Item
            </button>
          </div>
        </div>

        <div className="hero-card">
          <div className="search-icon">🔎</div>
          <h2>Find what matters.</h2>

          <p>
            Search campus reports and discover possible
            matches for your missing belongings.
          </p>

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
            <p>Submit details about something you've lost or found.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔍</div>
            <h3>Search & Match</h3>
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
        <h2>FindIt</h2>
        <p>Making campus lost and found simpler.</p>
        <p>© 2026 FindIt. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default App
