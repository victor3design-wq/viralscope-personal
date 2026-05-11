// ============================================================
// ViralScope Personal — Local JSON storage
// Saves searches and niches to .viralscope/ folder
// No database needed — works completely offline
// ============================================================

import fs   from 'fs'
import path from 'path'
import type { SearchResult, Niche } from '@/types'

const DATA_DIR = path.join(process.cwd(), '.viralscope')

function ensure(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

function readJson<T>(file: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8')) as T
  } catch {
    return fallback
  }
}

function writeJson(file: string, data: unknown) {
  ensure(DATA_DIR)
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8')
}

// ── Searches ──────────────────────────────────────────────────

const SEARCHES_FILE = path.join(DATA_DIR, 'searches.json')

export function saveSearch(result: SearchResult): void {
  const history = readJson<SearchResult[]>(SEARCHES_FILE, [])
  // Keep last 100 searches, newest first
  const updated = [result, ...history.filter(s => s.keyword !== result.keyword || s.searchedAt !== result.searchedAt)].slice(0, 100)
  writeJson(SEARCHES_FILE, updated)
}

export function getSearchHistory(): SearchResult[] {
  return readJson<SearchResult[]>(SEARCHES_FILE, [])
}

export function getSearchById(searchedAt: string): SearchResult | undefined {
  return getSearchHistory().find(s => s.searchedAt === searchedAt)
}

export function deleteSearch(searchedAt: string): void {
  const history = getSearchHistory().filter(s => s.searchedAt !== searchedAt)
  writeJson(SEARCHES_FILE, history)
}

// ── Niches ────────────────────────────────────────────────────

const NICHES_FILE = path.join(DATA_DIR, 'niches.json')

export function getNiches(): Niche[] {
  return readJson<Niche[]>(NICHES_FILE, [])
}

export function saveNiche(niche: Niche): void {
  const niches  = getNiches()
  const existing = niches.findIndex(n => n.id === niche.id)
  if (existing >= 0) niches[existing] = niche
  else niches.push(niche)
  writeJson(NICHES_FILE, niches)
}

export function deleteNiche(id: string): void {
  writeJson(NICHES_FILE, getNiches().filter(n => n.id !== id))
}
