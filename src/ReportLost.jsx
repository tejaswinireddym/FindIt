
import { useState } from 'react'
import { supabase } from './supabase'
import './ReportLost.css'

function ReportLost() {
  const [itemName, setItemName] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [dateLost, setDateLost] = useState('')
  const [locationLost, setLocationLost] = useState('')
  const [selectedImage, setSelectedImage] = useState(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    if (selectedImage) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

      if (!allowedTypes.includes(selectedImage.type)) {
        setMessage('Error: Please select a JPG, PNG, or WebP image.')
        return
      }

      if (selectedImage.size > 5 * 1024 * 1024) {
        setMessage('Error: Image size must be less than 5 MB.')
        return
      }
    }

    setLoading(true)

    let uploadedFilePath = null

    try {
      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser()

      if (userError || !user) {
        throw new Error('Please log in again before submitting.')
      }

      let imageUrl = null

      // Upload image if selected
      if (selectedImage) {
        const extension = selectedImage.name.split('.').pop().toLowerCase()

        uploadedFilePath =
          `${user.id}/${crypto.randomUUID()}.${extension}`

        const { error: uploadError } = await supabase.storage
          .from('item-images')
          .upload(uploadedFilePath, selectedImage, {
            cacheControl: '3600',
            upsert: false,
            contentType: selectedImage.type
          })

        if (uploadError) {
          throw uploadError
        }

        const { data } = supabase.storage
          .from('item-images')
          .getPublicUrl(uploadedFilePath)

        imageUrl = data.publicUrl
      }

      // Save lost report
      const { error: insertError } = await supabase
        .from('lost_reports')
        .insert({
          user_id: user.id,
          item_name: itemName,
          category: category,
          description: description,
          date_lost: dateLost,
          location_lost: locationLost,
          image_url: imageUrl
        })

      if (insertError) {
        throw insertError
      }

      setMessage('Lost item report submitted successfully!')

      setItemName('')
      setCategory('')
      setDescription('')
      setDateLost('')
      setLocationLost('')
      setSelectedImage(null)

      const imageInput = document.getElementById('lost-image')
      if (imageInput) imageInput.value = ''

    } catch (error) {
      console.error('Lost report submission error:', error)

      if (uploadedFilePath) {
        await supabase.storage
          .from('item-images')
          .remove([uploadedFilePath])
      }

      setMessage('Error: ' + (error.message || 'Something went wrong.'))
    } finally {
      setLoading(false)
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

          <div className="field">
            <label htmlFor="lost-image">
              Upload Item Image (Optional)
            </label>

            <input
              id="lost-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) =>
                setSelectedImage(e.target.files?.[0] || null)
              }
            />

            <small>JPG, PNG or WebP. Maximum size: 5 MB.</small>

            {selectedImage && (
              <p>Selected: {selectedImage.name}</p>
            )}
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
            {loading ? 'Submitting…' : 'Submit Lost Report'}
          </button>
        </form>

        <a href="/" className="report-back">
          ← Back to Dashboard
        </a>
      </div>
    </div>
  )
}

export default ReportLost
