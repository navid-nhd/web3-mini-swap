# Mini Swap — Token Swap Interface

A compact **token-swap interface** built with **Next.js 14 (App Router)**, **wagmi**, **viem** and **RainbowKit**. It demonstrates the full DeFi swap UX: live quotes, slippage control, the approve → swap flow and a complete transaction lifecycle.

> Live demo: _add your deployed link here_ · Author: [navid-nhd.github.io](https://navid-nhd.github.io)

## Features

- 💱 **Live quotes** from the Uniswap V2 router (`getAmountsOut`) — read-only on Ethereum mainnet, so prices are **real and live without spending gas**
- 🎚️ **Slippage control** (0.1% / 0.5% / 1%) with computed **minimum received**
- 🔁 **Token flip**, multi-token selector (WETH / USDC / DAI / USDT) with correct per-token decimals
- 🧮 **Auto routing** — direct pair, or hops through WETH when there is no direct pool
- ✅ **Approve → Swap** flow with allowance detection and full tx lifecycle
- ⏱️ **Debounced input** so quotes don't fire on every keystroke
- 🙂 Clean error handling via viem `BaseError.shortMessage`

## How the quote works

The price you see comes from a real on-chain read against the Uniswap V2 router on Ethereum mainnet (`getAmountsOut`). That call is free and needs no wallet, so the interface always shows accurate live prices. **Executing** a swap (approve + swap) is wired up with `swapExactTokensForTokens` (slippage-protected `amountOutMin` + a 20-minute deadline) and runs against the network your wallet is connected to.

## Tech stack

Next.js 14 · TypeScript · wagmi v2 · viem v2 · RainbowKit · TanStack Query · Tailwind CSS

## Getting started

```bash
npm install
cp .env.local.example .env.local   # add your WalletConnect Project ID (cloud.reown.com)
npm run dev
```

Open http://localhost:3000, connect a wallet, type an amount, and watch the live quote, rate and minimum-received update.

## Key files

```
src/
├─ components/SwapBox.tsx   # the whole swap UX (quote, slippage, approve, swap)
├─ lib/uniswap.ts           # router address, ABI, token list, path builder
├─ lib/wagmi.ts             # chains + config
└─ app/                     # layout, providers, page
```

## License

MIT — free to use as a portfolio reference.
