
import { useState } from 'react'
import { supabase } from './supabase'
import './ReportFound.css'

function ReportFound() {
  const [itemName, setItemName] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [dateFound, setDateFound] = useState('')
  const [locationFound, setLocationFound] = useState('')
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
      .from('found_reports')
      .insert({
        user_id: user.id,
        item_name: itemName,
        category,
        description,
        date_found: dateFound,
        location_found: locationFound
      })

    setLoading(false)

    if (error) {
      setMessage('Error: ' + error.message)
    } else {
      setMessage('Found item report submitted successfully!')
      setItemName('')
      setCategory('')
      setDescription('')
      setDateFound('')
      setLocationFound('')
    }
  }

  return (
    <div className="report-page">
      <div className="report-card">
        <h1>Report a Found Item</h1>
        <p>Help someone recover an item you've found.</p>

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

          <label>Date Found</label>
          <input
            type="date"
            value={dateFound}
            onChange={(e) => setDateFound(e.target.value)}
            required
          />

          <label>Location Found</label>
          <input
            type="text"
            placeholder="e.g. Library, Block A"
            value={locationFound}
            onChange={(e) => setLocationFound(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Found Report'}
          </button>
        </form>

        {message && <p>{message}</p>}

        <a href="/dashboard">Back to Dashboard</a>
      </div>
    </div>
  )
}

export default ReportFound