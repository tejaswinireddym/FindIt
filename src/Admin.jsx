
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './Admin.css'

function Admin() {
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [updatingClaimId, setUpdatingClaimId] = useState(null)

  const fetchClaims = async () => {
    setLoading(true)

    const { data, error } = await supabase
      .from('claims')
      .select(`
        id,
        claim_reason,
        status,
        created_at,
        claimant_id,
        found_report_id,
        found_reports (
          item_name,
          category,
          description,
          location_found,
          date_found
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      setMessage('Error loading claims: ' + error.message)
    } else {
      setClaims(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser()

      if (userError || !user) {
        window.location.href = '/login'
        return
      }

      const { data, error } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle()

      if (error || !data) {
        setMessage('Access denied. Admin permission required.')
        setLoading(false)
        return
      }

      fetchClaims()
    }

    checkAdmin()
  }, [])

  const updateClaimStatus = async (
    claimId,
    newStatus,
    foundReportId
  ) => {
    if (updatingClaimId) return

    setMessage('')
    setUpdatingClaimId(claimId)

    try {
      const { error: claimError } = await supabase
        .from('claims')
        .update({ status: newStatus })
        .eq('id', claimId)
        .eq('status', 'pending')

      if (claimError) {
        setMessage('Error updating claim: ' + claimError.message)
        return
      }

      if (newStatus === 'approved') {
        const { error: reportError } = await supabase
          .from('found_reports')
          .update({ status: 'returned' })
          .eq('id', foundReportId)
          .eq('status', 'open')

        if (reportError) {
          await supabase
            .from('claims')
            .update({ status: 'pending' })
            .eq('id', claimId)

          setMessage(
            'Could not update item status: ' + reportError.message
          )
          return
        }

        const { error: otherClaimsError } = await supabase
          .from('claims')
          .update({ status: 'rejected' })
          .eq('found_report_id', foundReportId)
          .eq('status', 'pending')
          .neq('id', claimId)

        if (otherClaimsError) {
          setMessage(
            'Claim approved and item returned, but other pending claims could not be updated.'
          )
          return
        }
      }

      setMessage(`Claim ${newStatus} successfully!`)
    } catch (error) {
      setMessage('Something went wrong: ' + error.message)
    } finally {
      setUpdatingClaimId(null)
      await fetchClaims()
    }
  }

  const pendingCount = claims.filter((c) => c.status === 'pending').length

  const statusBadge = (status) => {
    if (status === 'pending') return 'badge badge-pending'
    if (status === 'approved') return 'badge badge-approved'
    if (status === 'rejected') return 'badge badge-rejected'
    return 'badge badge-returned'
  }

  return (
    <div className="page admin-page">
      <nav className="app-nav">
        <a href="/" className="brand">
          <span className="brand-mark">◈</span>
          Find<span>It</span> Admin
        </a>

        <div className="nav-side">
          <a href="/" className="btn btn-ghost">Back to Home</a>
        </div>
      </nav>

      <main className="page-content">
        <div className="page-heading rise">
          <p className="eyebrow">ADMINISTRATION</p>
          <h1>Admin Dashboard</h1>
          <p>Review and manage submitted item claims.</p>
        </div>

        {message && (
          <div
            className={`alert ${
              message.toLowerCase().startsWith('error') ||
              message.startsWith('Access denied') ||
              message.startsWith('Something went wrong') ||
              message.startsWith('Could not')
                ? 'alert-error'
                : 'alert-success'
            }`}
          >
            {message}
          </div>
        )}

        {loading ? (
          <div className="page-loading">Loading claims…</div>
        ) : (
          <>
            <div className="admin-summary rise">
              <div className="summary-card card">
                <span className="summary-value">{claims.length}</span>
                <span className="summary-label">Total Claims</span>
              </div>

              <div className="summary-card card">
                <span className="summary-value summary-warn">{pendingCount}</span>
                <span className="summary-label">Awaiting Review</span>
              </div>

              <div className="summary-card card">
                <span className="summary-value summary-ok">
                  {claims.length - pendingCount}
                </span>
                <span className="summary-label">Resolved</span>
              </div>
            </div>

            <section className="admin-section rise">
              <h2>Submitted Claims</h2>

              {claims.length === 0 ? (
                <div className="empty-state">
                  No claims have been submitted yet.
                </div>
              ) : (
                <div className="admin-grid">
                  {claims.map((claim) => (
                    <div className="admin-card card" key={claim.id}>
                      <div className="card-top">
                        <h3>
                          {claim.found_reports?.item_name ||
                            'Item details unavailable'}
                        </h3>
                        <span className={statusBadge(claim.status)}>
                          {claim.status}
                        </span>
                      </div>

                      <div className="card-meta">
                        <p><span>Category</span>{claim.found_reports?.category || 'N/A'}</p>
                        <p><span>Location</span>{claim.found_reports?.location_found || 'N/A'}</p>
                        <p><span>Date Found</span>{claim.found_reports?.date_found || 'N/A'}</p>
                      </div>

                      {claim.found_reports?.description && (
                        <p className="admin-desc">
                          {claim.found_reports.description}
                        </p>
                      )}

                      <div className="claim-reason">
                        <strong>Claimant&apos;s Reason</strong>
                        <p>{claim.claim_reason}</p>
                      </div>

                      {claim.status === 'pending' && (
                        <div className="admin-actions">
                          <button
                            className="btn btn-success"
                            disabled={updatingClaimId !== null}
                            onClick={() =>
                              updateClaimStatus(
                                claim.id,
                                'approved',
                                claim.found_report_id
                              )
                            }
                          >
                            {updatingClaimId === claim.id
                              ? 'Updating…'
                              : 'Approve'}
                          </button>

                          <button
                            className="btn btn-danger reject-btn"
                            disabled={updatingClaimId !== null}
                            onClick={() =>
                              updateClaimStatus(
                                claim.id,
                                'rejected',
                                claim.found_report_id
                              )
                            }
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  )
}

export default Admin
