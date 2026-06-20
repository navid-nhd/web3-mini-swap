"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { SwapBox } from "@/components/SwapBox";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col px-5 py-10">
      <header className="mb-8 flex items-center justify-between gap-4">
        <h1 className="text-xl font-bold tracking-tight">Mini Swap</h1>
        <ConnectButton showBalance={false} />
      </header>

      <SwapBox />

      <p className="mt-6 text-center text-xs text-white/35">
        Live quotes from Uniswap V2 (Ethereum mainnet). Educational demo.
      </p>
      <footer className="mt-auto pt-10 text-center text-xs text-white/30">
        Built by Navid Nahardani · navid-nhd.github.io
      </footer>
    </main>
  );
}
