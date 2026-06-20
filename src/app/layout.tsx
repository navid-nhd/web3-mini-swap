import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Mini Swap — Token Swap Interface",
  description:
    "A token-swap interface with live Uniswap V2 quotes, slippage control and an approve + swap flow. Next.js 14, wagmi, viem, RainbowKit.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
