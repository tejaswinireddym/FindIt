import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import './Dashboard.css'

function Dashboard() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const getUser = async () => {
      try {
        const { data, error } = await supabase.auth.getUser()

        if (error) {
          setError(error.message)
        } else if (data.user) {
          setUser(data.user)

          const { data: adminData, error: adminError } =
            await supabase
              .from('admin_users')
              .select('user_id')
              .eq('user_id', data.user.id)
              .maybeSingle()

          if (!adminError && adminData) {
            setIsAdmin(true)
          }
        }
      } catch (err) {
        setError('Unable to load your account.')
      } finally {
        setLoading(false)
      }
    }

    getUser()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  if (loading) {
    return <div className="page-loading">Loading your dashboard…</div>
  }

  if (error || !user) {
    return (
      <div className="dash-error">
        <div className="card dash-error-card">
          <p>{error || 'Please log in again.'}</p>
          <a href="/login" className="btn btn-primary">Go to Login</a>
        </div>
      </div>
    )
  }

  const fullName = user.user_metadata?.full_name || 'FindIt User'
  const role = user.user_metadata?.role || 'User'
  const initial = fullName.charAt(0).toUpperCase()

  return (
    <div className="page dashboard">
      <nav className="app-nav">
        <a href="/" className="brand">
          <span className="brand-mark">◈</span>
          Find<span>It</span>
        </a>

        <div className="nav-side">
          <div className="nav-avatar" title={fullName}>{initial}</div>
          <button className="btn btn-ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <main className="page-content">
        <div className="page-heading rise">
          <p className="eyebrow">YOUR CAMPUS, CONNECTED.</p>
          <h1>Welcome back, {fullName.split(' ')[0]}!</h1>
          <p>Manage your lost and found reports from here.</p>
        </div>

        <div className="profile-card card rise">
          <div className="profile-row">
            <div className="profile-avatar">{initial}</div>
            <div className="profile-details">
              <h2>{fullName}</h2>
              <p>{user.email}</p>
            </div>
            <span className="badge badge-returned">{role}</span>
          </div>
        </div>

        <div className="dashboard-actions rise">
          <h2>What would you like to do?</h2>

          <div className="action-grid">
            <div className="action-card card">
              <div className="action-icon action-icon-lost">🔎</div>
              <h3>Report Lost Item</h3>
              <p>Report something you&apos;ve misplaced on campus and let the community help you find it.</p>
              <button
                className="btn btn-primary"
                onClick={() => window.location.href = '/report-lost'}
              >
                Report Lost
              </button>
            </div>

            <div className="action-card card">
              <div className="action-icon action-icon-found">📦</div>
              <h3>Report Found Item</h3>
              <p>Help someone recover an item you&apos;ve found. Every return makes campus better.</p>
              <button
                className="btn btn-success"
                onClick={() => window.location.href = '/report-found'}
              >
                Report Found
              </button>
            </div>

            <div className="action-card card">
              <div className="action-icon action-icon-browse">🗂️</div>
              <h3>Browse Reports</h3>
              <p>Search through all campus reports and discover possible matches for your items.</p>
              <button
                className="btn btn-secondary"
                onClick={() => window.location.href = '/browse-reports'}
              >
                Browse Reports
              </button>
            </div>
          </div>

          {isAdmin && (
            <div className="admin-entry card">
              <div>
                <h3>Admin Dashboard</h3>
                <p>Review submitted claims and verify ownership.</p>
              </div>
              <button
                className="btn btn-primary"
                onClick={() => window.location.href = '/admin'}
              >
                Open Admin
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default Dashboard
