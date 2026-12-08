
import { useState } from 'react'
import { supabase } from './supabase'
import './ReportLost.css'

function ReportLost() {
  const [itemName, setItemName] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [dateLost, setDateLost] = useState('')
  const [locationLost, setLocationLost] = useState('')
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
      .from('lost_reports')
      .insert({
        user_id: user.id,
        item_name: itemName,
        category: category,
        description: description,
        date_lost: dateLost,
        location_lost: locationLost
      })

    setLoading(false)

    if (error) {
      setMessage('Error: ' + error.message)
    } else {
      setMessage('Lost item report submitted successfully!')

      setItemName('')
      setCategory('')
      setDescription('')
      setDateLost('')
      setLocationLost('')
    }
  }

  return (
    <div className="report-page">
      <div className="report-card card rise">
        <div className="report-icon">🔎</div>
        <h1>Report a Lost Item</h1>
        <p>Tell us about the item you&apos;ve lost on campus.</p>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="lost-name">Item Name</label>
            <input
              id="lost-name"
              type="text"
              placeholder="e.g. Black Wallet"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="lost-category">Category</label>
            <select
              id="lost-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              <option value="">Select a category</option>
              <option>Electronics</option>
              <option>Books &amp; Notes</option>
              <option>Bags &amp; Wallets</option>
              <option>Accessories</option>
              <option>Clothing</option>
              <option>Other</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="lost-description">Description</label>
            <textarea
              id="lost-description"
              placeholder="Describe the item — colour, brand, distinguishing marks…"
              rows="4"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="lost-date">Date Lost</label>
              <input
                id="lost-date"
                type="date"
                value={dateLost}
                onChange={(e) => setDateLost(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="lost-location">Location Lost</label>
              <input
                id="lost-location"
                type="text"
                placeholder="e.g. Library, Block A"
                value={locationLost}
                onChange={(e) => setLocationLost(e.target.value)}
                required
              />
            </div>
          </div>

          {message && (
            <div
              className={`alert ${
                message.startsWith('Error') ? 'alert-error' : 'alert-success'
              }`}
            >
              {message}
            </div>
          )}

          <button className="btn btn-primary report-submit" type="submit" disabled={loading}>
            {loading ? 'Submitting…' : 'Submit Lost Report'}
          </button>
        </form>

        <a href="/" className="report-back">← Back to Dashboard</a>
      </div>
    </div>
  )
}

export default ReportLost