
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

  return (
    <div className="admin-page">
      <nav className="admin-nav">
        <h2>Find<span>It</span> Admin</h2>
        <a href="/">Back to Home</a>
      </nav>

      <main className="admin-content">
        <h1>Admin Dashboard</h1>
        <p>Review and manage submitted item claims.</p>

        {message && (
          <p className="admin-message">{message}</p>
        )}

        {loading ? (
          <p>Loading claims...</p>
        ) : (
          <>
            <h2>Submitted Claims ({claims.length})</h2>

            {claims.length === 0 ? (
              <p>No claims have been submitted yet.</p>
            ) : (
              <div className="admin-grid">
                {claims.map((claim) => (
                  <div className="admin-card" key={claim.id}>
                    <h3>
                      {claim.found_reports?.item_name ||
                        'Item details unavailable'}
                    </h3>

                    <p>
                      <strong>Category:</strong>{' '}
                      {claim.found_reports?.category || 'N/A'}
                    </p>

                    <p>
                      <strong>Description:</strong>{' '}
                      {claim.found_reports?.description || 'N/A'}
                    </p>

                    <p>
                      <strong>Location:</strong>{' '}
                      {claim.found_reports?.location_found || 'N/A'}
                    </p>

                    <p>
                      <strong>Date Found:</strong>{' '}
                      {claim.found_reports?.date_found || 'N/A'}
                    </p>

                    <div className="claim-reason">
                      <strong>Claimant's Reason:</strong>
                      <p>{claim.claim_reason}</p>
                    </div>

                    <p>
                      <strong>Status:</strong> {claim.status}
                    </p>

                    {claim.status === 'pending' && (
                      <div className="admin-actions">
                        <button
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
                            ? 'Updating...'
                            : 'Approve'}
                        </button>

                        <button
                          className="reject-btn"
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
          </>
        )}
      </main>
    </div>
  )
}

export default Admin
