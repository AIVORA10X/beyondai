'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const PROMPT = 'یک اشتراک ChatGPT یک‌ماهه می‌خواهم';
const REPLIES = [
  { label: 'ChatGPT یک‌ماهه', price: '۸۵۰٬۰۰۰ تومان', href: '/order?product=chatgpt&plan=m1' },
  { label: 'Gemini یک‌ماهه', price: '۹۵۰٬۰۰۰ تومان', href: '/order?product=gemini&plan=m1' },
  { label: 'Manus یک‌ماهه', price: '۱٬۲۰۰٬۰۰۰ تومان', href: '/order?product=manus&plan=m1' },
];

export function PromptDemo() {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(PROMPT.length);
      return;
    }
    const t = setInterval(() => setN((v) => (v >= PROMPT.length ? v : v + 1)), 55);
    return () => clearInterval(t);
  }, []);
  const done = n >= PROMPT.length;
  return (
    <div className="pd">
      <div className="pd-head">
        <span className="pd-dot" aria-hidden />
        <span>بپرسید چه می‌خواهید</span>
      </div>
      <div className="pd-prompt" aria-label={PROMPT}>
        <span aria-hidden>{PROMPT.slice(0, n)}</span>
        {!done && <span className="pd-caret" aria-hidden />}
      </div>
      <div className="pd-replies" aria-live="polite">
        {done &&
          REPLIES.map((r) => (
            <Link key={r.href} href={r.href}>
              <span>{r.label}</span>
              <b>{r.price}</b>
            </Link>
          ))}
      </div>
    </div>
  );
}
