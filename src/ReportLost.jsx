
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
      <div className="report-card">
        <h1>Report a Lost Item</h1>
        <p>Tell us about the item you've lost on campus.</p>

        <form onSubmit={handleSubmit}>
          <label>Item Name</label>
          <input
            type="text"
            placeholder="e.g. Black Wallet"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            required
          />

          <label>Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          >
            <option value="">Select a category</option>
            <option>Electronics</option>
            <option>Books & Notes</option>
            <option>Bags & Wallets</option>
            <option>Accessories</option>
            <option>Clothing</option>
            <option>Other</option>
          </select>

          <label>Description</label>
          <textarea
            placeholder="Describe the item..."
            rows="4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <label>Date Lost</label>
          <input
            type="date"
            value={dateLost}
            onChange={(e) => setDateLost(e.target.value)}
            required
          />

          <label>Location Lost</label>
          <input
            type="text"
            placeholder="e.g. Library, Block A"
            value={locationLost}
            onChange={(e) => setLocationLost(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Lost Report'}
          </button>
        </form>

        {message && <p>{message}</p>}

        <a href="/dashboard">Back to Dashboard</a>
      </div>
    </div>
  )
}

export default ReportLost