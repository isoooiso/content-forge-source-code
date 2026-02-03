import { useState } from 'react'
import WalletConnect from './components/WalletConnect'
import ForgeScreen from './components/ForgeScreen'

export default function App() {
  const [walletAddress, setWalletAddress] = useState('')
  const [walletObj, setWalletObj] = useState(null)

  function handleConnected(payload) {
    setWalletObj(payload)
    setWalletAddress(payload?.address || '')
  }

  function disconnect() {
    setWalletObj(null)
    setWalletAddress('')
  }

  if (!walletAddress) return <WalletConnect onConnected={handleConnected} />
  return <ForgeScreen walletAddress={walletAddress} wallet={walletObj} onDisconnect={disconnect} />
}
