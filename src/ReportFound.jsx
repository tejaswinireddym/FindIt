
import { useState } from 'react'
import { supabase } from './supabase'
import './ReportFound.css'

function ReportFound() {
  const [itemName, setItemName] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [dateFound, setDateFound] = useState('')
  const [locationFound, setLocationFound] = useState('')
  const [collectionLocation, setCollectionLocation] = useState('')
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
        location_found: locationFound,
        collection_location: collectionLocation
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
      setCollectionLocation('')
    }
  }

  return (
    <div className="report-page">
      <div className="report-card card rise">
        <div className="report-icon">📦</div>
        <h1>Report a Found Item</h1>
        <p>Help someone recover an item you&apos;ve found.</p>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="found-name">Item Name</label>
            <input
              id="found-name"
              type="text"
              placeholder="e.g. Black Wallet"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="found-category">Category</label>
            <select
              id="found-category"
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
            <label htmlFor="found-description">Description</label>
            <textarea
              id="found-description"
              placeholder="Describe the item — colour, brand, distinguishing marks…"
              rows="4"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="found-date">Date Found</label>
              <input
                id="found-date"
                type="date"
                value={dateFound}
                onChange={(e) => setDateFound(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="found-location">Location Found</label>
              <input
                id="found-location"
                type="text"
                placeholder="e.g. Library, Block A"
                value={locationFound}
                onChange={(e) => setLocationFound(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="collection-location">
              Current Collection Location
            </label>
            <input
              id="collection-location"
              type="text"
              placeholder="e.g. College Security Office"
              value={collectionLocation}
              onChange={(e) => setCollectionLocation(e.target.value)}
              required
            />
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

          <button
            className="btn btn-primary report-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Submitting…' : 'Submit Found Report'}
          </button>
        </form>

        <a href="/" className="report-back">← Back to Dashboard</a>
      </div>
    </div>
  )
}

export default ReportFound