
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './Admin.css'

function Admin() {
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [updatingClaimId, setUpdatingClaimId] = useState(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [detailClaim, setDetailClaim] = useState(null)
  const [claimantNames, setClaimantNames] = useState({})

  const [statistics, setStatistics] = useState({
    lostReports: 0,
    foundReports: 0,
    pendingClaims: 0,
    approvedClaims: 0,
    returnedItems: 0
  })

  const fetchClaims = async () => {
    setLoading(true)

    const [
      claimsResult,
      lostResult,
      foundResult,
      pendingResult,
      approvedResult,
      returnedFoundResult,
      returnedLostResult
    ] = await Promise.all([
      supabase
        .from('claims')
        .select(`
          id,
          claim_reason,
          status,
          created_at,
          claimant_id,
          found_report_id,
          lost_report_id,
          found_reports (
            item_name,
            category,
            description,
            location_found,
            date_found
          ),
          lost_reports (
            item_name,
            category,
            location_lost
          )
        `)
        .order('created_at', { ascending: false }),

      supabase
        .from('lost_reports')
        .select('id', { count: 'exact', head: true }),

      supabase
        .from('found_reports')
        .select('id', { count: 'exact', head: true }),

      supabase
        .from('claims')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending'),

      supabase
        .from('claims')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'approved'),

      supabase
        .from('found_reports')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'returned'),

      supabase
        .from('lost_reports')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'returned')
    ])

    if (claimsResult.error) {
      setMessage('Error loading claims: ' + claimsResult.error.message)
    } else {
      setClaims(claimsResult.data || [])
    }

    const loadedClaims = claimsResult.data || []

    const countResults = [
      lostResult,
      foundResult,
      pendingResult,
      approvedResult,
      returnedFoundResult,
      returnedLostResult
    ]

    const countError = countResults.find((result) => result.error)

    if (countError) {
      setMessage('Error loading statistics: ' + countError.error.message)
    } else {
      setStatistics({
        lostReports: lostResult.count || 0,
        foundReports: foundResult.count || 0,
        pendingClaims: pendingResult.count || 0,
        approvedClaims: approvedResult.count || 0,
        returnedItems:
          (returnedFoundResult.count || 0) +
          (returnedLostResult.count || 0)
      })
    }

    setLoading(false)

    return loadedClaims
  }

  // Resolve claimant display names from the auth admin API so the
  // cards can show who submitted each claim. If the admin API is
  // unavailable, fall back to a short user id so cards stay readable.
  const loadClaimantNames = async (claimList) => {
    const ids = [
      ...new Set(claimList.map((claim) => claim.claimant_id))
    ].filter(Boolean)

    if (ids.length === 0) return

    const fallbackNames = {}
    for (const id of ids) {
      fallbackNames[id] = 'User ' + id.slice(0, 8)
    }

    const {
      data: { users },
      error
    } = await supabase.auth.admin.listUsers({ perPage: 1000 })

    if (error || !users) {
      console.error('Could not load claimant names:', error)
      setClaimantNames(fallbackNames)
      return
    }

    const names = {}
    for (const id of ids) {
      const user = users.find((u) => u.id === id)
      names[id] =
        user?.user_metadata?.full_name ||
        user?.email ||
        fallbackNames[id]
    }

    setClaimantNames(names)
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

      const loaded = await fetchClaims()
      await loadClaimantNames(loaded || [])
    }

    checkAdmin()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const updateClaimStatus = async (claim, newStatus) => {
    if (updatingClaimId) return

    setMessage('')
    setUpdatingClaimId(claim.id)

    let foundReportUpdated = false
    let lostReportUpdated = false

    try {
      if (newStatus === 'approved') {
        // First, mark the found report as returned.
        const { data: foundData, error: foundError } = await supabase
          .from('found_reports')
          .update({ status: 'returned' })
          .eq('id', claim.found_report_id)
          .eq('status', 'open')
          .select('id')
          .maybeSingle()

        if (foundError || !foundData) {
          setMessage(
            'Could not update the found report. It may already have been returned.'
          )
          return
        }

        foundReportUpdated = true

        // Next, update only the lost report linked to this claim.
        if (claim.lost_report_id) {
          const { data: lostData, error: lostError } = await supabase
            .from('lost_reports')
            .update({ status: 'returned' })
            .eq('id', claim.lost_report_id)
            .eq('user_id', claim.claimant_id)
            .eq('status', 'open')
            .select('id')
            .maybeSingle()

          if (lostError || !lostData) {
            await supabase
              .from('found_reports')
              .update({ status: 'open' })
              .eq('id', claim.found_report_id)
              .eq('status', 'returned')

            foundReportUpdated = false

            setMessage(
              'Could not update the linked lost report. The claim was not approved. Please refresh and check the reports.'
            )
            return
          }

          lostReportUpdated = true
        }
      }

      // Change the claim status after report updates succeed.
      const { data: updatedClaim, error: claimError } = await supabase
        .from('claims')
        .update({ status: newStatus })
        .eq('id', claim.id)
        .eq('status', 'pending')
        .select('id')
        .maybeSingle()

      if (claimError || !updatedClaim) {
        // Roll back report statuses if the claim could not be updated.
        if (lostReportUpdated) {
          await supabase
            .from('lost_reports')
            .update({ status: 'open' })
            .eq('id', claim.lost_report_id)
            .eq('status', 'returned')
        }

        if (foundReportUpdated) {
          await supabase
            .from('found_reports')
            .update({ status: 'open' })
            .eq('id', claim.found_report_id)
            .eq('status', 'returned')
        }

        setMessage(
          claimError
            ? 'Error updating claim: ' + claimError.message
            : 'This claim is no longer pending. Please refresh the dashboard.'
        )
        return
      }

      if (newStatus === 'approved') {
        const { error: otherClaimsError } = await supabase
          .from('claims')
          .update({ status: 'rejected' })
          .eq('found_report_id', claim.found_report_id)
          .eq('status', 'pending')
          .neq('id', claim.id)

        if (otherClaimsError) {
          setMessage(
            'Claim approved and reports updated, but other pending claims could not be rejected.'
          )
          return
        }

        setMessage(
          claim.lost_report_id
            ? 'Claim approved! Both lost and found reports are now marked Returned.'
            : 'Claim approved and found report returned. This older claim has no linked lost report.'
        )
      } else {
        setMessage('Claim rejected successfully!')
      }
    } catch (error) {
      setMessage('Something went wrong: ' + error.message)
    } finally {
      setUpdatingClaimId(null)
      await fetchClaims()
    }
  }

  const statusBadge = (status) => {
    if (status === 'pending') return 'badge badge-pending'
    if (status === 'approved') return 'badge badge-approved'
    if (status === 'rejected') return 'badge badge-rejected'
    return 'badge badge-returned'
  }

  const filteredClaims =
    statusFilter === 'all'
      ? claims
      : claims.filter((claim) => claim.status === statusFilter)

  const statusCards = [
    { key: 'all', label: 'All Claims', value: claims.length },
    { key: 'pending', label: 'Pending', value: statistics.pendingClaims },
    { key: 'approved', label: 'Approved', value: statistics.approvedClaims },
    {
      key: 'rejected',
      label: 'Rejected',
      value: claims.filter((claim) => claim.status === 'rejected').length
    }
  ]

  const formatDate = (date) => {
    if (!date) return 'N/A'
    const parsed = new Date(date)
    if (Number.isNaN(parsed.getTime())) return date
    return parsed.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  if (loading) {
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

        <div className="page-loading">Loading dashboard…</div>
      </div>
    )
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

        {/* Clickable status filter cards */}
        <section className="admin-statistics rise">
          {statusCards.map((card) => (
            <button
              type="button"
              key={card.key}
              className={`admin-stat-card ${
                statusFilter === card.key ? 'active' : ''
              }`}
              onClick={() => setStatusFilter(card.key)}
            >
              <div>
                <p>{card.label}</p>
                <strong>{card.value}</strong>
              </div>
            </button>
          ))}

          <div className="admin-stat-card">
            <div>
              <p>Total Lost Reports</p>
              <strong>{statistics.lostReports}</strong>
            </div>
          </div>

          <div className="admin-stat-card">
            <div>
              <p>Total Found Reports</p>
              <strong>{statistics.foundReports}</strong>
            </div>
          </div>

          <div className="admin-stat-card">
            <div>
              <p>Returned Items</p>
              <strong>{statistics.returnedItems}</strong>
            </div>
          </div>
        </section>

        <section className="admin-section rise">
          <h2>
            Submitted Claims
            {statusFilter !== 'all' && (
              <button
                type="button"
                className="btn btn-ghost filter-clear"
                onClick={() => setStatusFilter('all')}
              >
                Clear filter
              </button>
            )}
          </h2>

          {filteredClaims.length === 0 ? (
            <div className="empty-state">
              {statusFilter === 'all'
                ? 'No claims have been submitted yet.'
                : `No ${statusFilter} claims right now.`}
            </div>
          ) : (
            <div className="admin-grid">
              {filteredClaims.map((claim) => (
                <div
                  className="admin-card card"
                  key={claim.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setDetailClaim(claim)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setDetailClaim(claim)
                    }
                  }}
                >
                  <div className="card-top">
                    <h3>
                      {claim.found_reports?.item_name ||
                        'Item details unavailable'}
                    </h3>
                    <span className={statusBadge(claim.status)}>
                      {claim.status}
                    </span>
                  </div>

                  <p className="claimant-line">
                    Claimant:{' '}
                    {claimantNames[claim.claimant_id] || 'Loading…'}
                  </p>

                  <div className="card-meta">
                    <p>
                      <span>Category</span>
                      {claim.found_reports?.category || 'N/A'}
                    </p>
                    <p>
                      <span>Location</span>
                      {claim.found_reports?.location_found || 'N/A'}
                    </p>
                    <p>
                      <span>Date Found</span>
                      {formatDate(claim.found_reports?.date_found)}
                    </p>
                    <p>
                      <span>Submitted</span>
                      {formatDate(claim.created_at)}
                    </p>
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

                  <div className="claim-reason">
                    <strong>Linked Lost Report</strong>
                    <p>
                      {claim.lost_reports
                        ? `${claim.lost_reports.item_name} (${claim.lost_reports.category}, ${claim.lost_reports.location_lost})`
                        : 'No linked lost report'}
                    </p>
                  </div>

                  {claim.status === 'pending' && (
                    <div className="admin-actions">
                      <button
                        className="btn btn-success"
                        disabled={updatingClaimId !== null}
                        onClick={(e) => {
                          e.stopPropagation()
                          updateClaimStatus(claim, 'approved')
                        }}
                      >
                        {updatingClaimId === claim.id
                          ? 'Updating…'
                          : 'Approve'}
                      </button>

                      <button
                        className="btn btn-danger reject-btn"
                        disabled={updatingClaimId !== null}
                        onClick={(e) => {
                          e.stopPropagation()
                          updateClaimStatus(claim, 'rejected')
                        }}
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
      </main>

      {/* Detailed claim view */}
      {detailClaim && (
        <div
          className="claim-overlay"
          role="dialog"
          aria-modal="true"
          onClick={() => setDetailClaim(null)}
        >
          <div
            className="claim-form admin-detail card rise"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="claim-form-head">
              <h2>Claim Details</h2>
              <button
                type="button"
                className="claim-close"
                onClick={() => setDetailClaim(null)}
                aria-label="Close claim details"
              >
                ×
              </button>
            </div>

            <div className="admin-detail-status">
              <span className={statusBadge(detailClaim.status)}>
                {detailClaim.status}
              </span>
            </div>

            <div className="admin-detail-section">
              <strong>Claimant</strong>
              <p>
                {claimantNames[detailClaim.claimant_id] ||
                  detailClaim.claimant_id}
              </p>
            </div>

            <div className="admin-detail-section">
              <strong>Item</strong>
              <p>
                {detailClaim.found_reports?.item_name || 'N/A'}
                {detailClaim.found_reports?.category
                  ? ` — ${detailClaim.found_reports.category}`
                  : ''}
              </p>
              <p>
                Found at{' '}
                {detailClaim.found_reports?.location_found || 'N/A'} on{' '}
                {formatDate(detailClaim.found_reports?.date_found)}
              </p>
              {detailClaim.found_reports?.description && (
                <p>{detailClaim.found_reports.description}</p>
              )}
            </div>

            <div className="admin-detail-section">
              <strong>Ownership Explanation</strong>
              <p>{detailClaim.claim_reason}</p>
            </div>

            <div className="admin-detail-section">
              <strong>Linked Lost Report</strong>
              <p>
                {detailClaim.lost_reports
                  ? `${detailClaim.lost_reports.item_name} — ${detailClaim.lost_reports.category}, lost at ${detailClaim.lost_reports.location_lost}`
                  : 'No linked lost report'}
              </p>
            </div>

            <div className="admin-detail-section">
              <strong>Submitted</strong>
              <p>{formatDate(detailClaim.created_at)}</p>
            </div>

            {detailClaim.status === 'pending' && (
              <div className="claim-form-actions">
                <button
                  className="btn btn-success"
                  disabled={updatingClaimId !== null}
                  onClick={() => {
                    updateClaimStatus(detailClaim, 'approved')
                    setDetailClaim(null)
                  }}
                >
                  Approve
                </button>

                <button
                  className="btn btn-danger reject-btn"
                  disabled={updatingClaimId !== null}
                  onClick={() => {
                    updateClaimStatus(detailClaim, 'rejected')
                    setDetailClaim(null)
                  }}
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Admin
