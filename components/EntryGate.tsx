"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";

type Stage = "splash" | "choice" | "visitor";

const SPLASH_DURATION_MS = 2000;

interface EntryGateProps {
  children: ReactNode;
}

export default function EntryGate({ children }: EntryGateProps) {
  const [stage, setStage] = useState<Stage>("splash");

  useEffect(() => {
    const timer = setTimeout(() => setStage("choice"), SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  if (stage === "splash") {
    return (
      <div className="flex min-h-full flex-1 items-center justify-center">
        <h1 className="animate-fade-in-up bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl">
          LeadDesk Mini
        </h1>
      </div>
    );
  }

  if (stage === "choice") {
    return (
      <div className="flex min-h-full flex-1 items-center justify-center px-4">
        <div className="glass-panel animate-fade-in-up w-full max-w-sm p-8 text-center">
          <h1 className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-xl font-semibold text-transparent">
            LeadDesk Mini
          </h1>
          <p className="mt-1 text-sm text-gray-500">Continue as:</p>

          <div className="mt-6 flex flex-col gap-3">
            <button type="button" onClick={() => setStage("visitor")} className="glass-button-primary w-full">
              User
            </button>
            <Link href="/login" className="glass-button-secondary block w-full">
              Admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <div className="px-4 pt-4 sm:px-6">
        <button
          type="button"
          onClick={() => setStage("choice")}
          className="glass-button-secondary inline-flex items-center gap-1 px-4 py-2 text-sm"
        >
          ← Go back
        </button>
      </div>
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
