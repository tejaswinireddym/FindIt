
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
    return <p>Loading your dashboard...</p>
  }

  if (error || !user) {
    return (
      <div>
        <p>{error || 'Please log in again.'}</p>
        <a href="/login">Go to Login</a>
      </div>
    )
  }

  const fullName = user.user_metadata?.full_name || 'FindIt User'
  const role = user.user_metadata?.role || 'User'

  return (
    <div className="dashboard">
      <nav className="dashboard-nav">
        <h2>Find<span>It</span></h2>
        <button onClick={handleLogout}>Logout</button>
      </nav>

      <main className="dashboard-content">
        <div className="welcome-section">
          <p>YOUR CAMPUS, CONNECTED.</p>
          <h1>Welcome, {fullName}!</h1>
          <p>Manage your lost and found reports from here.</p>
        </div>

        <div className="profile-card">
          <h2>Your Profile</h2>
          <p><strong>Name:</strong> {fullName}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Account Type:</strong> {role}</p>
        </div>

        <div className="dashboard-actions">
          <h2>What would you like to do?</h2>

          <div className="action-grid">
            <div className="action-card">
              <h3>🔎 Report Lost Item</h3>
              <p>Report something you've misplaced on campus.</p>
              <button onClick={() => window.location.href = '/report-lost'}>
                Report Lost
              </button>
            </div>

            <div className="action-card">
              <h3>📦 Report Found Item</h3>
              <p>Help someone recover an item you've found.</p>
              <button onClick={() => window.location.href = '/report-found'}>
                Report Found
              </button>
            </div>
          </div>

          <div className="browse-button-container">
            <button onClick={() => window.location.href = '/browse-reports'}>
              Browse Lost & Found Reports
            </button>
          </div>

          {isAdmin && (
            <div className="browse-button-container">
              <button onClick={() => window.location.href = '/admin'}>
                Admin Dashboard
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default Dashboard
