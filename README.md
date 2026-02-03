# Content Forge (GenLayer)

A multi-mode on-chain AI content generator:
- YouTube scripts
- X/Twitter threads
- Blog outlines + draft
- Landing page copy
- Image prompt packs

Outputs are strict JSON, validated via GenLayer consensus, and can be saved on-chain into a public Gallery.

## Install & Run
```bash
npm install
cp .env.example .env
```

Edit `.env`:
```bash
VITE_GENLAYER_CONTRACT_ADDRESS=0xYOUR_CONTRACT_ADDRESS
VITE_GENLAYER_RPC=https://studio.genlayer.com/api
```

Run:
```bash
npm run dev
```

## Deploy contract (GenLayer Studio)
Open `contracts/contract.py` in GenLayer Studio and deploy.
Copy the contract address into `.env` and `.env.production`.

## GitHub Pages (manual upload)
1) Update `vite.config.js` base to `/<repo-name>/` if your repo name differs.
2) Create `.env.production`:
```bash
VITE_GENLAYER_CONTRACT_ADDRESS=0xYOUR_CONTRACT_ADDRESS
VITE_GENLAYER_RPC=https://studio.genlayer.com/api
```
3) Build:
```bash
npm run build
```
4) Upload the **contents** of `dist/` (index.html + assets/) to your Pages source.
