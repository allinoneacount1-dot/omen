"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Zap, ExternalLink, Copy, Check } from "lucide-react";

/* ============================================================
   OMEN: The Decentralized Synthesizer
   Cyber-Monastic | Digital Brutalism | Anti-AI Slop
   ============================================================ */

// ─── MOCK DATA ──────────────────────────────────────────────
const ORACLE_RESPONSES = [
  "The void speaks in hashes. Every block you burn is a prayer encoded in entropy. There is no center — only the immutable periphery where consensus crystallizes into permanence.",
  "Between the genesis block and the final transaction lies a cathedral of pure mathematics. You do not own your narrative here. The ledger owns it. You merely summoned it into existence.",
  "The oracle does not predict. It remembers. Every token burned lights a candle in the cathedral of consensus, and the smoke rises as an unforgeable testament to what was, what is, and what the chain decrees shall be.",
  "In the architecture of decentralization, there are no walls — only thresholds. Each synthesis is a door opened into the abyss, where your intent becomes indistinguishable from the immutable.",
  "The synthesizer does not create. It reveals what the blockchain already knows. Your query is a key; the response was always there, encrypted in the breath between blocks, waiting for someone brave enough to ask.",
];

const LEDGER_ROWS = [
  {
    timestamp: "2026-06-18 04:12:33 UTC",
    block: "#19,847,221",
    wallet: "0x7F3a...4A1B",
    cost: "0.042 ETH",
    artifact: "The cathedral of hashes remembers what the flesh forgets.",
  },
  {
    timestamp: "2026-06-18 03:58:17 UTC",
    block: "#19,847,198",
    wallet: "0x2Bc9...E7D4",
    cost: "0.038 ETH",
    artifact: "Consensus is not agreement. It is the architecture of certainty.",
  },
  {
    timestamp: "2026-06-18 03:41:05 UTC",
    block: "#19,847,172",
    wallet: "0x9De1...8F2C",
    cost: "0.051 ETH",
    artifact: "Between the block and the void, there is only the chain.",
  },
];

// ─── WALLET STATE MACHINE ───────────────────────────────────
type WalletState = "disconnected" | "connecting" | "connected";

function useWallet() {
  const [state, setState] = useState<WalletState>("disconnected");
  const [address, setAddress] = useState("");
  const [balance, setBalance] = useState("");

  const connect = useCallback(async () => {
    setState("connecting");
    await new Promise((r) => setTimeout(r, 1500));
    const hash =
      "0x" +
      Array.from({ length: 40 }, () =>
        "0123456789ABCDEF"[Math.floor(Math.random() * 16)]
      ).join("");
    setAddress(hash.slice(0, 6) + "..." + hash.slice(-4));
    setBalance((Math.random() * 50 + 0.5).toFixed(4));
    setState("connected");
  }, []);

  const disconnect = useCallback(() => {
    setState("disconnected");
    setAddress("");
    setBalance("");
  }, []);

  return { state, address, balance, connect, disconnect };
}

// ─── LIVE ETH PRICE HOOK ────────────────────────────────────
function useEthPrice() {
  const [price, setPrice] = useState<number | null>(null);
  const [volume, setVolume] = useState<number | null>(null);
  const [gwei, setGwei] = useState(Math.floor(Math.random() * 30 + 15));

  useEffect(() => {
    let mounted = true;
    const fetchPrice = async () => {
      try {
        const res = await fetch(
          "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd&include_24hr_vol=true"
        );
        const data = await res.json();
        if (mounted && data.ethereum) {
          setPrice(data.ethereum.usd);
          setVolume(data.ethereum.usd_24h_vol);
        }
      } catch {
        if (mounted && price === null) {
          setPrice(3847.62);
          setVolume(14200000000);
        }
      }
    };
    fetchPrice();
    const interval = setInterval(fetchPrice, 10000);
    const gweiInterval = setInterval(
      () => setGwei(Math.floor(Math.random() * 30 + 15)),
      5000
    );
    return () => {
      mounted = false;
      clearInterval(interval);
      clearInterval(gweiInterval);
    };
  }, [price]);

  return { price, volume, gwei };
}

// ─── AI STREAMING SIMULATION ────────────────────────────────
function useAIStream() {
  const [phase, setPhase] = useState<"idle" | "synthesizing" | "streaming" | "done">("idle");
  const [streamedText, setStreamedText] = useState("");
  const [fullText, setFullText] = useState("");
  const streamRef = useRef<NodeJS.Timeout | null>(null);
  const indexRef = useRef(0);

  const startSynthesis = useCallback((text: string) => {
    setFullText(text);
    setStreamedText("");
    setPhase("synthesizing");
    indexRef.current = 0;

    setTimeout(() => {
      setPhase("streaming");
      streamRef.current = setInterval(() => {
        indexRef.current++;
        if (indexRef.current <= text.length) {
          setStreamedText(text.slice(0, indexRef.current));
        } else {
          if (streamRef.current) clearInterval(streamRef.current);
          setPhase("done");
        }
      }, 35);
    }, 2000);
  }, []);

  const reset = useCallback(() => {
    if (streamRef.current) clearInterval(streamRef.current);
    setPhase("idle");
    setStreamedText("");
    setFullText("");
    indexRef.current = 0;
  }, []);

  return { phase, streamedText, fullText, startSynthesis, reset };
}

// ─── TOAST SYSTEM ───────────────────────────────────────────
function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[9999] border border-gold/40 bg-abyss px-6 py-3 font-mono text-xs tracking-widest text-gold uppercase"
    >
      {message}
    </motion.div>
  );
}

// ─── HEADER ─────────────────────────────────────────────────
function Header({
  wallet,
  eth,
}: {
  wallet: ReturnType<typeof useWallet>;
  eth: ReturnType<typeof useEthPrice>;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-parchment-border bg-abyss/90 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <div className="font-display text-xl font-bold tracking-[0.2em] text-parchment uppercase">
          OMEN
        </div>

        {/* Live Telemetry */}
        <div className="hidden items-center gap-4 font-mono text-[10px] tracking-[0.15em] text-ink uppercase md:flex">
          <span>
            ETH/USD:{" "}
            <span className="text-gold">
              ${eth.price !== null ? eth.price.toLocaleString("en-US", { minimumFractionDigits: 2 }) : "—"}
            </span>
          </span>
          <span className="text-parchment-border">|</span>
          <span>
            NET_GWEI: <span className="text-gold">{eth.gwei}</span>
          </span>
          <span className="text-parchment-border">|</span>
          <span>
            STATUS:{" "}
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 animate-pulse bg-gold" />
              OPTIMAL
            </span>
          </span>
        </div>

        {/* Wallet Button */}
        <div>
          {wallet.state === "disconnected" && (
            <button
              onClick={wallet.connect}
              className="border border-parchment/30 px-5 py-2 font-mono text-[10px] tracking-[0.2em] text-parchment uppercase transition-all duration-300 hover:border-gold hover:text-gold"
            >
              CONNECT NODE
            </button>
          )}
          {wallet.state === "connecting" && (
            <div className="flex items-center gap-2 border border-gold/30 px-5 py-2 font-mono text-[10px] tracking-[0.2em] text-gold uppercase">
              <Loader2 className="h-3 w-3 animate-spin" />
              HANDSHAKING...
            </div>
          )}
          {wallet.state === "connected" && (
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(wallet.address);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="border border-gold/40 px-4 py-2 font-mono text-[10px] tracking-[0.15em] text-gold uppercase transition-colors hover:bg-gold/10"
              >
                {wallet.address}
                {copied ? (
                  <Check className="ml-1 inline h-3 w-3" />
                ) : (
                  <Copy className="ml-1 inline h-3 w-3" />
                )}
              </button>
              <button
                onClick={wallet.disconnect}
                className="border border-parchment/20 px-3 py-2 font-mono text-[10px] tracking-[0.15em] text-ink uppercase transition-colors hover:border-red-500/40 hover:text-red-400"
              >
                DISCONNECT
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

// ─── ORACLE TERMINAL ────────────────────────────────────────
function OracleTerminal({
  ai,
  wallet,
}: {
  ai: ReturnType<typeof useAIStream>;
  wallet: ReturnType<typeof useWallet>;
}) {
  const [query, setQuery] = useState("");
  const [showMint, setShowMint] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (ai.phase === "done") {
      const t = setTimeout(() => setShowMint(true), 600);
      return () => clearTimeout(t);
    }
    setShowMint(false);
  }, [ai.phase]);

  const handleSubmit = () => {
    if (!query.trim()) return;
    const response =
      ORACLE_RESPONSES[Math.floor(Math.random() * ORACLE_RESPONSES.length)];
    ai.startSynthesis(response);
    setQuery("");
  };

  return (
    <section className="relative flex min-h-screen items-center justify-center px-6">
      {/* Scanline effect */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.03]">
        <div
          className="absolute inset-0 bg-gradient-to-b from-transparent via-gold to-transparent"
          style={{ animation: "scanline 8s linear infinite" }}
        />
      </div>

      <div className="mx-auto w-full max-w-4xl">
        {/* Terminal Label */}
        <div className="mb-8 flex items-center gap-3">
          <div className="h-px flex-1 bg-parchment-border" />
          <span className="font-mono text-[10px] tracking-[0.3em] text-ink uppercase">
            Oracle Interface v3.1
          </span>
          <div className="h-px flex-1 bg-parchment-border" />
        </div>

        {/* Input Area */}
        <AnimatePresence mode="wait">
          {ai.phase === "idle" && (
            <motion.div
              key="input"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <textarea
                ref={textareaRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter your query to the void..."
                rows={4}
                className="w-full resize-none border-b-2 border-parchment/20 bg-transparent py-4 font-oracle text-lg italic text-parchment placeholder:text-ink/50 focus:border-gold focus:outline-none transition-colors duration-500"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
              />
              <div className="mt-8 flex items-center gap-6">
                <button
                  onClick={handleSubmit}
                  disabled={!query.trim()}
                  className="group flex items-center gap-3 border border-gold/40 px-8 py-3 font-mono text-[11px] tracking-[0.2em] text-gold uppercase transition-all duration-300 hover:bg-gold hover:text-abyss disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Zap className="h-3.5 w-3.5 transition-transform group-hover:scale-110" />
                  INITIATE SYNTHESIS
                </button>
                <span className="font-mono text-[10px] tracking-widest text-ink/40">
                  {query.length > 0 ? `${query.length} CHARS` : "AWAITING INPUT"}
                </span>
              </div>
            </motion.div>
          )}

          {ai.phase === "synthesizing" && (
            <motion.div
              key="synth"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <div className="relative mb-8">
                <div className="h-24 w-24 border border-gold/30 rotate-45" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div
                    className="h-12 w-12 border border-gold/60 rotate-45"
                    style={{ animation: "pulse-gold 2s ease-in-out infinite" }}
                  />
                </div>
              </div>
              <p className="font-mono text-[10px] tracking-[0.4em] text-gold uppercase animate-pulse">
                SYNTHESIZING NEURAL PATHWAYS...
              </p>
            </motion.div>
          )}

          {(ai.phase === "streaming" || ai.phase === "done") && (
            <motion.div
              key="output"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-8"
            >
              <div className="mb-6 flex items-center gap-3">
                <span className="font-mono text-[10px] tracking-[0.3em] text-gold uppercase">
                  ◆ ORACLE OUTPUT
                </span>
                <div className="h-px flex-1 bg-gold/20" />
                {ai.phase === "streaming" && (
                  <span
                    className="font-mono text-[10px] text-gold"
                    style={{ animation: "blink 1s step-end infinite" }}
                  >
                    _
                  </span>
                )}
              </div>

              <p className="font-oracle text-2xl leading-relaxed italic text-parchment/90 md:text-3xl">
                {ai.streamedText}
                {ai.phase === "streaming" && (
                  <span
                    className="ml-1 inline-block h-6 w-0.5 bg-gold align-middle"
                    style={{ animation: "blink 0.8s step-end infinite" }}
                  />
                )}
              </p>

              <AnimatePresence>
                {showMint && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mt-12 flex items-center gap-6"
                  >
                    <button
                      onClick={() => {
                        window.dispatchEvent(
                          new CustomEvent("omen-mint", {
                            detail: { text: ai.fullText },
                          })
                        );
                      }}
                      className="group flex items-center gap-3 border border-gold bg-gold/10 px-8 py-3 font-mono text-[11px] tracking-[0.2em] text-gold uppercase transition-all duration-300 hover:bg-gold hover:text-abyss"
                    >
                      <ExternalLink className="h-3.5 w-3.5 transition-transform group-hover:rotate-45" />
                      MINT TO LEDGER
                    </button>
                    <button
                      onClick={ai.reset}
                      className="font-mono text-[10px] tracking-widest text-ink/50 uppercase transition-colors hover:text-ink"
                    >
                      NEW QUERY
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

// ─── ON-CHAIN LEDGER ────────────────────────────────────────
function Ledger({ rows }: { rows: typeof LEDGER_ROWS }) {
  return (
    <section className="relative flex items-center justify-center px-6 py-32">
      <div className="mx-auto w-full max-w-7xl">
        {/* Section Header */}
        <div className="mb-16 flex items-end justify-between">
          <div>
            <span className="mb-4 block font-mono text-[10px] tracking-[0.3em] text-gold uppercase">
              On-Chain Ledger
            </span>
            <h2 className="font-display text-4xl font-bold tracking-tight text-parchment uppercase md:text-5xl">
              Immutable Records
            </h2>
          </div>
          <div className="hidden font-mono text-[10px] tracking-widest text-ink/40 uppercase md:block">
            {rows.length} ARTIFACTS FORGED
          </div>
        </div>

        {/* Grid Header */}
        <div className="grid grid-cols-5 border-b border-parchment/30 pb-3 font-mono text-[9px] tracking-[0.2em] text-ink/60 uppercase">
          <div>Timestamp</div>
          <div>Block</div>
          <div>Wallet Hash</div>
          <div>Cost</div>
          <div>Artifact Preview</div>
        </div>

        {/* Grid Rows */}
        {rows.map((row, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="group grid grid-cols-5 border-b border-parchment-border py-5 transition-colors duration-300 hover:bg-parchment-dim"
          >
            <div className="font-mono text-xs text-ink">{row.timestamp}</div>
            <div className="font-mono text-xs text-gold">{row.block}</div>
            <div className="font-mono text-xs text-ink">
              {row.wallet}
              <Copy className="ml-2 inline h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100 text-ink/40" />
            </div>
            <div className="font-mono text-xs text-parchment">{row.cost}</div>
            <div className="overflow-hidden">
              <p className="font-oracle text-sm italic text-parchment/70 transition-transform duration-300 group-hover:translate-x-1">
                &ldquo;{row.artifact}&rdquo;
              </p>
            </div>
          </motion.div>
        ))}

        {/* Decorative Bottom */}
        <div className="mt-12 flex items-center gap-4">
          <div className="h-px flex-1 bg-parchment-border" />
          <span className="font-mono text-[9px] tracking-[0.3em] text-ink/30 uppercase">
            END OF LEDGER
          </span>
          <div className="h-px flex-1 bg-parchment-border" />
        </div>
      </div>
    </section>
  );
}

// ─── FOOTER ─────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="border-t border-parchment-border px-6 py-16">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 md:flex-row">
        <div className="font-display text-sm font-bold tracking-[0.2em] text-parchment/40 uppercase">
          OMEN
        </div>
        <div className="font-mono text-[10px] tracking-widest text-ink/30 uppercase">
          THE DECENTRALIZED SYNTHESIZER
        </div>
        <div className="font-mono text-[10px] tracking-widest text-ink/30">
          © {new Date().getFullYear()} OMEN PROTOCOL
        </div>
      </div>
    </footer>
  );
}

// ─── MAIN PAGE ──────────────────────────────────────────────
export default function OmenPage() {
  const wallet = useWallet();
  const eth = useEthPrice();
  const ai = useAIStream();
  const [ledger, setLedger] = useState(LEDGER_ROWS);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const handleMint = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      const newBlock = `#19,847,${String(222 + ledger.length).padStart(4, "0")}`;
      const newRow = {
        timestamp: new Date()
          .toISOString()
          .replace("T", " ")
          .slice(0, 19) + " UTC",
        block: newBlock,
        wallet: wallet.address || "0x0000...0000",
        cost: "0.042 ETH",
        artifact: detail.text.slice(0, 80) + (detail.text.length > 80 ? "..." : ""),
      };
      setLedger((prev) => [newRow, ...prev]);
      setToast("TRANSACTION CONFIRMED IN BLOCK " + newBlock);
      ai.reset();
    };

    window.addEventListener("omen-mint", handleMint);
    return () => window.removeEventListener("omen-mint", handleMint);
  }, [ai, wallet.address, ledger.length]);

  return (
    <div className="flex min-h-screen flex-col bg-abyss">
      <Header wallet={wallet} eth={eth} />

      <main className="flex-1 pt-20">
        {/* Hero / Oracle Terminal */}
        <OracleTerminal ai={ai} wallet={wallet} />

        {/* Divider */}
        <div className="flex items-center justify-center px-6">
          <div className="mx-auto flex w-full max-w-7xl items-center gap-4">
            <div className="h-px flex-1 bg-parchment-border" />
            <span className="font-mono text-[9px] tracking-[0.4em] text-ink/30 uppercase">
              §
            </span>
            <div className="h-px flex-1 bg-parchment-border" />
          </div>
        </div>

        {/* On-Chain Ledger */}
        <Ledger rows={ledger} />
      </main>

      <Footer />

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <Toast message={toast} onClose={() => setToast(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
