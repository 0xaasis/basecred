/**
 * BaseCred Scoring System - Onchain Activity Only
 * 
 * Philosophy: Measure builder behavior through onchain participation
 * NOT based on capital/wealth
 * 
 * Three metrics:
 * 1. Tx Activity - normalized transaction count (0-40 points)
 * 2. History Depth - time range of activity (0-35 points)
 * 3. Consistency - how spread out txs are (0-25 points)
 * 
 * Final score = Activity + History + Consistency (capped at 100)
 */

export interface ScoreBreakdown {
  txActivityScore: number
  historyDepthScore: number
  consistencyScore: number
  totalScore: number
}

/**
 * Calculate Tx Activity Score (max 40 points)
 * Based on transaction count with realistic brackets
 * 
 * 0–20 tx → low score (5-15 points)
 * 20–200 tx → medium score (15-30 points)
 * 200+ tx → strong signal (30-40 points)
 */
function calculateTxActivityScore(txCount: number): number {
  const tx = Math.max(0, Number(txCount) || 0)

  if (tx === 0) return 0
  if (tx <= 5) return 5
  if (tx <= 20) return 12
  if (tx <= 50) return 18
  if (tx <= 100) return 24
  if (tx <= 200) return 30
  if (tx <= 500) return 35
  return 40
}

/**
 * Calculate History Depth Score (max 35 points)
 * Based on time span of wallet activity (in blocks)
 * Base ~12 second block time: 7200 blocks ≈ 1 day
 * 
 * < 1 week → 5 points
 * 1 week - 1 month → 12 points
 * 1 month - 3 months → 18 points
 * 3 months - 6 months → 24 points
 * 6 months - 1 year → 30 points
 * 1+ year → 35 points
 */
function calculateHistoryDepthScore(blockRange: number): number {
  const BLOCKS_PER_DAY = 7200
  const daysActive = blockRange / BLOCKS_PER_DAY

  if (daysActive < 7) return 5
  if (daysActive < 30) return 12
  if (daysActive < 90) return 18
  if (daysActive < 180) return 24
  if (daysActive < 365) return 30
  return 35
}

/**
 * Calculate Consistency Score (max 25 points)
 * Rewards spread-out activity over spam/clustering
 * 
 * Based on ratio of: blockRange / txCount
 * Higher ratio = more spread out = higher score
 * 
 * Ratio interpretation (blocks per tx):
 * < 10 blocks/tx → clustered/spam (5 points)
 * 10-50 blocks/tx → somewhat consistent (10 points)
 * 50-200 blocks/tx → good spread (15 points)
 * 200-500 blocks/tx → excellent consistency (20 points)
 * 500+ blocks/tx → exceptional consistency (25 points)
 */
function calculateConsistencyScore(blockRange: number, txCount: number): number {
  if (txCount === 0) return 0
  
  const blocksPerTx = blockRange / Math.max(1, txCount)

  if (blocksPerTx < 10) return 5
  if (blocksPerTx < 50) return 10
  if (blocksPerTx < 200) return 15
  if (blocksPerTx < 500) return 20
  return 25
}

/**
 * Calculate onchain behavior score (activity-only model)
 */
export function calculateBaseCreditScore(
  txCount: number,
  _ethBalance: number, // Ignored - not part of score
  blockRange: number = 0
): number {
  const breakdown = calculateScoreBreakdown(txCount, blockRange)
  return breakdown.totalScore
}

/**
 * Get detailed score breakdown with three components
 */
export function calculateScoreBreakdown(
  txCount: number,
  blockRange: number = 0
): ScoreBreakdown {
  const txActivityScore = calculateTxActivityScore(txCount)
  const historyDepthScore = calculateHistoryDepthScore(blockRange)
  const consistencyScore = calculateConsistencyScore(blockRange, txCount)

  // Sum all scores, cap at 100
  const totalScore = Math.min(100, txActivityScore + historyDepthScore + consistencyScore)

  return {
    txActivityScore,
    historyDepthScore,
    consistencyScore,
    totalScore,
  }
}

/**
 * Assign badge based on total score
 */
export interface BadgeInfo {
  badge: string
  emoji: string
  description: string
}

export function getBadge(score: number): BadgeInfo {
  if (score >= 81) {
    return {
      badge: "Base OG",
      emoji: "👑",
      description: "Legendary onchain contributor",
    }
  }
  if (score >= 61) {
    return {
      badge: "Base Power User",
      emoji: "⚡",
      description: "Established participant in Base",
    }
  }
  if (score >= 41) {
    return {
      badge: "Active Builder",
      emoji: "🛠️",
      description: "Consistent onchain presence",
    }
  }
  if (score >= 21) {
    return {
      badge: "Growing Participant",
      emoji: "📈",
      description: "Building on Base",
    }
  }
  return {
    badge: "New on Base",
    emoji: "🌱",
    description: "Just starting your Base journey",
  }
}

