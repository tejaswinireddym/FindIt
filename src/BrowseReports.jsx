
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

function BrowseReports() {
  const [lostReports, setLostReports] = useState([])
  const [foundReports, setFoundReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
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

  // Search lost reports
  const filteredLost = lostReports.filter((item) =>
    `${item.item_name} ${item.category} ${item.description} ${item.location_lost}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  // Search found reports
  const filteredFound = foundReports.filter((item) =>
    `${item.item_name} ${item.category} ${item.description} ${item.location_found}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  // Generate possible matches
  const possibleMatches = lostReports.flatMap((lost) =>
    foundReports
      .filter((found) => {
        if (lost.status !== 'open' || found.status !== 'open') {
          return false
        }

        return getMatchDetails(lost, found).isPossibleMatch
      })
      .map((found) => ({
        lost,
        found,
        ...getMatchDetails(lost, found)
      }))
  ).sort((a, b) => b.score - a.score)

  if (loading) {
    return <p>Loading reports...</p>
  }

  return (
    <div className="browse-page">
      <nav className="browse-nav">
        <h2>Find<span>It</span></h2>
        <a href="/">Dashboard</a>
      </nav>

      <main className="browse-content">
        <h1>Browse Lost & Found Reports</h1>
        <p>Search through items reported across your campus.</p>

        <input
          className="search-box"
          type="text"
          placeholder="Search by item, category or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {error && (
          <p className="error-message">Error: {error}</p>
        )}

        {/* Possible Matches */}
        <section>
          <h2>✨ Possible Matches ({possibleMatches.length})</h2>

          <p>
            FindIt compares lost and found reports to suggest
            potentially matching items.
          </p>

          <div className="report-grid">
            {possibleMatches.map((match) => (
              <div
                className="browse-card match-card"
                key={`${match.lost.id}-${match.found.id}`}
              >
                <span className="report-label found-label">
                  POSSIBLE MATCH
                </span>

                <h3>
                  {match.lost.item_name} ↔ {match.found.item_name}
                </h3>

                <p>
                  <strong>Match score:</strong> {match.score} points
                </p>

                <p>
                  <strong>Lost item:</strong> {match.lost.item_name}
                </p>

                <p>
                  <strong>Lost location:</strong> {match.lost.location_lost}
                </p>

                <p>
                  <strong>Found item:</strong> {match.found.item_name}
                </p>

                <p>
                  <strong>Found location:</strong> {match.found.location_found}
                </p>

                <p><strong>Why it matched:</strong></p>

                <ul>
                  {match.reasons.map((reason, index) => (
                    <li key={index}>{reason}</li>
                  ))}
                </ul>

                <p>
                  <strong>Note:</strong> This is an automatic suggestion,
                  not confirmation that the items are the same.
                </p>
              </div>
            ))}

            {possibleMatches.length === 0 && (
              <p>No strong possible matches found yet.</p>
            )}
          </div>
        </section>

        {/* Lost Items */}
        <section>
          <h2>Lost Items ({filteredLost.length})</h2>

          <div className="report-grid">
            {filteredLost.map((item) => (
              <div className="browse-card" key={item.id}>
                <span className="report-label lost-label">LOST</span>
                <h3>{item.item_name}</h3>
                <p><strong>Category:</strong> {item.category}</p>
                <p><strong>Description:</strong> {item.description}</p>
                <p><strong>Date:</strong> {item.date_lost}</p>
                <p><strong>Location:</strong> {item.location_lost}</p>
                <p><strong>Status:</strong> {item.status}</p>
              </div>
            ))}

            {filteredLost.length === 0 && (
              <p>No lost items found.</p>
            )}
          </div>
        </section>

        {/* Found Items */}
        <section>
          <h2>Found Items ({filteredFound.length})</h2>

          <div className="report-grid">
            {filteredFound.map((item) => (
              <div className="browse-card" key={item.id}>
                <span className="report-label found-label">FOUND</span>
                <h3>{item.item_name}</h3>
                <p><strong>Category:</strong> {item.category}</p>
                <p><strong>Description:</strong> {item.description}</p>
                <p><strong>Date:</strong> {item.date_found}</p>
                <p><strong>Location:</strong> {item.location_found}</p>
                <p><strong>Status:</strong> {item.status}</p>

                {item.status === 'open' &&
                  item.user_id !== currentUserId && (
                    <button
                      type="button"
                      onClick={() => setSelectedReportId(item.id)}
                    >
                      Claim This Item
                    </button>
                  )}
              </div>
            ))}

            {filteredFound.length === 0 && (
              <p>No found items found.</p>
            )}
          </div>
        </section>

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
