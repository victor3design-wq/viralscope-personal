// ============================================================
// ViralScope Personal — Types
// ============================================================

export type OutlierCategory = 'normal' | 'interesting' | 'viral' | 'opportunity'

export interface VideoResult {
  youtubeId:         string
  title:             string
  description:       string
  thumbnailUrl:      string
  tags:              string[]
  channelId:         string
  channelTitle:      string
  channelSubs:       number
  channelAvgViews:   number
  viewCount:         number
  likeCount:         number
  commentCount:      number
  publishedAt:       string
  daysOld:           number
  duration:          string
  durationSeconds:   number
  viewsPerDay:       number
  viewsToSubsRatio:  number
  outlierScore:      number
  outlierCategory:   OutlierCategory
  isOpportunity:     boolean
  language?:         string
}

export interface SearchFilters {
  keyword:           string
  language?:         string
  country?:          string
  publishedAfter?:   string
  minViews?:         number
  maxChannelSubs?:   number
  minOutlierScore?:  number
  minDurationSecs?:  number
  maxDurationSecs?:  number
  orderBy?:          'outlierScore' | 'viewCount' | 'viewsPerDay' | 'publishedAt'
  maxResults?:       number
}

export interface SearchResult {
  keyword:       string
  videos:        VideoResult[]
  opportunities: number
  viralCount:    number
  avgOutlier:    number
  searchedAt:    string
}

export interface VideoAnalysis {
  whyItWorked:      string
  hookType:         string
  titleStructure:   string
  mainPromise:      string
  dominantEmotion:  string
  targetAudience:   string
  replicableFormat: string
  similarIdeas:     string[]
  opportunityScore: number
}

export interface GeneratedIdeas {
  videoIdeas:          string[]
  titleAlternatives:   string[]
  hooks:               string[]
  storytellingAngles:  string[]
  shortsFormats:       string[]
  longVideoFormats:    string[]
}

export interface GeneratedTitles {
  titles: string[]
  hooks:  string[]
}

export interface ThumbnailAnalysis {
  visualDescription: string
  patternUsed:       string
  dominantColors:    string[]
  visualEmotion:     string
  textOverlay:       string
  composition:       string
  basePrompt:        string
  promptVariations:  string[]
}

export interface Niche {
  id:          string
  name:        string
  keywords:    string[]
  addedAt:     string
  lastSearch?: SearchResult
}

// Outlier score UI helpers
export const OUTLIER_STYLES: Record<OutlierCategory, { label: string; emoji: string; cls: string }> = {
  opportunity: { label: 'Oportunidad',  emoji: '🔥', cls: 'text-red-400 bg-red-500/10 border-red-500/20' },
  viral:       { label: 'Viral',        emoji: '⚡', cls: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  interesting: { label: 'Interesante',  emoji: '✅', cls: 'text-green-400 bg-green-500/10 border-green-500/20' },
  normal:      { label: 'Normal',       emoji: '•',  cls: 'text-zinc-500 bg-zinc-500/10 border-zinc-500/20' },
}

export function scoreCategory(s: number): OutlierCategory {
  if (s >= 10) return 'opportunity'
  if (s >= 3)  return 'viral'
  if (s >= 1)  return 'interesting'
  return 'normal'
}

export function fmtNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(0)}K`
  return String(n)
}

export function fmtDays(d: number): string {
  if (d < 7)   return `${d}d`
  if (d < 30)  return `${Math.round(d / 7)}sem`
  if (d < 365) return `${Math.round(d / 30)}mes`
  return `${Math.round(d / 365)}a`
}
