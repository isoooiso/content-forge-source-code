import { useMemo, useState } from 'react'
import { getLastDebug } from '../services/contractService'

function Pill({ children }) {
  return (
    <span className="text-xs px-3 py-1 rounded-full border border-slate-200/10 bg-slate-200/10 text-slate-200">
      {children}
    </span>
  )
}

export default function ResultCard({ result, walletAddress, onNew, onSave }) {
  const [debug, setDebug] = useState(null)
  const [debugLoading, setDebugLoading] = useState(false)

  const modeLabel = result?.fallback ? 'Fallback' : 'On-chain AI'
  const title = String(result?.title || 'Output')
  const mode = String(result?.mode || '')
  const language = String(result?.language || '')
  const output = String(result?.primary_output || '')
  const cta = String(result?.cta || '')
  const sections = useMemo(() => (Array.isArray(result?.sections) ? result.sections : []), [result])
  const variants = useMemo(() => (Array.isArray(result?.variants) ? result.variants : []), [result])
  const tags = useMemo(() => (Array.isArray(result?.tags) ? result.tags : []), [result])

  const shareText = [
    'Content Forge',
    `AI Mode: ${modeLabel}`,
    mode ? `Mode: ${mode}` : '',
    language ? `Language: ${language}` : '',
    '',
    title ? `Title: ${title}` : '',
    '',
    output ? 'Primary output:' : '',
    output,
    '',
    sections.length ? 'Sections:' : '',
    ...sections.map((s) => `- ${s}`),
    '',
    variants.length ? 'Variants:' : '',
    ...variants.map((s) => `- ${s}`),
    '',
    cta ? `CTA: ${cta}` : '',
    '',
    tags.length ? `Tags: ${tags.map((t) => `#${String(t).replace('#','')}`).join(' ')}` : ''
  ].filter(Boolean).join('\n')

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareText)
      alert('Copied to clipboard!')
    } catch {
      alert('Failed to copy')
    }
  }

  async function loadDebug() {
    try {
      setDebugLoading(true)
      const d = await getLastDebug(walletAddress)
      setDebug(d)
    } finally {
      setDebugLoading(false)
    }
  }

  return (
    <div className="bg-slate-900/70 border border-violet-500/20 rounded-3xl shadow-2xl p-8 w-full fade-in">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div>
          <div className="text-xs text-slate-400">AI Mode</div>
          <div className="text-slate-100 font-bold">{modeLabel}</div>
          <h2 className="text-2xl font-extrabold text-slate-50 mt-3">{title}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {mode && <Pill>{mode}</Pill>}
            {language && <Pill>{language}</Pill>}
            {result?.fallback && <Pill>fallback=true</Pill>}
          </div>
        </div>

        <div className="flex items-center gap-2 md:justify-end">
          <button
            onClick={copy}
            className="bg-slate-200/10 text-slate-200 px-6 py-2 rounded-full hover:bg-slate-200/15 transition border border-slate-200/10"
          >
            Copy 📋
          </button>
          <button
            onClick={onNew}
            className="bg-slate-200/10 text-slate-200 px-6 py-2 rounded-full hover:bg-slate-200/15 transition border border-slate-200/10"
          >
            New ↻
          </button>
        </div>
      </div>

      <div className="mt-6 bg-slate-950/35 border border-violet-500/10 rounded-2xl p-6">
        <div className="text-sm text-slate-300 font-semibold">Primary output</div>
        <div className="mt-2 text-slate-100 whitespace-pre-wrap leading-relaxed">
          {output || '—'}
        </div>

        {sections.length > 0 && (
          <div className="mt-6">
            <div className="text-sm text-slate-300 font-semibold">Sections</div>
            <ul className="mt-2 space-y-1 text-slate-100">
              {sections.slice(0, 12).map((it, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="text-violet-300">•</span>
                  <span>{String(it)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {variants.length > 0 && (
          <div className="mt-6">
            <div className="text-sm text-slate-300 font-semibold">Variants</div>
            <ul className="mt-2 space-y-1 text-slate-100">
              {variants.slice(0, 6).map((it, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="text-fuchsia-300">•</span>
                  <span>{String(it)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {cta && (
          <div className="mt-6 bg-slate-950/35 border border-violet-500/10 rounded-2xl p-5">
            <div className="text-sm text-slate-300 font-semibold">CTA</div>
            <div className="mt-2 text-slate-100 whitespace-pre-wrap">{cta}</div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2 items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {tags.slice(0, 12).map((t, i) => <Pill key={i}>#{String(t).replace('#', '')}</Pill>)}
          </div>

          <button
            onClick={onSave}
            className="bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white px-6 py-2 rounded-full font-bold hover:shadow-lg transition-all duration-300 hover:scale-[1.02]"
          >
            Save to Gallery ⭐
          </button>
        </div>

        {result?.fallback && (
          <div className="mt-5">
            <button
              onClick={loadDebug}
              disabled={debugLoading}
              className="bg-slate-200/10 text-slate-200 px-5 py-2 rounded-full hover:bg-slate-200/15 transition border border-slate-200/10 disabled:opacity-60"
            >
              {debugLoading ? 'Loading debug…' : 'Show debug'}
            </button>

            {debug && (
              <div className="mt-3 text-xs text-slate-300 bg-slate-950/40 border border-violet-500/10 rounded-2xl p-4 whitespace-pre-wrap">
                <div className="text-slate-400">eq:</div>
                <div className="text-slate-200">{String(debug.eq ?? '')}</div>
                <div className="mt-3 text-slate-400">error:</div>
                <div className="text-rose-300">{String(debug.error ?? '')}</div>
                <div className="mt-3 text-slate-400">raw:</div>
                <div className="text-slate-200">{String(debug.raw ?? '')}</div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="text-center text-xs text-slate-500 mt-6">
        Built for the GenLayer ecosystem.
      </div>
    </div>
  )
}
