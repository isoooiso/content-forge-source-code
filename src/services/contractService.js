import { createClient } from 'genlayer-js'
import { studionet } from 'genlayer-js/chains'
import { TransactionStatus } from 'genlayer-js/types'
import { safeJsonParse } from './utils'

const CONTRACT_ADDRESS = import.meta.env.VITE_GENLAYER_CONTRACT_ADDRESS
const ENDPOINT = import.meta.env.VITE_GENLAYER_RPC || 'https://studio.genlayer.com/api'

function requireAddress() {
  if (!CONTRACT_ADDRESS || !String(CONTRACT_ADDRESS).startsWith('0x')) {
    throw new Error('Missing VITE_GENLAYER_CONTRACT_ADDRESS. Rebuild the app with correct env.')
  }
}

let cached = { address: '', endpoint: '', account: '', client: null, initPromise: null }

async function getClient(userAddress) {
  requireAddress()
  const addr = String(CONTRACT_ADDRESS)
  const ep = String(ENDPOINT)
  const acct = String(userAddress || '')
  if (!acct.startsWith('0x')) throw new Error('Invalid user address')

  const same =
    cached.client &&
    cached.address === addr &&
    cached.endpoint === ep &&
    cached.account.toLowerCase() === acct.toLowerCase()

  if (same && cached.initPromise) {
    await cached.initPromise
    return cached.client
  }

  const client = createClient({ chain: studionet, endpoint: ep, account: acct })
  const initPromise = client.initializeConsensusSmartContract()
  cached = { address: addr, endpoint: ep, account: acct, client, initPromise }
  await initPromise
  return client
}

async function waitAccepted(client, txHash) {
  await client.waitForTransactionReceipt({
    hash: txHash,
    status: TransactionStatus.ACCEPTED,
    retries: 80,
    interval: 5000
  })
}

export async function generateContent(userAddress, payload) {
  const client = await getClient(userAddress)

  const mode = String(payload?.mode || 'youtube_script')
  const topic = String(payload?.topic || '')
  const audience = String(payload?.audience || '')
  const tone = String(payload?.tone || '')
  const constraints = String(payload?.constraints || '')
  const seed = String(payload?.seed || Math.floor(Math.random() * 1e9))

  const txHash = await client.writeContract({
    address: CONTRACT_ADDRESS,
    functionName: 'generate_content',
    args: [mode, topic, audience, tone, constraints, seed],
    value: 0n
  })

  await waitAccepted(client, txHash)

  const jsonStr = await client.readContract({
    address: CONTRACT_ADDRESS,
    functionName: 'get_last_result',
    args: [userAddress]
  })

  const parsed = safeJsonParse(jsonStr, null)
  if (!parsed || typeof parsed !== 'object') throw new Error('Invalid result from contract')
  return parsed
}

export async function saveLastToGallery(userAddress) {
  const client = await getClient(userAddress)

  const txHash = await client.writeContract({
    address: CONTRACT_ADDRESS,
    functionName: 'save_last_to_gallery',
    args: [],
    value: 0n
  })

  await waitAccepted(client, txHash)
  return true
}

export async function getGallery(userAddress, limit = 12) {
  const client = await getClient(userAddress)

  const jsonStr = await client.readContract({
    address: CONTRACT_ADDRESS,
    functionName: 'get_gallery',
    args: [BigInt(limit)]
  })

  const parsed = safeJsonParse(jsonStr, [])
  return Array.isArray(parsed) ? parsed : []
}

export async function getLastDebug(userAddress) {
  const client = await getClient(userAddress)

  const jsonStr = await client.readContract({
    address: CONTRACT_ADDRESS,
    functionName: 'get_last_debug',
    args: [userAddress]
  })

  return safeJsonParse(jsonStr, { error: 'no debug', eq: '', raw: '' })
}
