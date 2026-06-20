"use client";

import { useEffect, useMemo, useState } from "react";
import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { mainnet } from "wagmi/chains";
import { erc20Abi, parseUnits, formatUnits, BaseError } from "viem";
import { ROUTER, routerAbi, TOKENS, buildPath, type Token } from "@/lib/uniswap";

// Debounce a value so we don't fire a quote on every keystroke.
function useDebounce<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

const SLIPPAGES = [0.1, 0.5, 1.0];

export function SwapBox() {
  const { address, isConnected } = useAccount();

  const [inSym, setInSym] = useState("WETH");
  const [outSym, setOutSym] = useState("USDC");
  const [amountIn, setAmountIn] = useState("");
  const [slippage, setSlippage] = useState(0.5);

  const tokenIn = TOKENS.find((t) => t.symbol === inSym) as Token;
  const tokenOut = TOKENS.find((t) => t.symbol === outSym) as Token;
  const sameToken = tokenIn.symbol === tokenOut.symbol;

  const debounced = useDebounce(amountIn, 400);

  const parsedIn = useMemo(() => {
    try {
      return debounced && Number(debounced) > 0
        ? parseUnits(debounced, tokenIn.decimals)
        : 0n;
    } catch {
      return 0n;
    }
  }, [debounced, tokenIn.decimals]);

  const path = useMemo(() => buildPath(tokenIn, tokenOut), [tokenIn, tokenOut]);

  // ---- Live quote (read-only, Uniswap V2 on mainnet) ----
  const {
    data: amounts,
    isLoading: quoting,
    isError: quoteError,
  } = useReadContract({
    address: ROUTER,
    abi: routerAbi,
    functionName: "getAmountsOut",
    args: [parsedIn, path],
    chainId: mainnet.id,
    query: { enabled: parsedIn > 0n && !sameToken },
  });

  const out = amounts as bigint[] | undefined;
  const amountOut = out && out.length ? out[out.length - 1] : 0n;
  const amountOutStr = amountOut > 0n ? formatUnits(amountOut, tokenOut.decimals) : "";

  // minReceived after slippage (e.g. 0.5% -> *9950/10000)
  const minReceived =
    amountOut > 0n
      ? (amountOut * BigInt(Math.floor((100 - slippage) * 100))) / 10_000n
      : 0n;

  const rate =
    amountOut > 0n && parsedIn > 0n
      ? (Number(amountOutStr) / Number(debounced)).toLocaleString(undefined, {
          maximumFractionDigits: 4,
        })
      : null;

  // ---- Allowance / approve ----
  const { data: allowance, refetch: refetchAllowance } = useReadContract({
    address: tokenIn.address,
    abi: erc20Abi,
    functionName: "allowance",
    args: [
      address ?? "0x0000000000000000000000000000000000000000",
      ROUTER,
    ],
    chainId: mainnet.id,
    query: { enabled: !!address },
  });
  const needsApprove = parsedIn > 0n && (allowance ?? 0n) < parsedIn;

  // ---- Write (approve / swap) ----
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract();
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  useEffect(() => {
    if (isSuccess) refetchAllowance();
  }, [isSuccess, refetchAllowance]);

  function approve() {
    writeContract({
      address: tokenIn.address,
      abi: erc20Abi,
      functionName: "approve",
      args: [ROUTER, parsedIn],
    });
  }

  function swap() {
    const deadline = BigInt(Math.floor(Date.now() / 1000) + 60 * 20);
    writeContract({
      address: ROUTER,
      abi: routerAbi,
      functionName: "swapExactTokensForTokens",
      args: [parsedIn, minReceived, path, address as `0x${string}`, deadline],
    });
  }

  function flip() {
    setInSym(outSym);
    setOutSym(inSym);
    setAmountIn("");
    reset();
  }

  function errorText(): string | null {
    if (!error) return null;
    const msg = error.message.toLowerCase();
    if (msg.includes("rejected")) return "You cancelled the transaction.";
    if (error instanceof BaseError) return error.shortMessage;
    return error.message;
  }

  const busy = isPending || confirming;

  return (
    <div className="rounded-2xl border border-border bg-panel/60 p-4 backdrop-blur">
      {/* You pay */}
      <Field
        label="You pay"
        token={inSym}
        onToken={setInSym}
        value={amountIn}
        onValue={setAmountIn}
      />

      <div className="my-2 flex justify-center">
        <button
          onClick={flip}
          className="rounded-lg border border-border bg-black/30 px-3 py-1 text-sm hover:border-accent"
        >
          ↓↑
        </button>
      </div>

      {/* You receive */}
      <Field
        label="You receive"
        token={outSym}
        onToken={setOutSym}
        value={quoting ? "…" : amountOutStr ? Number(amountOutStr).toFixed(6) : ""}
        readOnly
      />

      {/* Info rows */}
      <div className="mt-4 space-y-1.5 text-sm">
        {sameToken && (
          <p className="text-amber-400">Pick two different tokens.</p>
        )}
        {rate && (
          <Row label="Rate" value={`1 ${inSym} ≈ ${rate} ${outSym}`} />
        )}
        {amountOut > 0n && (
          <Row
            label="Min received"
            value={`${Number(formatUnits(minReceived, tokenOut.decimals)).toFixed(
              4
            )} ${outSym}`}
          />
        )}
        {quoteError && parsedIn > 0n && (
          <p className="text-amber-400">
            Couldn&apos;t fetch a quote — network busy, try again.
          </p>
        )}

        {/* Slippage */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-white/40">Max slippage</span>
          <div className="flex gap-1">
            {SLIPPAGES.map((s) => (
              <button
                key={s}
                onClick={() => setSlippage(s)}
                className={`rounded-md px-2 py-0.5 text-xs ${
                  slippage === s
                    ? "bg-accent text-white"
                    : "bg-black/30 text-white/60"
                }`}
              >
                {s}%
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Action */}
      <div className="mt-4">
        {!isConnected ? (
          <Disabled>Connect your wallet</Disabled>
        ) : needsApprove ? (
          <Action onClick={approve} disabled={busy || parsedIn === 0n}>
            {busy ? "Processing…" : `Approve ${inSym}`}
          </Action>
        ) : (
          <Action
            onClick={swap}
            disabled={busy || amountOut === 0n || sameToken}
          >
            {busy ? "Processing…" : "Swap"}
          </Action>
        )}
      </div>

      <div className="mt-2 min-h-[1.25rem] text-center text-sm">
        {isSuccess && <span className="text-emerald-400">✅ Transaction confirmed</span>}
        {errorText() && (
          <button onClick={() => reset()} className="text-rose-400 hover:underline">
            {errorText()} (dismiss)
          </button>
        )}
      </div>
    </div>
  );
}

/* ---- small presentational helpers ---- */

function Field({
  label,
  token,
  onToken,
  value,
  onValue,
  readOnly,
}: {
  label: string;
  token: string;
  onToken: (s: string) => void;
  value: string;
  onValue?: (s: string) => void;
  readOnly?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-black/30 p-3">
      <div className="mb-1 text-xs text-white/40">{label}</div>
      <div className="flex items-center gap-2">
        <input
          className="min-w-0 flex-1 bg-transparent text-2xl outline-none placeholder:text-white/30"
          placeholder="0.0"
          inputMode="decimal"
          value={value}
          readOnly={readOnly}
          onChange={(e) => onValue?.(e.target.value)}
        />
        <select
          value={token}
          onChange={(e) => onToken(e.target.value)}
          className="rounded-lg border border-border bg-panel px-2 py-1.5 text-sm outline-none"
        >
          {TOKENS.map((t) => (
            <option key={t.symbol} value={t.symbol}>
              {t.symbol}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-white/40">{label}</span>
      <span className="text-white/80">{value}</span>
    </div>
  );
}

function Action({
  onClick,
  disabled,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full rounded-xl bg-accent px-3 py-3 font-medium text-white transition hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function Disabled({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full rounded-xl bg-white/5 px-3 py-3 text-center text-white/50">
      {children}
    </div>
  );
}
