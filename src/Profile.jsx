
import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import './Profile.css'

function Profile() {
  const [user, setUser] = useState(null)
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState('student')

  const [profile, setProfile] = useState({
    institution: '',
    department: '',
    year_of_study: '',
    designation: '',
    contact_number: ''
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')

  useEffect(() => {
    const loadProfile = async () => {
      const { data, error } = await supabase.auth.getUser()

      if (error || !data.user) {
        setMessage('Unable to load your profile. Please log in again.')
        setMessageType('error')
        setLoading(false)
        return
      }

      const currentUser = data.user
      const userRole = currentUser.user_metadata?.role || 'student'

      setUser(currentUser)
      setFullName(currentUser.user_metadata?.full_name || '')
      setRole(userRole.toLowerCase())

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('institution, department, year_of_study, designation, contact_number')
        .eq('id', currentUser.id)
        .maybeSingle()

      if (profileError) {
        setMessage('Unable to load additional profile details.')
        setMessageType('error')
      } else if (profileData) {
        setProfile({
          institution: profileData.institution || '',
          department: profileData.department || '',
          year_of_study: profileData.year_of_study || '',
          designation: profileData.designation || '',
          contact_number: profileData.contact_number || ''
        })
      }

      setLoading(false)
    }

    loadProfile()
  }, [])

  const handleProfileChange = (e) => {
    const { name, value } = e.target

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setMessage('')

    const trimmedName = fullName.trim()

    if (!trimmedName) {
      setMessage('Please enter your full name.')
      setMessageType('error')
      return
    }

    if (profile.contact_number.trim().length > 20) {
      setMessage('Contact number must not exceed 20 characters.')
      setMessageType('error')
      return
    }

    setSaving(true)

    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        institution: profile.institution.trim() || null,
        department: profile.department.trim() || null,
        year_of_study: role === 'student'
          ? profile.year_of_study || null
          : null,
        designation: role === 'staff'
          ? profile.designation.trim() || null
          : null,
        contact_number: profile.contact_number.trim() || null,
        updated_at: new Date().toISOString()
      })

    if (profileError) {
      setSaving(false)
      setMessage('Unable to save additional details: ' + profileError.message)
      setMessageType('error')
      return
    }

    const { data, error: authError } = await supabase.auth.updateUser({
      data: {
        ...user.user_metadata,
        full_name: trimmedName
      }
    })

    setSaving(false)

    if (authError) {
      setMessage('Additional details were saved, but your name could not be updated: ' + authError.message)
      setMessageType('error')
      return
    }

    setUser(data.user)
    setFullName(data.user.user_metadata?.full_name || trimmedName)
    setMessage('Your profile has been updated successfully.')
    setMessageType('success')
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  if (loading) {
    return <div className="page-loading">Loading your profile…</div>
  }

  if (!user) {
    return (
      <div className="profile-page">
        <div className="profile-container">
          <p className="profile-message error">{message}</p>
          <a href="/login" className="btn btn-primary">Go to Login</a>
        </div>
      </div>
    )
  }

  const displayRole = role.charAt(0).toUpperCase() + role.slice(1)
  const initial = (fullName || 'U').charAt(0).toUpperCase()

  return (
    <div className="profile-page">
      <nav className="profile-nav">
        <a href="/" className="brand">
          <span className="brand-mark">◈</span>
          Find<span>It</span>
        </a>

        <div className="profile-nav-actions">
          <a href="/" className="btn btn-secondary">Dashboard</a>
          <button className="btn btn-ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <main className="profile-container">
        <div className="profile-heading">
          <p className="eyebrow">YOUR ACCOUNT</p>
          <h1>My Profile</h1>
          <p>View and manage your FindIt account details.</p>
        </div>

        <section className="profile-panel">
          <div className="profile-panel-header">
            <div className="profile-large-avatar">{initial}</div>
            <div>
              <h2>{fullName || 'FindIt User'}</h2>
              <p>{user.email}</p>
            </div>
          </div>

          <form onSubmit={handleSave}>
            <h3 className="profile-section-title">Basic Information</h3>

            <div className="profile-form-field">
              <label htmlFor="profile-name">Full Name</label>
              <input
                id="profile-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                maxLength={100}
                required
              />
            </div>

            <div className="profile-form-field">
              <label htmlFor="profile-email">Email Address</label>
              <input
                id="profile-email"
                type="email"
                value={user.email || ''}
                readOnly
              />
              <small>Email is managed through your authentication account.</small>
            </div>

            <div className="profile-form-field">
              <label htmlFor="profile-role">Account Type</label>
              <input
                id="profile-role"
                type="text"
                value={displayRole}
                readOnly
              />
            </div>

            <h3 className="profile-section-title">Additional Information</h3>

            <div className="profile-form-field">
              <label htmlFor="profile-institution">Institution / College</label>
              <input
                id="profile-institution"
                name="institution"
                type="text"
                value={profile.institution}
                onChange={handleProfileChange}
                placeholder="Enter your institution name"
                maxLength={150}
              />
            </div>

            <div className="profile-form-field">
              <label htmlFor="profile-department">Department</label>
              <input
                id="profile-department"
                name="department"
                type="text"
                value={profile.department}
                onChange={handleProfileChange}
                placeholder="e.g. Computer Science and Engineering"
                maxLength={100}
              />
            </div>

            {role === 'student' && (
              <div className="profile-form-field">
                <label htmlFor="profile-year">Year of Study</label>
                <select
                  id="profile-year"
                  name="year_of_study"
                  value={profile.year_of_study}
                  onChange={handleProfileChange}
                >
                  <option value="">Select your year</option>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            )}

            {role === 'staff' && (
              <div className="profile-form-field">
                <label htmlFor="profile-designation">Designation</label>
                <input
                  id="profile-designation"
                  name="designation"
                  type="text"
                  value={profile.designation}
                  onChange={handleProfileChange}
                  placeholder="e.g. Professor, Lecturer"
                  maxLength={100}
                />
              </div>
            )}

            <div className="profile-form-field">
              <label htmlFor="profile-contact">Contact Number (Optional)</label>
              <input
                id="profile-contact"
                name="contact_number"
                type="tel"
                value={profile.contact_number}
                onChange={handleProfileChange}
                placeholder="Enter your contact number"
                maxLength={20}
              />
              <small>Optional. This information is not displayed on public reports.</small>
            </div>

            {message && (
              <div
                className={`profile-message ${messageType}`}
                role="status"
                aria-live="polite"
              >
                {message}
              </div>
            )}

            <div className="profile-form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <a href="/" className="btn btn-secondary">
                Cancel
              </a>
            </div>
          </form>
        </section>
      </main>
    </div>
  )
}

export default Profile
