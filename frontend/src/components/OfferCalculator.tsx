'use client';

import React, { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';

const offers = [
  { original: '₹2,000', pay: '₹200', save: '₹1,800' },
  { original: '₹3,500', pay: '₹350', save: '₹3,150' },
  { original: '₹2,750', pay: '₹275', save: '₹2,475' },
  { original: '₹5,500', pay: '₹550', save: '₹4,950' },
  { original: '₹8,000', pay: '₹800', save: '₹7,200' },
  { original: '₹4,250', pay: '₹425', save: '₹3,825' },
  { original: '₹6,500', pay: '₹650', save: '₹5,850' },
];

export default function OfferCalculator() {
  const originalRef = useRef<HTMLSpanElement>(null);
  const payRef = useRef<HTMLSpanElement>(null);
  const savingRef = useRef<HTMLDivElement>(null);
  const offerIndexRef = useRef(0);
  const animatingRef = useRef(false);

  useEffect(() => {
    function typeValue(el: HTMLElement, value: string, speed: number): Promise<void> {
      return new Promise((resolve) => {
        el.textContent = '';
        el.classList.add('calc-typing');
        let i = 0;
        const t = setInterval(() => {
          el.textContent += value.charAt(i);
          i++;
          if (i >= value.length) {
            clearInterval(t);
            setTimeout(() => {
              el.classList.remove('calc-typing');
              resolve();
            }, 150);
          }
        }, speed);
      });
    }

    async function showNext() {
      if (animatingRef.current) return;
      animatingRef.current = true;
      const offer = offers[offerIndexRef.current];
      if (originalRef.current) await typeValue(originalRef.current, offer.original, 40);
      if (payRef.current) await typeValue(payRef.current, offer.pay, 45);
      if (savingRef.current) savingRef.current.textContent = `You Save ${offer.save}`;
      offerIndexRef.current = (offerIndexRef.current + 1) % offers.length;
      animatingRef.current = false;
    }

    showNext();
    const interval = setInterval(showNext, 3200);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <style>{`
        .offer-card { animation: offerFloat 4s ease-in-out infinite; }
        .offer-badge { animation: offerPulse 2s ease-in-out infinite; }
        .offer-arrow { animation: offerArrow 1.4s ease-in-out infinite; }
        .calc-typing { border-right: 2px solid #b8860b; }
        @keyframes offerPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.04); }
        }
        @keyframes offerArrow {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(4px); }
        }
        @keyframes offerFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
      `}</style>

      <section className="relative max-w-6xl mx-4 sm:mx-auto my-8 p-5 sm:p-10 rounded-3xl bg-gradient-to-br from-[#FFFDF8] via-[#F7F0E6] to-[#FFFDF6] border border-[#B8860B]/20 shadow-xs overflow-hidden">
        {/* Decorative circle */}
        <div className="absolute -top-16 -right-16 w-36 h-36 rounded-full bg-[#B8860B]/5 pointer-events-none" />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center relative z-10">
          
          {/* Left: Text Content */}
          <div className="md:col-span-7 space-y-4 text-left">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1F1F1F] text-[#E4B650] text-[10px] font-extrabold uppercase tracking-widest">
              ✦ Ashadam Sale
            </span>

            <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl font-medium text-slate-900 tracking-tight leading-tight">
              Pair Two Sarees. Unlock{' '}
              <span className="text-[#B8860B] font-semibold">90% OFF.</span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xl">
              Select one saree from the Sale Collection and pair it with a matching-value saree from the Discount Collection. The second saree receives an exclusive 90% discount.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="/collection/ashadam-sale"
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#B8860B] to-[#D4AA48] text-white text-xs font-bold uppercase tracking-wider shadow-md hover:scale-105 transition-all inline-flex items-center justify-center gap-2"
              >
                <span>Shop Sale</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />
              </a>
              <a
                href="/shop"
                className="px-5 py-2.5 rounded-full bg-white/90 text-slate-900 border border-[#B8860B]/30 text-xs font-bold uppercase tracking-wider hover:bg-white transition-all inline-flex items-center"
              >
                Shop Discount
              </a>
            </div>
          </div>

          {/* Right: Savings Card */}
          <div className="md:col-span-5 w-full">
            <div className="offer-card relative z-10 p-4 sm:p-6 rounded-2xl bg-white/95 border border-[#B8860B]/20 shadow-lg space-y-4">
              
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Example Savings
                </span>
                <span className="offer-badge px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#B8860B] to-[#D4AA48] text-white text-xs font-extrabold shadow-sm">
                  90% OFF
                </span>
              </div>

              <div className="grid grid-cols-3 items-end gap-1 sm:gap-2 text-center py-2">
                <div className="flex flex-col items-center justify-center">
                  <small className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Original</small>
                  <strong ref={originalRef} className="block font-sans font-numeric text-base sm:text-2xl font-extrabold text-slate-900 leading-none h-7 flex items-center justify-center">
                    ₹2,000
                  </strong>
                </div>

                <div className="flex flex-col items-center justify-center">
                  <small className="block text-[10px] text-transparent select-none uppercase mb-1">&nbsp;</small>
                  <div className="offer-arrow text-[#B8860B] h-7 flex items-center justify-center">
                    <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center">
                  <small className="block text-[10px] text-slate-400 font-bold uppercase mb-1">You Pay</small>
                  <strong ref={payRef} className="block font-sans font-numeric text-base sm:text-2xl font-extrabold text-[#E6004C] leading-none h-7 flex items-center justify-center">
                    ₹200
                  </strong>
                </div>
              </div>

              <div
                ref={savingRef}
                className="py-2.5 px-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-center text-xs sm:text-sm font-extrabold"
              >
                You Save ₹1,800
              </div>

            </div>
          </div>

        </div>
      </section>
    </>
  );
}
