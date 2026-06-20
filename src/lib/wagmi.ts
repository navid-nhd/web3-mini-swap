import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { mainnet, sepolia } from "wagmi/chains";
import { http, fallback } from "viem";

// Free Project ID at https://cloud.reown.com -> .env.local NEXT_PUBLIC_WC_PROJECT_ID
export const config = getDefaultConfig({
  appName: "Mini Swap",
  projectId: process.env.NEXT_PUBLIC_WC_PROJECT_ID ?? "YOUR_PROJECT_ID",
  chains: [mainnet, sepolia],
  // Reliable mainnet reads: try several public RPCs in order (fallback) so a single
  // flaky/rate-limited endpoint doesn't break the live quotes.
  transports: {
    [mainnet.id]: fallback([
      http("https://ethereum-rpc.publicnode.com"),
      http("https://eth.llamarpc.com"),
      http("https://rpc.ankr.com/eth"),
      http(), // viem default as a last resort
    ]),
    [sepolia.id]: http(),
  },
  ssr: true,
});
