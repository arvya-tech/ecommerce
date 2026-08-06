import './globals.css';
import React from 'react';

export const metadata = {
  title: 'Varnam Handlooms | Buy Pure Mangalagiri & Kanchi Pattu Sarees Online in India',
  description: 'Shop authentic Varnam handloom sarees — Mangalagiri Pattu, Kanchi Silk, Kota Doria and more. Curated from India\'s finest weavers. Free shipping above ₹999.',
  keywords: 'Varnam Handlooms, handloom sarees, Mangalagiri Pattu, Kanchi silk, Kota saree, Banarasi silk, Indian sarees online',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Razorpay */}
        <script src="https://checkout.razorpay.com/v1/checkout.js" async />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
