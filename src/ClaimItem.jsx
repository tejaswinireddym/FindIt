
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

function ClaimItem({ reportId, onClose }) {
  const [selectedLostReport, setSelectedLostReport] = useState('')
  const [lostReports, setLostReports] = useState([])
  const [fetchingReports, setFetchingReports] = useState(true)
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchLostReports = async () => {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        setMessage('Please log in again.')
        setFetchingReports(false)
        return
      }

      const { data, error } = await supabase
        .from('lost_reports')
        .select('id, item_name, category, date_lost, location_lost')
        .eq('user_id', user.id)
        .eq('status', 'open')
        .order('created_at', { ascending: false })

      if (error) {
        setMessage('Could not load your lost reports: ' + error.message)
      } else {
        setLostReports(data || [])
      }

      setFetchingReports(false)
    }

    fetchLostReports()
  }, [])

  // Notify every administrator about the new claim. Notifications
  // live in the existing notifications table so they persist across
  // refreshes. The exact message text is used as a duplicate guard.
  const notifyAdmins = async (claimant, claimReason) => {
    try {
      const { data: report } = await supabase
        .from('found_reports')
        .select('item_name')
        .eq('id', reportId)
        .maybeSingle()

      const itemName = report?.item_name || 'an item'
      const claimantName =
        claimant.user_metadata?.full_name || claimant.email || 'A user'

      const title = 'New claim submitted'
      const notificationMessage =
        `${claimantName} submitted a claim for "${itemName}". ` +
        `Reason: "${claimReason}"`

      const { data: admins, error: adminsError } = await supabase
        .from('admin_users')
        .select('user_id')

      if (adminsError || !admins || admins.length === 0) {
        return
      }

      for (const admin of admins) {
        const { data: existing } = await supabase
          .from('notifications')
          .select('id')
          .eq('user_id', admin.user_id)
          .eq('title', title)
          .eq('message', notificationMessage)
          .maybeSingle()

        if (existing) continue

        await supabase.from('notifications').insert({
          user_id: admin.user_id,
          title,
          message: notificationMessage,
          item_name: itemName
        })
      }
    } catch (err) {
      // A notification failure must never block the claim itself.
      console.error('Could not notify administrators:', err)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    if (!selectedLostReport) {
      setMessage('Please select the lost report that matches this item.')
      return
    }

    setLoading(true)

    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      setMessage('Please log in again before submitting.')
      setLoading(false)
      return
    }

    const { error } = await supabase
      .from('claims')
      .insert({
        found_report_id: reportId,
        lost_report_id: selectedLostReport,
        claimant_id: user.id,
        claim_reason: reason
      })

    setLoading(false)

    if (error) {
      setMessage('Error: ' + error.message)
    } else {
      await notifyAdmins(user, reason)
      setMessage('Claim submitted successfully! Await admin verification.')
      setReason('')
      setSelectedLostReport('')
    }
  }

  return (
    <div className="claim-overlay" role="dialog" aria-modal="true">
      <div className="claim-form card rise">
        <div className="claim-form-head">
          <h2>Claim This Item</h2>
          <button
            type="button"
            className="claim-close"
            onClick={onClose}
            aria-label="Close claim form"
          >
            ×
          </button>
        </div>

        <p className="claim-form-sub">
          Select the lost report that matches this found item and
          explain why you believe it belongs to you.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="lost-report">
              Which of your lost reports matches this item?
            </label>

            {fetchingReports ? (
              <p>Loading your lost reports...</p>
            ) : lostReports.length === 0 ? (
              <p>You don't have any open lost reports. Submit a lost report first to link it to this claim.</p>
            ) : (
              <select
                id="lost-report"
                value={selectedLostReport}
                onChange={(e) => setSelectedLostReport(e.target.value)}
                required
              >
                <option value="">Select your lost report</option>
                {lostReports.map((report) => (
                  <option key={report.id} value={report.id}>
                    {report.item_name} — {report.category}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="field">
            <label htmlFor="claim-reason">
              Why do you believe this item belongs to you?
            </label>

            <textarea
              id="claim-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe identifying details to help verify your ownership…"
              required
              minLength={10}
            />
          </div>

          <div className="claim-form-actions">
            <button
              className="btn btn-primary"
              type="submit"
              disabled={loading || fetchingReports || lostReports.length === 0}
            >
              {loading ? 'Submitting…' : 'Submit Claim'}
            </button>

            <button
              className="btn btn-ghost"
              type="button"
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </form>

        {message && (
          <div
            className={`alert ${
              message.startsWith('Error') ||
              message.startsWith('Could not') ||
              message.startsWith('Please')
                ? 'alert-error'
                : 'alert-success'
            }`}
          >
            {message}
          </div>
        )}
      </div>
    </div>
  )
}

export default ClaimItem
