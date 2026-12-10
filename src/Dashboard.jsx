
import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import './Dashboard.css'
import './MyActivity.css'

function Dashboard() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)

  const [lostReports, setLostReports] = useState([])
  const [foundReports, setFoundReports] = useState([])
  const [claims, setClaims] = useState([])

  const [showLostReports, setShowLostReports] = useState(false)
  const [showFoundReports, setShowFoundReports] = useState(false)
  const [showClaims, setShowClaims] = useState(false)

  const [activityLoading, setActivityLoading] = useState(true)

  async function loadActivity(userId) {
    const [lostResult, foundResult, claimsResult] =
      await Promise.all([
        supabase
          .from('lost_reports')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false }),

        supabase
          .from('found_reports')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false }),

        supabase
          .from('claims')
          .select('*')
          .eq('claimant_id', userId)
          .order('created_at', { ascending: false })
      ])

    if (lostResult.error) {
      console.error('Error loading lost reports:', lostResult.error)
    } else {
      setLostReports(lostResult.data || [])
    }

    if (foundResult.error) {
      console.error('Error loading found reports:', foundResult.error)
    } else {
      setFoundReports(foundResult.data || [])
    }

    if (claimsResult.error) {
      console.error('Error loading claims:', claimsResult.error)
    } else {
      const userClaims = claimsResult.data || []

      const foundIds = [
        ...new Set(userClaims.map((claim) => claim.found_report_id))
      ]

      if (foundIds.length > 0) {
        const { data: relatedReports, error: relatedError } =
          await supabase
            .from('found_reports')
            .select('id, item_name, category, location_found')
            .in('id', foundIds)

        if (relatedError) {
          console.error('Error loading claimed items:', relatedError)
        }

        const reportMap = Object.fromEntries(
          (relatedReports || []).map((report) => [
            report.id,
            report
          ])
        )

        setClaims(
          userClaims.map((claim) => ({
            ...claim,
            foundReport: reportMap[claim.found_report_id] || null
          }))
        )
      } else {
        setClaims([])
      }
    }
  }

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

          await loadActivity(data.user.id)
        }
      } catch {
        setError('Unable to load your account.')
      } finally {
        setLoading(false)
        setActivityLoading(false)
      }
    }

    getUser()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const statusClass = (status) => {
    return `activity-status status-${(status || 'open').toLowerCase()}`
  }

  if (loading) {
    return <div className="page-loading">Loading your dashboard…</div>
  }

  if (error || !user) {
    return (
      <div className="dash-error">
        <div className="card dash-error-card">
          <p>{error || 'Please log in again.'}</p>
          <a href="/login" className="btn btn-primary">
            Go to Login
          </a>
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
          <div className="nav-avatar" title={fullName}>
            {initial}
          </div>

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

        {/* PROFILE CARD */}
        <div className="profile-card card rise">
          <div className="profile-row">
            <div className="profile-avatar">{initial}</div>

            <div className="profile-details">
              <h2>{fullName}</h2>
              <p>{user.email}</p>
            </div>

            <span className="badge badge-returned">{role}</span>

            <button
              className="btn btn-secondary"
              onClick={() => window.location.href = '/profile'}
            >
              Edit Profile
            </button>
          </div>
        </div>

        <div className="dashboard-actions rise">
          <h2>What would you like to do?</h2>

          <div className="action-grid">
            <div className="action-card card">
              <div className="action-icon action-icon-lost">🔎</div>
              <h3>Report Lost Item</h3>
              <p>
                Report something you&apos;ve misplaced on campus and let the
                community help you find it.
              </p>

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
              <p>
                Help someone recover an item you&apos;ve found. Every return
                makes campus better.
              </p>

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
              <p>
                Search through all campus reports and discover possible
                matches for your items.
              </p>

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

        {/* MY ACTIVITY */}
        <section className="my-activity rise">
          <div className="activity-heading">
            <div>
              <p className="eyebrow">YOUR ACCOUNT</p>
              <h2>My Activity</h2>
              <p>Track the reports and claims you&apos;ve submitted.</p>
            </div>

            <button
              className="btn btn-secondary"
              onClick={() => loadActivity(user.id)}
            >
              Refresh
            </button>
          </div>

          {activityLoading ? (
            <p className="activity-empty">Loading your activity...</p>
          ) : (
            <>
              <div className="activity-summary">
                <div className="activity-summary-card">
                  <span>Lost Reports</span>
                  <strong>{lostReports.length}</strong>
                </div>

                <div className="activity-summary-card">
                  <span>Found Reports</span>
                  <strong>{foundReports.length}</strong>
                </div>

                <div className="activity-summary-card">
                  <span>My Claims</span>
                  <strong>{claims.length}</strong>
                </div>
              </div>

              {/* MY LOST REPORTS */}
              <div className="activity-section">
                <div className="claims-toggle-card">
                  <div className="claims-toggle-info">
                    <div className="claims-toggle-icon">🔎</div>
                    <div>
                      <h3>My Lost Reports</h3>
                      <p>
                        View and track the items you&apos;ve reported missing.
                      </p>
                      <span>{lostReports.length} total reports</span>
                    </div>
                  </div>

                  <button
                    className="claims-view-button"
                    onClick={() => setShowLostReports(!showLostReports)}
                    aria-expanded={showLostReports}
                  >
                    {showLostReports ? 'Hide Reports ↑' : 'View Reports ↓'}
                  </button>
                </div>

                {showLostReports && (
                  <div className="claims-expanded">
                    {lostReports.length === 0 ? (
                      <p className="activity-empty">
                        You haven&apos;t submitted any lost reports yet.
                      </p>
                    ) : (
                      <div className="activity-list">
                        {lostReports.map((report) => (
                          <div className="activity-card" key={report.id}>
                            <div>
                              <h4>{report.item_name}</h4>
                              <p>
                                {report.category} · {report.location_lost}
                              </p>
                              <small>
                                Reported: {formatDate(report.created_at)}
                              </small>
                            </div>

                            <span className={statusClass(report.status)}>
                              {report.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* MY FOUND REPORTS */}
              <div className="activity-section">
                <div className="claims-toggle-card">
                  <div className="claims-toggle-info">
                    <div className="claims-toggle-icon">📦</div>
                    <div>
                      <h3>My Found Reports</h3>
                      <p>
                        View and track the items you&apos;ve reported found.
                      </p>
                      <span>{foundReports.length} total reports</span>
                    </div>
                  </div>

                  <button
                    className="claims-view-button"
                    onClick={() => setShowFoundReports(!showFoundReports)}
                    aria-expanded={showFoundReports}
                  >
                    {showFoundReports ? 'Hide Reports ↑' : 'View Reports ↓'}
                  </button>
                </div>

                {showFoundReports && (
                  <div className="claims-expanded">
                    {foundReports.length === 0 ? (
                      <p className="activity-empty">
                        You haven&apos;t submitted any found reports yet.
                      </p>
                    ) : (
                      <div className="activity-list">
                        {foundReports.map((report) => (
                          <div className="activity-card" key={report.id}>
                            <div>
                              <h4>{report.item_name}</h4>
                              <p>
                                {report.category} · {report.location_found}
                              </p>
                              <small>
                                Reported: {formatDate(report.created_at)}
                              </small>
                            </div>

                            <span className={statusClass(report.status)}>
                              {report.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* MY CLAIMS */}
              <div className="activity-section">
                <div className="claims-toggle-card">
                  <div className="claims-toggle-info">
                    <div className="claims-toggle-icon">📋</div>
                    <div>
                      <h3>My Claims</h3>
                      <p>
                        Track the claims you have submitted and check their
                        status.
                      </p>
                      <span>{claims.length} total claims</span>
                    </div>
                  </div>

                  <button
                    className="claims-view-button"
                    onClick={() => setShowClaims(!showClaims)}
                    aria-expanded={showClaims}
                  >
                    {showClaims ? 'Hide Claims ↑' : 'View Claims ↓'}
                  </button>
                </div>

                {showClaims && (
                  <div className="claims-expanded">
                    {claims.length === 0 ? (
                      <p className="activity-empty">
                        You haven&apos;t submitted any claims yet.
                      </p>
                    ) : (
                      <div className="activity-list">
                        {claims.map((claim) => (
                          <div className="activity-card" key={claim.id}>
                            <div>
                              <h4>
                                {claim.foundReport?.item_name || 'Found item'}
                              </h4>

                              <p>
                                {claim.foundReport?.category ||
                                  'Category unavailable'}
                                {' · '}
                                {claim.foundReport?.location_found ||
                                  'Location unavailable'}
                              </p>

                              <small>
                                Submitted: {formatDate(claim.created_at)}
                              </small>
                            </div>

                            <span className={statusClass(claim.status)}>
                              {claim.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  )
}

export default Dashboard
