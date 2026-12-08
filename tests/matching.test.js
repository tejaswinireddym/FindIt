
import test from 'node:test'
import assert from 'node:assert/strict'
import { getKeywords, getMatchDetails } from '../src/matching.js'

test('getKeywords converts text to lowercase and removes common words', () => {
  const result = getKeywords('THE Red Bag AND Keys')

  assert.deepEqual(result, ['red', 'bag', 'keys'])
})

test('same category and a common item name produce a possible match', () => {
  const lost = {
    category: 'Electronics',
    item_name: 'Black Laptop',
    description: 'Laptop with a blue sticker',
    location: 'Library',
  }

  const found = {
    category: 'Electronics',
    item_name: 'Black Laptop',
    description: 'Laptop with a blue sticker',
    location: 'Library',
  }

  const result = getMatchDetails(lost, found)

  assert.equal(result.isPossibleMatch, true)
  assert.ok(result.score >= 5)
})

test('different categories with insufficient score do not produce a match', () => {
  const lost = {
    category: 'Books',
    item_name: 'Red Notebook',
    description: '',
    location: 'Library',
  }

  const found = {
    category: 'Electronics',
    item_name: 'Red Notebook',
    description: '',
    location: 'Library',
  }

  const result = getMatchDetails(lost, found)

  assert.equal(result.isPossibleMatch, false)
})

test('matching descriptions alone do not satisfy the item-name requirement', () => {
  const lost = {
    category: 'Books',
    item_name: 'Blue Notebook',
    description: 'Contains important class notes',
    location: 'Library',
  }

  const found = {
    category: 'Books',
    item_name: 'Black Folder',
    description: 'Contains important class notes',
    location: 'Library',
  }

  const result = getMatchDetails(lost, found)

  assert.equal(result.isPossibleMatch, false)
})
