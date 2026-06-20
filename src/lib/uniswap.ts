// Uniswap V2 router + a few liquid mainnet tokens.
// Quotes (getAmountsOut) are READ-ONLY on Ethereum mainnet, so prices are real & live
// without spending any gas.

export type Token = {
  symbol: string;
  address: `0x${string}`;
  decimals: number;
};

export const ROUTER = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D" as const;

const WETH_ADDRESS = "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2";

export const TOKENS: Token[] = [
  { symbol: "WETH", address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", decimals: 18 },
  { symbol: "USDC", address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", decimals: 6 },
  { symbol: "DAI",  address: "0x6B175474E89094C44Da98b954EedeAC495271d0F", decimals: 18 },
  { symbol: "USDT", address: "0xdAC17F958D2ee523a2206206994597C13D831ec7", decimals: 6 },
];

// Build a swap path. Direct if one side is WETH; otherwise hop through WETH.
export function buildPath(a: Token, b: Token): `0x${string}`[] {
  const isWeth = (addr: string) => addr.toLowerCase() === WETH_ADDRESS.toLowerCase();
  if (isWeth(a.address) || isWeth(b.address)) return [a.address, b.address];
  return [a.address, WETH_ADDRESS as `0x${string}`, b.address];
}

export const routerAbi = [
  {
    name: "getAmountsOut",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "amountIn", type: "uint256" },
      { name: "path", type: "address[]" },
    ],
    outputs: [{ name: "amounts", type: "uint256[]" }],
  },
  {
    name: "swapExactTokensForTokens",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "amountIn", type: "uint256" },
      { name: "amountOutMin", type: "uint256" },
      { name: "path", type: "address[]" },
      { name: "to", type: "address" },
      { name: "deadline", type: "uint256" },
    ],
    outputs: [{ name: "amounts", type: "uint256[]" }],
  },
] as const;
