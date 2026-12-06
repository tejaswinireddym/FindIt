
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

function ClaimItem({ reportId, onClose }) {
  const [reason, setReason] = useState('')
  const [lostReports, setLostReports] = useState([])
  const [selectedLostReport, setSelectedLostReport] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetchingReports, setFetchingReports] = useState(true)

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
