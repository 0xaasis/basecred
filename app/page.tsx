"use client"

import { useState, useEffect } from "react"
import { calculateBaseCreditScore, calculateScoreBreakdown, getBadge } from "./lib/calculateScore"

export default function Home() {
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any>(null)
  const [type, setType] = useState<"wallet" | "basename" | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [displayScore, setDisplayScore] = useState(0)

  async function handleCheck() {
    if (!input.trim()) {
      setError("Please enter a wallet address or Base name")
      return
    }

    setLoading(true)
    setData(null)
    setError(null)
    setDisplayScore(0)

    try {
      const res = await fetch("/api/onchain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: input.trim() }),
      })

      const json = await res.json()

      if (!res.ok) {
        let errorMsg = json?.error || "Failed to fetch onchain data"
        
        if (errorMsg.includes("resolution failed") || errorMsg.includes("not found")) {
          errorMsg = "Base name not found or could not be resolved"
        } else if (errorMsg.includes("No input")) {
          errorMsg = "Please enter a valid address or Base name"
        }
        
        setError(errorMsg)
        return
      }

      setType(json.type ?? null)
      setData(json)
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e)
      setError(message.includes("network") ? "Network error: Please check your connection" : message)
    } finally {
      setLoading(false)
    }
  }

  const score = data ? calculateBaseCreditScore(data.txCount || 0, 0, data.blockRange || 0) : 0

  // Count-up animation for score
  useEffect(() => {
    if (score === 0) {
      setDisplayScore(0)
      return
    }
    
    let current = 0
    const increment = Math.ceil(score / 30)
    const interval = setInterval(() => {
      current += increment
      if (current >= score) {
        setDisplayScore(score)
        clearInterval(interval)
      } else {
        setDisplayScore(current)
      }
    }, 20)
    
    return () => clearInterval(interval)
  }, [score])

  const breakdown = data ? calculateScoreBreakdown(data.txCount || 0, data.blockRange || 0) : null
  const badge = score > 0 ? getBadge(score) : null

  const handleShare = async () => {
    const shareText = `My BaseCred score is ${score} ${badge?.emoji || "🚀"} Check yours on BaseCred`
    try {
      await navigator.clipboard.writeText(shareText)
      alert("Copied to clipboard!")
    } catch {
      alert("Failed to copy to clipboard")
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{
      background: `
        /* Vignette overlay - darker edges, lighter center */
        radial-gradient(ellipse at center, rgba(15,23,42,0.4) 0%, rgba(15,23,42,0.95) 100%),
        /* Soft lighting gradient */
        linear-gradient(135deg, rgba(51,65,127,0.3) 0%, rgba(25,40,80,0.1) 50%, rgba(41,48,90,0.3) 100%),
        /* Far layer dots - very subtle, blurred */
        radial-gradient(circle, rgba(99,150,255,0.08) 2px, transparent 2px),
        /* Mid layer vertical bars - semi transparent */
        repeating-linear-gradient(90deg, transparent 0px, transparent 8px, rgba(59,130,246,0.04) 8px, rgba(59,130,246,0.04) 12px),
        /* Close layer vertical bars - more visible */
        repeating-linear-gradient(90deg, transparent 0px, transparent 16px, rgba(59,130,246,0.06) 16px, rgba(59,130,246,0.06) 18px),
        /* Dots pattern overlay */
        radial-gradient(circle, rgba(34,197,94,0.05) 1px, transparent 1px),
        /* Base deep indigo gradient */
        linear-gradient(180deg, #0c0e2f 0%, #1a1f3a 50%, #0f1119 100%)
      `,
      backgroundSize: `100% 100%, 100% 100%, 400px 400px, 100% 100%, 200% 200%, 300px 300px, 100% 100%`,
      backgroundPosition: `0 0, 0 0, 0 0, 0 0, 0 0, 50% 50%, 0 0`,
      backgroundAttachment: 'fixed',
    }}>
      {/* Dynamic accent glow that responds to center */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-blue-600/5 via-cyan-500/3 to-blue-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-l from-indigo-600/4 to-transparent rounded-full blur-2xl" />
      </div>

      {/* Subtle grain texture for premium feel */}
      <div className="absolute inset-0 opacity-[0.015] bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZmlsdGVyIGlkPSJub2lzZSI+PGZlUGVydGxpbk5vaXNlIHR5cGU9ImZyYWN0YWxOb2lzZSIgYmFzZUZyZXF1ZW5jeT0iLjkiIG51bU9jdGF2ZXM9IjQiIHNlZWQ9IjIiIHJlc3VsdD0ibm9pc2UiIC8+PC9maWx0ZXI+PHJlY3Qgd2lkdGg9IjIwMCIgaGVpZ2h0PSIyMDAiIGZpbHRlcj0idXJsKCNub2lzZSkiIC8+PC9zdmc+')] -z-10 pointer-events-none" />

      <div className="w-full max-w-md space-y-8 relative z-10">
        {/* Hero Section */}
        <div className="text-center space-y-4 animate-fade-in">
          <h1 className="text-7xl font-black tracking-tighter bg-gradient-to-b from-blue-200 via-cyan-200 to-blue-400 bg-clip-text text-transparent drop-shadow-xl">
            BaseCred
          </h1>
          <p className="text-base text-slate-400 font-medium tracking-wide">
            onchain reputation. real metrics.
          </p>
        </div>

        {/* Input Section with glass effect */}
        <div className="space-y-3 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCheck()}
            placeholder="wallet or base name"
            className="w-full px-5 py-4 rounded-2xl bg-blue-950/40 backdrop-blur-md border-2 border-blue-700/50 text-blue-100 placeholder-blue-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-400/30 focus:bg-blue-950/60 transition-all duration-300 shadow-xl shadow-blue-900/20 [box-shadow:inset_0_2px_8px_rgba(0,0,0,0.3)]"
          />

          <button
            onClick={handleCheck}
            disabled={loading}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-600 text-white font-bold text-lg tracking-wide hover:from-blue-500 hover:via-cyan-500 hover:to-blue-500 hover:shadow-2xl hover:shadow-cyan-500/30 hover:-translate-y-1 disabled:opacity-60 disabled:hover:shadow-none disabled:hover:translate-y-0 transition-all duration-300 active:scale-95 relative overflow-hidden group"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-white border-r-transparent" />
                  scanning...
                </>
              ) : (
                "→ scan"
              )}
            </span>
            {!loading && (
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
            )}
          </button>
        </div>

        {/* Error State */}
        {error && (
          <div className="rounded-2xl bg-red-950/30 backdrop-blur-md border-2 border-red-700/50 p-4 text-sm text-red-300 animate-slide-in shadow-xl shadow-red-900/10">
            ⚠️ {error}
          </div>
        )}

        {/* Detection Text */}
        {type && (
          <p className="text-center text-xs text-cyan-400 font-mono animate-fade-in tracking-wider">
            ✓ {type === "basename" 
              ? `base name → resolved`
              : `wallet detected`}
          </p>
        )}

        {/* Results Section - Glass Card */}
        {data && (
          <div className="space-y-5 animate-fade-in" style={{ animationDelay: "0.2s" }}>
            {/* Wallet Info Card */}
            <div className="rounded-3xl bg-blue-950/20 backdrop-blur-lg border-2 border-blue-700/40 p-6 shadow-2xl shadow-blue-900/30 hover:shadow-cyan-900/40 transition-all duration-300 hover:border-blue-600/60">
              <p className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">Address</p>
              <p className="text-sm font-mono text-blue-200/80 break-all leading-relaxed">{data.address}</p>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-gradient-to-br from-blue-900/40 to-cyan-900/40 backdrop-blur p-4 border border-blue-700/40 hover:border-cyan-600/60 transition-all duration-300">
                  <p className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Transactions</p>
                  <p className="text-2xl font-mono font-black text-cyan-300 mt-2">{data.txCount || 0}</p>
                  <p className="text-xs text-blue-400/60 mt-1">total</p>
                </div>
                <div className="rounded-2xl bg-gradient-to-br from-blue-900/40 to-cyan-900/40 backdrop-blur p-4 border border-blue-700/40 hover:border-cyan-600/60 transition-all duration-300">
                  <p className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Activity Span</p>
                  <p className="text-2xl font-mono font-black text-cyan-300 mt-2">{Math.floor((data.blockRange || 0) / 7200)}</p>
                  <p className="text-xs text-blue-400/60 mt-1">days</p>
                </div>
              </div>
            </div>

            {/* Score Card - Premium Feel */}
            <div className="rounded-3xl bg-gradient-to-br from-blue-900/30 via-slate-900/30 to-cyan-900/30 backdrop-blur-xl border-2 border-cyan-500/40 p-8 shadow-2xl shadow-cyan-500/20 relative overflow-hidden group hover:shadow-cyan-500/40 transition-all duration-300">
              {/* Glow effect on hover */}
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-600/0 via-cyan-600/10 to-blue-600/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-3xl" />
              
              <div className="relative z-10">
                <p className="text-xs font-bold text-cyan-400 uppercase tracking-widest mb-3">BaseCred Score</p>
                <div className="flex items-baseline gap-1">
                  <p className="text-7xl font-black bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent tabular-nums">
                    {displayScore}
                  </p>
                  <p className="text-2xl font-bold text-blue-400">/100</p>
                </div>

                {/* Badge */}
                {badge && (
                  <div className="mt-6 pt-6 border-t border-blue-700/40">
                    <p className="text-lg font-bold text-cyan-300">
                      {badge.emoji} {badge.badge}
                    </p>
                    <p className="text-xs text-blue-300/70 mt-2">{badge.description}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Score Breakdown */}
            {breakdown && (
              <div className="rounded-3xl bg-blue-950/20 backdrop-blur-lg border-2 border-blue-700/40 p-6 shadow-xl shadow-blue-900/20 space-y-4">
                <p className="text-xs font-bold text-blue-400 uppercase tracking-widest">Onchain Metrics</p>
                
                <div className="space-y-4">
                  {/* Tx Activity Score */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <p className="text-sm font-semibold text-blue-200">📊 Tx Activity</p>
                      <p className="text-sm font-bold text-cyan-400">{breakdown.txActivityScore}<span className="text-blue-400">/40</span></p>
                    </div>
                    <div className="w-full h-2 bg-blue-900/50 rounded-full overflow-hidden border border-blue-700/30">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-500 shadow-lg shadow-blue-500/50"
                        style={{ width: `${(breakdown.txActivityScore / 40) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* History Depth Score */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <p className="text-sm font-semibold text-blue-200">📅 History Depth</p>
                      <p className="text-sm font-bold text-cyan-400">{breakdown.historyDepthScore}<span className="text-blue-400">/35</span></p>
                    </div>
                    <div className="w-full h-2 bg-blue-900/50 rounded-full overflow-hidden border border-blue-700/30">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-500 shadow-lg shadow-cyan-500/50"
                        style={{ width: `${(breakdown.historyDepthScore / 35) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Consistency Score */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <p className="text-sm font-semibold text-blue-200">⚡ Consistency</p>
                      <p className="text-sm font-bold text-cyan-400">{breakdown.consistencyScore}<span className="text-blue-400">/25</span></p>
                    </div>
                    <div className="w-full h-2 bg-blue-900/50 rounded-full overflow-hidden border border-blue-700/30">
                      <div
                        className="h-full bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full transition-all duration-500 shadow-lg shadow-blue-400/50"
                        style={{ width: `${(breakdown.consistencyScore / 25) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Total Score */}
                  <div className="mt-5 pt-4 border-t border-blue-700/40 space-y-2">
                    <div className="flex justify-between items-center">
                      <p className="text-sm font-bold text-blue-200">total</p>
                      <p className="text-2xl font-black bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                        {breakdown.totalScore}
                      </p>
                    </div>
                    <div className="w-full h-3 bg-blue-900/50 rounded-full overflow-hidden border border-blue-700/30">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-400 rounded-full transition-all duration-500 shadow-lg shadow-cyan-400/60"
                        style={{ width: `${breakdown.totalScore}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Share Button - Scan Aesthetic */}
            <button
              onClick={handleShare}
              className="w-full py-4 rounded-2xl border-2 border-cyan-600/60 bg-blue-950/30 backdrop-blur hover:bg-blue-950/50 text-cyan-300 font-bold uppercase tracking-wider text-sm hover:shadow-xl hover:shadow-cyan-500/30 hover:-translate-y-1 transition-all duration-300 active:scale-95 group relative overflow-hidden"
            >
              <span className="relative z-10">📤 share cred</span>
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-600/0 via-cyan-600/20 to-blue-600/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slide-in {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.6s cubic-bezier(0.23, 1, 0.320, 1);
        }

        .animate-slide-in {
          animation: slide-in 0.4s cubic-bezier(0.23, 1, 0.320, 1);
        }
      `}</style>
    </main>
  )
}
