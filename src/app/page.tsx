'use client';

import Link from 'next/link';

export default function Home() {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-[#f8fafc]">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-50 via-white to-white" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-[800px] h-[520px] rounded-full bg-transparent-100/40 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[420px] h-[420px] rounded-full bg-transparent-50/50 blur-3xl" />
        <div className="absolute top-1/2 left-0 w-[360px] h-[360px] rounded-full bg-sky-50/40 blur-3xl" />
      </div>

      <div className="relative max-w-3xl text-center px-4">
        <span className="inline-flex items-center gap-2 rounded-full bg-transparent-100/70 px-4 py-1.5 text-xs font-semibold text-brand-700 border border-brand-200/60 mb-5">
          <span className="w-2 h-2 rounded-full bg-transparent-500 animate-pulse" />
          Service booking & management
        </span>

        <h1 className="text-5xl font-extrabold leading-[1.1] tracking-tight text-balance text-pretty text-slate-900 sm:text-6xl md:text-7xl">
          Book services,{' '}
          <span className="text-brand-600">care for your space.</span>
        </h1>

        <p className="mt-5 text-lg text-slate-500 max-w-xl mx-auto text-pretty">
          From haircuts to home maintenance — find trusted professionals in your
          area and book the perfect service in just a few clicks.
        </p>

        <div className="mt-9 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/services"
            className="inline-flex text-white items-center justify-center gap-2 font-medium rounded-lg bg-black-600 text-white px-6 py-3 text-base hover:bg-transparent-700 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
          >
            Browse services
            <span aria-hidden="true">→</span>
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 font-medium rounded-lg border border-slate-200 bg-white text-slate-700 px-6 py-3 text-base hover:bg-slate-50 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-400/30"
          >
            Get started
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-3 gap-6 max-w-md mx-auto text-center">
          <div>
            <p className="text-3xl font-bold text-slate-900">100%</p>
            <p className="text-xs text-slate-500 mt-0.5">Trusted pros</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-slate-900">5k+</p>
            <p className="text-xs text-slate-500 mt-0.5">Bookings</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-slate-900">4.9/5</p>
            <p className="text-xs text-slate-500 mt-0.5">Rating</p>
          </div>
        </div>
      </div>
    </div>
  );
}
