
import { useState } from 'react'
import { supabase } from './supabase'

function ClaimItem({ reportId, onClose }) {
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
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
        claimant_id: user.id,
        claim_reason: reason
      })

    setLoading(false)

    if (error) {
      setMessage('Error: ' + error.message)
    } else {
      setMessage('Claim submitted successfully! Await admin verification.')
      setReason('')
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
          Tell the admins why this item belongs to you. Verified
          claims are approved securely.
        </p>

        <form onSubmit={handleSubmit}>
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
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Submitting…' : 'Submit Claim'}
            </button>

            <button className="btn btn-ghost" type="button" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>

        {message && (
          <div
            className={`alert ${
              message.startsWith('Error') ? 'alert-error' : 'alert-success'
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
