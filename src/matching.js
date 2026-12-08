// Words that should not count as meaningful matches
const stopWords = [
  'the', 'with', 'and', 'has', 'have', 'for',
  'was', 'is', 'are', 'a', 'an', 'in', 'on',
  'of', 'to', 'it', 'my', 'its', 'near',
  'small', 'large'
]

// Convert text into meaningful keywords
export function getKeywords(text) {
  return (text || '')
    .toLowerCase()
    .split(/\W+/)
    .filter(word => word.length > 2 && !stopWords.includes(word))
}

// Calculate match score
export function getMatchDetails(lost, found) {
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
