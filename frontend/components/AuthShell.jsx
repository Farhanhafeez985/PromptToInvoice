import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Sparkles, ShieldCheck, Zap, FileText } from "lucide-react";
import Footer from "@/components/Footer";

const BENEFITS = [
  {
    icon: Sparkles,
    title: "AI invoice generation",
    text: "Turn a plain-text job description into a ready-to-edit invoice.",
  },
  {
    icon: Zap,
    title: "Fast, focused workflow",
    text: "Create, preview, and manage every invoice in a few clicks.",
  },
  {
    icon: ShieldCheck,
    title: "Secure by default",
    text: "Your account and business data are protected with token auth.",
  },
  {
    icon: FileText,
    title: "Branded documents",
    text: "Add your logo, stamp, and signature to every invoice.",
  },
];

export default function AuthShell({ mode = "login", children }) {
  const isLogin = mode === "login";

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/30">
      <header className="sticky top-0 z-40 border-b border-white/60 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="group inline-flex items-center gap-2">
            <Image
              src="/logo.png"
              alt="PromptToInvoice"
              width={256}
              height={256}
              priority
              className="h-9 w-9 object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-lg font-bold text-transparent">
              PromptToInvoice
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-gray-600 transition-colors duration-200 hover:bg-white hover:text-gray-900 sm:inline-flex"
            >
              <ArrowLeft className="h-4 w-4" />
              Home
            </Link>
            <Link
              href={isLogin ? "/signup" : "/login"}
              className="inline-flex items-center rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm transition-all duration-200 hover:border-blue-200 hover:text-blue-700 hover:shadow"
            >
              {isLogin ? "Create account" : "Sign in"}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-16 lg:py-16">
          <section className="hidden lg:block">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 p-10 text-white shadow-2xl shadow-indigo-500/20">
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-cyan-300/20 blur-2xl" />

              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI-powered invoicing
                </span>

                <h2 className="mt-6 text-3xl font-bold leading-tight xl:text-4xl">
                  Invoices that write themselves.
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-blue-100">
                  Describe the work, and PromptToInvoice turns it into a
                  professional, branded invoice you can send in seconds.
                </p>

                <ul className="mt-8 space-y-4">
                  {BENEFITS.map(({ icon: Icon, title, text }) => (
                    <li key={title} className="flex gap-3">
                      <span className="mt-0.5 flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-white/15">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold">
                          {title}
                        </span>
                        <span className="block text-xs leading-relaxed text-blue-100/90">
                          {text}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 rounded-2xl border border-white/15 bg-white/10 p-4 text-xs text-blue-50">
                  Free to get started. No credit card required.
                </div>
              </div>
            </div>
          </section>

          <section className="w-full">{children}</section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
