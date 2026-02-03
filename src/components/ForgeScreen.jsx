import { useEffect, useState } from 'react'
import TopBar from './TopBar'
import NetworkGuard from './NetworkGuard'
import GeneratorForm from './GeneratorForm'
import LoadingCard from './LoadingCard'
import ResultCard from './ResultCard'
import Gallery from './Gallery'
import { generateContent, getGallery, saveLastToGallery } from '../services/contractService'

export default function ForgeScreen({ walletAddress, onDisconnect }) {
  const [isLoading, setIsLoading] = useState(false)
  const [stage, setStage] = useState('submitting')
  const [result, setResult] = useState(null)
  const [gallery, setGallery] = useState([])

  async function refreshGallery() {
    try {
      const items = await getGallery(walletAddress, 12)
      setGallery(items)
    } catch {}
  }

  useEffect(() => {
    refreshGallery()
  }, [walletAddress])

  async function handleSubmit(payload) {
    setResult(null)
    setIsLoading(true)
    setStage('submitting')

    try {
      setStage('thinking')
      const res = await generateContent(walletAddress, payload)
      setResult(res)
    } catch (e) {
      alert(e?.message || 'Failed to generate content')
    } finally {
      setIsLoading(false)
    }
  }

  async function handleSave() {
    try {
      await saveLastToGallery(walletAddress)
      await refreshGallery()
      alert('Saved to gallery!')
    } catch (e) {
      alert(e?.message || 'Failed to save')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-violet-950 to-fuchsia-950 px-4">
      <div className="max-w-5xl mx-auto">
        <TopBar address={walletAddress} onDisconnect={onDisconnect} />

        <div className="pb-10">
          <div className="text-center mt-2 mb-6">
            <h1 className="text-4xl font-extrabold text-slate-50 tracking-tight">
              Forge content with on-chain AI 🔥
            </h1>
            <p className="text-slate-300 mt-3">
              A multi-mode generator: scripts, threads, copy, outlines, and image prompt packs — validated via GenLayer consensus.
            </p>
          </div>

          <div className="space-y-6">
            <NetworkGuard />

            {!result && !isLoading && <GeneratorForm onSubmit={handleSubmit} disabled={isLoading} />}

            {isLoading && <LoadingCard stage={stage} />}

            {result && !isLoading && (
              <ResultCard
                result={result}
                walletAddress={walletAddress}
                onNew={() => setResult(null)}
                onSave={handleSave}
              />
            )}

            <Gallery items={gallery} onRefresh={refreshGallery} />
          </div>

          <div className="text-center text-xs text-slate-500 mt-10 pb-6">
            Built for the GenLayer ecosystem.
          </div>
        </div>
      </div>
    </div>
  )
}
