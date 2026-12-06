
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import ClaimItem from './ClaimItem'
import './BrowseReports.css'

// Words that should not count as meaningful matches
const stopWords = [
  'the', 'with', 'and', 'has', 'have', 'for',
  'was', 'is', 'are', 'a', 'an', 'in', 'on',
  'of', 'to', 'it', 'my', 'its', 'near',
  'small', 'large'
]

// Convert text into meaningful keywords
function getKeywords(text) {
  return (text || '')
    .toLowerCase()
    .split(/\W+/)
    .filter(word => word.length > 2 && !stopWords.includes(word))
}

// Calculate match score
function getMatchDetails(lost, found) {
  let score = 0
  const reasons = []

  const lostCategory = (lost.category || '').toLowerCase()
  const foundCategory = (found.category || '').toLowerCase()

  const sameCategory = lostCategory === foundCategory

  if (sameCategory) {
    score += 4
    reasons.push('Same category')
  } else {
    score -= 3
  }

  const lostNameWords = getKeywords(lost.item_name)
  const foundNameWords = getKeywords(found.item_name)

  const commonNameWords = lostNameWords.filter(
    word => foundNameWords.includes(word)
  )

  if (commonNameWords.length > 0) {
    score += Math.min(commonNameWords.length * 3, 6)
    reasons.push(
      'Matching item keywords: ' + commonNameWords.join(', ')
    )
  }

  const lostDescriptionWords = getKeywords(lost.description)
  const foundDescriptionWords = getKeywords(found.description)

  const commonDescriptionWords = [
    ...new Set(lostDescriptionWords)
  ].filter(word => foundDescriptionWords.includes(word))

  if (commonDescriptionWords.length > 0) {
    score += Math.min(commonDescriptionWords.length, 2)
    reasons.push(
      'Similar description keywords: ' +
      commonDescriptionWords.join(', ')
    )
  }

  const lostLocation = getKeywords(lost.location_lost).join(' ')
  const foundLocation = getKeywords(found.location_found).join(' ')

  if (
    lostLocation &&
    foundLocation &&
    (
      lostLocation.includes(foundLocation) ||
      foundLocation.includes(lostLocation)
    )
  ) {
    score += 2
    reasons.push('Similar location')
  }

  const strongNameMatch = commonNameWords.length >= 2

  const isPossibleMatch =
    score >= 5 &&
    (
      (sameCategory && commonNameWords.length >= 1) ||
      strongNameMatch
    )

  return { score, reasons, isPossibleMatch }
}

function formatDate(value) {
  if (!value) return 'N/A'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

function statusBadgeClass(status) {
  if (status === 'open') return 'badge badge-open'
  return 'badge badge-returned'
}

const categoryIcons = {
  'Electronics': '💻',
  'Books & Notes': '📚',
  'Bags & Wallets': '👜',
  'Accessories': '🧢',
  'Clothing': '👕',
  'Other': '📦'
}

function categoryIcon(category) {
  return categoryIcons[category] || '📦'
}

function BrowseReports() {
  const [lostReports, setLostReports] = useState([])
  const [foundReports, setFoundReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [error, setError] = useState('')
  const [currentUserId, setCurrentUserId] = useState(null)
  const [selectedReportId, setSelectedReportId] = useState(null)

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const { data: { user }, error: userError } =
          await supabase.auth.getUser()

        if (userError) throw userError

        setCurrentUserId(user?.id || null)

        const { data: lost, error: lostError } = await supabase
          .from('lost_reports')
          .select('*')
          .order('created_at', { ascending: false })

        if (lostError) throw lostError

        const { data: found, error: foundError } = await supabase
          .from('found_reports')
          .select('*')
          .order('created_at', { ascending: false })

        if (foundError) throw foundError

        setLostReports(lost || [])
        setFoundReports(found || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchReports()
  }, [])

  const matchesFilter = (item, locationField) =>
    `${item.item_name} ${item.category} ${item.description} ${item[locationField]}`
      .toLowerCase()
      .includes(search.toLowerCase()) &&
    (category === '' || item.category === category)

  const filteredLost = lostReports.filter(item =>
    matchesFilter(item, 'location_lost')
  )

  const filteredFound = foundReports.filter(item =>
    matchesFilter(item, 'location_found')
  )

  const possibleMatches = lostReports.flatMap(lost =>
    foundReports
      .filter(found => {
        if (lost.status !== 'open' || found.status !== 'open') {
          return false
        }

        return getMatchDetails(lost, found).isPossibleMatch
      })
      .map(found => ({
        lost,
        found,
        ...getMatchDetails(lost, found)
      }))
  ).sort((a, b) => b.score - a.score)

  if (loading) {
    return <div className="page-loading">Loading reports…</div>
  }

  const categories = [
    ...new Set(
      [...lostReports, ...foundReports]
        .map(item => item.category)
        .filter(Boolean)
    )
  ]

  const showLost = typeFilter === 'all' || typeFilter === 'lost'
  const showFound = typeFilter === 'all' || typeFilter === 'found'
  const hasFilters = search !== '' || category !== ''

  return (
    <div className="page browse-page">
      <nav className="app-nav">
        <a href="/" className="brand">
          <span className="brand-mark">◈</span>
          Find<span>It</span>
        </a>

        <div className="nav-side">
          <a href="/" className="btn btn-ghost">Dashboard</a>
        </div>
      </nav>

      {/* Hero header */}
      <header className="browse-hero">
        <div className="browse-hero-inner">
          <p className="browse-hero-eyebrow">CAMPUS LOST &amp; FOUND</p>
          <h1>Find What You&apos;ve Lost</h1>
          <p className="browse-hero-sub">
            Welcome to your campus lost &amp; found board. Search
            every reported item, browse possible matches and
            reclaim what belongs to you.
          </p>
        </div>
      </header>

      <main className="page-content browse-content">
        {/* Search and filters */}
        <div className="browse-controls card">
          <div className="browse-search">
            <span className="search-glyph" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <line x1="16.5" y1="16.5" x2="21" y2="21" />
              </svg>
            </span>

            <input
              className="search-box"
              type="text"
              placeholder="Search by item, category or location…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            className="category-filter"
            value={category}
            onChange={e => setCategory(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <div className="type-toggle" role="group" aria-label="Filter by report type">
            <button
              type="button"
              className={typeFilter === 'all' ? 'active' : ''}
              onClick={() => setTypeFilter('all')}
            >
              All
            </button>

            <button
              type="button"
              className={typeFilter === 'lost' ? 'active' : ''}
              onClick={() => setTypeFilter('lost')}
            >
              Lost
            </button>

            <button
              type="button"
              className={typeFilter === 'found' ? 'active' : ''}
              onClick={() => setTypeFilter('found')}
            >
              Found
            </button>
          </div>
        </div>

        {error && (
          <p className="alert alert-error">Error: {error}</p>
        )}

        {/* Lost Items */}
        {showLost && (
          <section className="browse-section">
            <h2>
              <span className="section-icon lost">🔎</span>
              Lost Items
              <span className="count-pill">{filteredLost.length}</span>
            </h2>

            <div className="report-grid">
              {filteredLost.map(item => (
                <div className="report-card" key={item.id}>
                  <div className="card-top">
                    <span className="card-cat-icon" aria-hidden="true">
                      {categoryIcon(item.category)}
                    </span>
                    <span className={statusBadgeClass(item.status)}>
                      {item.status}
                    </span>
                  </div>

                  <h3>{item.item_name}</h3>

                  <span className="report-label lost-label">Lost</span>

                  <p className="card-desc">{item.description}</p>

                  <div className="card-meta">
                    <p><span>Category</span>{item.category || 'N/A'}</p>
                    <p><span>Reported</span>{formatDate(item.date_lost)}</p>
                    <p><span>Location</span>{item.location_lost}</p>
                  </div>
                </div>
              ))}

              {filteredLost.length === 0 && (
                <div className="empty-state">
                  <span className="empty-icon">🔎</span>
                  <h4>
                    {hasFilters
                      ? 'No lost items match your search'
                      : 'No lost items yet'}
                  </h4>
                  <p>
                    {hasFilters
                      ? 'Try a different keyword or clear the category filter.'
                      : 'Be the first to report a lost item from your dashboard.'}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Found Items */}
        {showFound && (
          <section className="browse-section">
            <h2>
              <span className="section-icon found">🎁</span>
              Found Items
              <span className="count-pill">{filteredFound.length}</span>
            </h2>

            <div className="report-grid">
              {filteredFound.map(item => (
                <div className="report-card" key={item.id}>
                  <div className="card-top">
                    <span className="card-cat-icon" aria-hidden="true">
                      {categoryIcon(item.category)}
                    </span>
                    <span className={statusBadgeClass(item.status)}>
                      {item.status}
                    </span>
                  </div>

                  <h3>{item.item_name}</h3>

                  <span className="report-label found-label">Found</span>

                  <p className="card-desc">{item.description}</p>

                  <div className="card-meta">
                    <p><span>Category</span>{item.category || 'N/A'}</p>
                    <p><span>Reported</span>{formatDate(item.date_found)}</p>
                    <p><span>Location</span>{item.location_found}</p>
                  </div>

                  {item.status === 'open' &&
                    item.user_id !== currentUserId && (
                      <button
                        className="btn btn-primary card-btn"
                        type="button"
                        onClick={() => setSelectedReportId(item.id)}
                      >
                        Claim This Item
                      </button>
                    )}
                </div>
              ))}

              {filteredFound.length === 0 && (
                <div className="empty-state">
                  <span className="empty-icon">🎁</span>
                  <h4>
                    {hasFilters
                      ? 'No found items match your search'
                      : 'No found items yet'}
                  </h4>
                  <p>
                    {hasFilters
                      ? 'Try a different keyword or clear the category filter.'
                      : 'Found something on campus? Report it to help its owner.'}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Possible Matches - moved below the reports */}
        {typeFilter === 'all' && (
          <section className="browse-section">
            <h2>
              <span className="section-icon">✨</span>
              Possible Matches
              <span className="count-pill">{possibleMatches.length}</span>
            </h2>

            <p className="section-sub">
              FindIt compares lost and found reports to suggest
              potentially matching items.
            </p>

            {possibleMatches.length > 0 ? (
              <div className="report-grid">
                {possibleMatches.map(match => (
                  <div
                    className="match-card"
                    key={`${match.lost.id}-${match.found.id}`}
                  >
                    <div className="match-header">
                      <span className="report-label match-label">
                        ✦ Possible Match
                      </span>
                      <span className="match-score">{match.score} pts</span>
                    </div>

                    <h3>
                      {match.lost.item_name}
                      <span className="match-arrow"> ↔ </span>
                      {match.found.item_name}
                    </h3>

                    <div className="match-pair">
                      <div className="match-pair-side">
                        <span className="badge badge-lost">Lost</span>
                        <p>{match.lost.item_name}</p>
                        <p className="pair-meta">
                          📍 {match.lost.location_lost}
                        </p>
                      </div>

                      <div className="match-pair-side">
                        <span className="badge badge-found">Found</span>
                        <p>{match.found.item_name}</p>
                        <p className="pair-meta">
                          📍 {match.found.location_found}
                        </p>
                      </div>
                    </div>

                    <div className="match-reasons">
                      <strong>Why it matched</strong>
                      <ul>
                        {match.reasons.map((reason, index) => (
                          <li key={index}>{reason}</li>
                        ))}
                      </ul>
                    </div>

                    <p className="match-note">
                      Automatic suggestion — not confirmation that the
                      items are the same.
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="section-sub">
                No possible matches yet. Suggestions will appear here
                when a lost report closely matches a found item.
              </p>
            )}
          </section>
        )}

        {/* Claim Form */}
        {selectedReportId && (
          <ClaimItem
            reportId={selectedReportId}
            onClose={() => setSelectedReportId(null)}
          />
        )}
      </main>
    </div>
  )
}

export default BrowseReports