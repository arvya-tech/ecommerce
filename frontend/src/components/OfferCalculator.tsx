'use client';

import React, { useEffect, useRef } from 'react';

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

      <section style={{
        position: 'relative',
        maxWidth: '1240px',
        margin: '0 auto 32px',
        padding: '32px 36px',
        borderRadius: '24px',
        background: 'radial-gradient(circle at 92% 10%, rgba(184,134,11,.10), transparent 28%), linear-gradient(135deg, #fffaf5 0%, #f7f0e6 100%)',
        display: 'grid',
        gridTemplateColumns: 'minmax(0,1fr) 310px',
        alignItems: 'center',
        gap: '32px',
        overflow: 'hidden',
        border: '1px solid rgba(184,134,11,.14)',
        boxSizing: 'border-box',
      }}>
        {/* Decorative circle */}
        <div style={{
          content: '""',
          position: 'absolute',
          width: '150px',
          height: '150px',
          borderRadius: '50%',
          right: '-65px',
          top: '-75px',
          background: 'rgba(184,134,11,.05)',
          pointerEvents: 'none',
        }} />

        {/* Left: Text Content */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '7px 14px',
            borderRadius: '999px',
            background: '#1f1f1f',
            color: '#e4b650',
            fontSize: '10px',
            fontWeight: 800,
            letterSpacing: '1.6px',
            textTransform: 'uppercase',
            marginBottom: '14px',
          }}>
            ✦ Ashadam Sale
          </span>

          <h2 style={{
            margin: '0 0 12px',
            color: '#1f1f1f',
            fontSize: 'clamp(26px, 3.2vw, 40px)',
            lineHeight: 1.08,
            fontWeight: 500,
            letterSpacing: '-1px',
            fontFamily: 'Georgia, serif',
          }}>
            Pair Two Sarees. Unlock{' '}
            <span style={{ color: '#b8860b' }}>90% OFF.</span>
          </h2>

          <p style={{
            maxWidth: '620px',
            margin: 0,
            color: '#69635d',
            fontSize: '14px',
            lineHeight: 1.65,
          }}>
            Select one saree from the Sale Collection and pair it with a matching-value saree from the Discount Collection. The second saree receives an exclusive 90% discount.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginTop: '20px' }}>
            <a href="#" style={{
              minHeight: '36px',
              padding: '10px 18px',
              borderRadius: '999px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              textDecoration: 'none',
              fontSize: '10px',
              fontWeight: 800,
              letterSpacing: '1px',
              textTransform: 'uppercase',
              background: 'linear-gradient(135deg, #b8860b, #d4aa48)',
              color: '#fff',
              boxShadow: '0 8px 18px rgba(184,134,11,.22)',
              transition: 'transform .25s ease',
            }}>
              Shop Sale <span style={{ fontSize: '14px' }}>→</span>
            </a>
            <a href="#" style={{
              minHeight: '36px',
              padding: '10px 18px',
              borderRadius: '999px',
              display: 'inline-flex',
              alignItems: 'center',
              textDecoration: 'none',
              fontSize: '10px',
              fontWeight: 800,
              letterSpacing: '1px',
              textTransform: 'uppercase',
              background: 'rgba(255,255,255,.9)',
              color: '#1f1f1f',
              border: '1px solid rgba(184,134,11,.3)',
              transition: 'transform .25s ease',
            }}>
              Shop Discount
            </a>
          </div>
        </div>

        {/* Right: Savings Card */}
        <div className="offer-card" style={{
          position: 'relative',
          zIndex: 2,
          padding: '22px',
          borderRadius: '20px',
          background: 'rgba(255,255,255,.94)',
          border: '1px solid rgba(184,134,11,.14)',
          boxShadow: '0 14px 35px rgba(40,30,16,.10)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '18px' }}>
            <span style={{ color: '#968d84', fontSize: '10px', letterSpacing: '1.5px', textTransform: 'uppercase', fontWeight: 700 }}>
              Example Savings
            </span>
            <span className="offer-badge" style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '8px 14px',
              borderRadius: '999px',
              background: 'linear-gradient(135deg, #b8860b, #d4aa48)',
              color: '#fff',
              fontSize: '11px',
              fontWeight: 800,
              boxShadow: '0 6px 16px rgba(184,134,11,.25)',
            }}>
              90% OFF
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: '10px' }}>
            <div>
              <small style={{ display: 'block', marginBottom: '4px', color: '#9b948d', fontSize: '10px' }}>Original</small>
              <strong ref={originalRef} style={{ display: 'block', color: '#1f1f1f', fontSize: '24px', lineHeight: 1.1, fontWeight: 800 }}>
                ₹2,000
              </strong>
            </div>
            <div className="offer-arrow" style={{ color: '#b8860b', fontSize: '22px' }}>→</div>
            <div style={{ textAlign: 'right' }}>
              <small style={{ display: 'block', marginBottom: '4px', color: '#9b948d', fontSize: '10px' }}>You Pay</small>
              <strong ref={payRef} style={{ display: 'block', color: '#1f1f1f', fontSize: '24px', lineHeight: 1.1, fontWeight: 800 }}>
                ₹200
              </strong>
            </div>
          </div>

          <div ref={savingRef} style={{
            marginTop: '16px',
            padding: '11px 12px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #eef8ef, #e0f3e3)',
            color: '#316d3a',
            textAlign: 'center',
            fontSize: '14px',
            fontWeight: 800,
          }}>
            You Save ₹1,800
          </div>
        </div>
      </section>
    </>
  );
}
