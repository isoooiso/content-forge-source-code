import { useMemo } from 'react'
import { formatAddress } from '../services/utils'

function Tag({ children }) {
  return (
    <span className="text-xs px-3 py-1 rounded-full border border-slate-200/10 bg-slate-200/10 text-slate-200">
      {children}
    </span>
  )
}

export default function Gallery({ items, onRefresh }) {
  const rows = useMemo(() => (Array.isArray(items) ? items : []), [items])

  return (
    <div className="bg-slate-900/70 border border-violet-500/20 rounded-3xl shadow-2xl p-8 w-full fade-in">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-100">Gallery</h3>
          <div className="text-sm text-slate-400">Latest saved outputs</div>
        </div>
        <button
          onClick={onRefresh}
          className="bg-slate-200/10 text-slate-200 px-5 py-2 rounded-full hover:bg-slate-200/15 transition border border-slate-200/10"
        >
          Refresh ↻
        </button>
      </div>

      <div className="mt-5 space-y-3">
        {rows.length === 0 && (
          <div className="text-slate-400 text-sm">
            No items yet. Generate something and save it to the gallery.
          </div>
        )}

        {rows.slice(0, 12).map((it) => (
          <div key={String(it.id)} className="bg-slate-950/35 border border-violet-500/10 rounded-2xl p-5">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
              <div>
                <div className="text-slate-100 font-bold text-lg">{String(it.title || 'Untitled')}</div>
                <div className="text-xs text-slate-400 mt-1">
                  by <span className="text-slate-200">{formatAddress(String(it.owner || ''))}</span>
                  {it.mode ? ` · ${String(it.mode)}` : ''}
                  {it.language ? ` · ${String(it.language)}` : ''}
                </div>
              </div>
              <div className="text-right">
                <div className="text-slate-100 font-semibold">{String(it.created_at || '')}</div>
                <div className="text-xs text-slate-400">saved</div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {(Array.isArray(it.tags) ? it.tags : []).slice(0, 10).map((t, idx) => (
                <Tag key={idx}>#{String(t).replace('#', '')}</Tag>
              ))}
            </div>

            <div className="mt-3 text-sm text-slate-200 whitespace-pre-wrap">
              {String(it.preview || '')}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
