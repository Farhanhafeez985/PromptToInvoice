import React from "react";
import Image from "next/image";

export function Spinner({ className = "h-8 w-8" }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block animate-spin rounded-full border-2 border-blue-100 border-t-blue-600 ${className}`}
    />
  );
}

export function PageLoader({ label = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 p-10 text-gray-500">
      <Spinner />
      <p className="animate-pulse text-sm">{label}</p>
    </div>
  );
}

export default function FullScreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-50 via-blue-50/40 to-indigo-50/30">
      <div className="flex flex-col items-center gap-6">
        <div className="relative flex h-28 w-28 items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-blue-100" />
          <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-r-indigo-500 border-t-blue-600" />
          <div className="absolute inset-2 rounded-full bg-white/70 backdrop-blur-sm" />
          <Image
            src="/logo.png"
            alt="PromptToInvoice"
            width={256}
            height={256}
            priority
            className="relative h-16 w-16 animate-pulse object-contain"
          />
        </div>

        <div className="text-center">
          <p className="text-sm font-semibold tracking-wide text-gray-700">
            Loading your workspace
          </p>
          <p className="mt-1 text-xs text-gray-400">PromptToInvoice</p>
        </div>

        <div className="h-1 w-40 overflow-hidden rounded-full bg-blue-100">
          <div className="loader-bar h-full w-1/2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500" />
        </div>
      </div>
    </div>
  );
}
