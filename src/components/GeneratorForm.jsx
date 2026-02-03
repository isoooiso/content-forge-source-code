import { useMemo, useState } from 'react'
import { clampText } from '../services/utils'

const MODES = [
  { id: 'youtube_script', name: 'YouTube Script' },
  { id: 'x_thread', name: 'X / Twitter Thread' },
  { id: 'blog_outline', name: 'Blog Outline + Draft' },
  { id: 'landing_copy', name: 'Landing Page Copy' },
  { id: 'image_prompt_pack', name: 'Image Prompt Pack' }
]

function hintForMode(mode) {
  if (mode === 'youtube_script') return 'Hook + structure + timestamps + CTA'
  if (mode === 'x_thread') return 'Thread with punchy lines and clear takeaways'
  if (mode === 'blog_outline') return 'Outline + a compact draft you can expand'
  if (mode === 'landing_copy') return 'Headline, subhead, features, objections, CTA'
  return 'Multiple prompt variations for image generation tools'
}

export default function GeneratorForm({ disabled, onSubmit }) {
  const [mode, setMode] = useState('youtube_script')
  const [topic, setTopic] = useState('')
  const [audience, setAudience] = useState('Builders, curious users')
  const [tone, setTone] = useState('Clear, modern, slightly playful')
  const [constraints, setConstraints] = useState('Keep it practical. Avoid fluff.')

  const canSubmit = useMemo(() => clampText(topic, 2).length >= 2, [topic])

  function submit() {
    if (!canSubmit) {
      alert('Please provide a topic or prompt.')
      return
    }

    onSubmit({
      mode,
      topic: clampText(topic, 900),
      audience: clampText(audience, 120),
      tone: clampText(tone, 120),
      constraints: clampText(constraints, 240),
      seed: String(Math.floor(Math.random() * 1e9))
    })
  }

  return (
    <div className="bg-slate-900/70 border border-violet-500/20 rounded-3xl shadow-2xl p-8 w-full fade-in">
      <h2 className="text-xl font-bold text-slate-100">Generate content</h2>
      <p className="text-slate-300 text-sm mt-2">
        Pick a mode. Describe what you want. On-chain AI returns structured output you can copy and publish.
      </p>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <div className="text-xs text-slate-400 mb-2">Mode</div>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            disabled={disabled}
            className="w-full p-4 border-2 border-violet-500/20 bg-slate-950/40 text-slate-100 rounded-2xl focus:border-violet-400 focus:outline-none transition"
          >
            {MODES.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          <div className="text-xs text-slate-500 mt-2">{hintForMode(mode)}</div>
        </div>

        <div>
          <div className="text-xs text-slate-400 mb-2">Audience</div>
          <input
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            disabled={disabled}
            placeholder="Who is this for?"
            className="w-full p-4 border-2 border-violet-500/20 bg-slate-950/40 text-slate-100 rounded-2xl focus:border-violet-400 focus:outline-none transition"
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <div className="text-xs text-slate-400 mb-2">Tone</div>
          <input
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            disabled={disabled}
            placeholder="e.g., direct, funny, academic"
            className="w-full p-4 border-2 border-violet-500/20 bg-slate-950/40 text-slate-100 rounded-2xl focus:border-violet-400 focus:outline-none transition"
          />
        </div>

        <div>
          <div className="text-xs text-slate-400 mb-2">Constraints</div>
          <input
            value={constraints}
            onChange={(e) => setConstraints(e.target.value)}
            disabled={disabled}
            placeholder="Length, format, must-include points..."
            className="w-full p-4 border-2 border-violet-500/20 bg-slate-950/40 text-slate-100 rounded-2xl focus:border-violet-400 focus:outline-none transition"
          />
        </div>
      </div>

      <div className="mt-4">
        <div className="text-xs text-slate-400 mb-2">Topic / Prompt</div>
        <textarea
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          disabled={disabled}
          placeholder="Describe what you want to create. Include key points, product details, or the image subject."
          className="w-full p-4 border-2 border-violet-500/20 bg-slate-950/40 text-slate-100 rounded-2xl h-40 resize-none focus:border-violet-400 focus:outline-none transition"
        />
      </div>

      <button
        onClick={submit}
        disabled={disabled}
        className="mt-6 w-full bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white px-8 py-3 rounded-full font-bold text-lg hover:shadow-lg transition-all duration-300 hover:scale-[1.02] disabled:opacity-60 disabled:hover:scale-100"
      >
        Forge Output ✨
      </button>

      <div className="mt-4 text-xs text-slate-500">
        Tip: If your input is in Russian, the output will be produced in Russian as well.
      </div>
    </div>
  )
}
