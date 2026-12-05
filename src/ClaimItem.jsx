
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
    <div className="claim-form">
      <h2>Claim This Item</h2>

      <form onSubmit={handleSubmit}>
        <label>Why do you believe this item belongs to you?</label>

        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Describe identifying details to help verify your ownership..."
          required
          minLength={10}
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Claim'}
        </button>

        <button type="button" onClick={onClose}>
          Cancel
        </button>
      </form>

      {message && <p>{message}</p>}
    </div>
  )
}

export default ClaimItem
