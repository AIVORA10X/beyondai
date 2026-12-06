import Link from 'next/link';
import { getProducts } from '@/lib/catalog';
import { getPlansMap } from '@/lib/plans-db';
import { PRODUCT_PLANS, type Plan } from '@/lib/plans';
import { Header } from '@/components/Header';
import { SiteFooter } from '@/components/SiteFooter';
import { ProductCard } from '@/components/ProductCard';
import { SectionHead } from '@/components/SectionHead';
import { PromptDemo } from '@/components/PromptDemo';

const FEATURES = [
  { icon: '۱', title: 'مسیر شفاف', text: 'از انتخاب تا تحویل، هر مرحله در حساب کاربری قابل پیگیری است.' },
  { icon: '۲', title: 'بدون رمز شما', text: 'رمز یا کد یک‌بارمصرف حساب‌های شخصی‌تان را نمی‌گیریم و ذخیره نمی‌کنیم.' },
  { icon: '۳', title: 'پرداخت بعد از تأیید', text: 'اول سفارش بررسی می‌شود؛ مبلغ نهایی قبل از پرداخت اعلام می‌گردد.' },
  { icon: '۴', title: 'پشتیبانی فارسی', text: 'از بخش تیکت سؤال بپرسید؛ پاسخ با جزئیات و به فارسی است.' },
] as const;

const STEPS = [
  { n: '۱', title: 'ساخت حساب', text: 'ثبت‌نام کنید و وارد پنل خود شوید.' },
  { n: '۲', title: 'انتخاب پلن', text: 'ابزار و مدت اشتراک را انتخاب کنید.' },
  { n: '۳', title: 'تأیید و پرداخت', text: 'بعد از اعلام مبلغ، از زرین‌پال پرداخت کنید.' },
  { n: '۴', title: 'تحویل', text: 'اطلاعات تحویل در حساب کاربری نمایش داده می‌شود.' },
] as const;

const FAQS = [
  {
    q: 'آیا باید همین الان پرداخت کنم؟',
    a: 'خیر. ابتدا سفارش ثبت و بررسی می‌شود. مبلغ نهایی و راهنمای پرداخت بعد از تأیید اعلام می‌شود.',
  },
  {
    q: 'رمز حساب ChatGPT یا Gemini از من گرفته می‌شود؟',
    a: 'خیر. BeyondAI رمز یا کد یک‌بارمصرف حساب‌های شما را درخواست و ذخیره نمی‌کند.',
  },
  {
    q: 'چطور وضعیت سفارش را ببینم؟',
    a: 'پس از ورود، در بخش حساب کاربری وضعیت هر سفارش به‌صورت مرحله‌ای نمایش داده می‌شود.',
  },
  {
    q: 'اگر سؤال داشتم چطور پشتیبانی بگیرم؟',
    a: 'از بخش پشتیبانی در حساب کاربری تیکت بسازید یا از صفحه تماس اقدام کنید.',
  },
] as const;

export default async function Home() {
  let plansMap: Record<string, Plan[]> = PRODUCT_PLANS;
  try {
    plansMap = await getPlansMap();
  } catch {
    /* پلن‌های پیش‌فرض */
  }
  let products: Awaited<ReturnType<typeof getProducts>> = [];
  try {
    products = await getProducts();
  } catch {
    products = [];
  }
  if (products.length === 0) {
    const { DEFAULT_PRODUCTS } = await import('@/lib/catalog');
    products = DEFAULT_PRODUCTS;
  }

  return (
    <main>
      <Header />

      <section className="hero" aria-labelledby="hero-title">
        <p className="eyebrow">
          <span aria-hidden />
          سفارش اشتراک ابزارهای هوش مصنوعی
        </p>
        <h1 id="hero-title">اکانت و اشتراک ابزارهای هوش مصنوعی</h1>
        <p>
          پلن را انتخاب کنید و سفارش بدهید. مبلغ نهایی قبل از پرداخت تأیید می‌شود.
          رمز حساب شخصی شما را نمی‌گیریم.
        </p>
        <div className="hero-cta">
          <a className="primary" href="#products">
            دیدن محصولات
          </a>
          <Link href="/register" className="secondary-btn">
            ساخت حساب
          </Link>
        </div>
        <div className="hero-note">
          <span>پرداخت فقط بعد از تأیید</span>
          <span>پشتیبانی فارسی با تیکت</span>
          <span>پیگیری مرحله‌ای سفارش</span>
        </div>
      </section>

      <section className="products" id="products" aria-labelledby="products-title">
        <SectionHead
          center
          title="محصولات و پلن‌ها"
          subtitle="هر محصول پلن‌های فعال دارد. تحویل فوری فقط وقتی موجودی کافی باشد."
        />
        <PromptDemo />
        <div className="grid">
          {[...products]
            .sort((a, b) => Number(b.status === 'active') - Number(a.status === 'active'))
            .map((p) => (
              <ProductCard key={p.id} product={p} plans={plansMap[p.id] || []} />
            ))}
        </div>
      </section>

      <section className="features" aria-labelledby="features-title">
        <SectionHead center title="چرا BeyondAI" subtitle="تمرکز روی شفافیت مسیر خرید و امنیت اطلاعات شما." />
        <div className="features-grid">
          {FEATURES.map((f) => (
            <article className="feature-card" key={f.title}>
              <div className="feature-icon" aria-hidden>
                {f.icon}
              </div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="how" aria-labelledby="how-title">
        <SectionHead center title="مراحل خرید" subtitle="چهار گام ساده از ثبت‌نام تا تحویل." />
        <div className="steps">
          {STEPS.map((s) => (
            <article className="step" key={s.n}>
              <div className="step-num" aria-hidden>
                {s.n}
              </div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="faq" aria-labelledby="faq-title">
        <SectionHead center title="سؤالات متداول" />
        <div className="faq-grid">
          {FAQS.map((item) => (
            <details className="faq-item" key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="cta-band">
        <h2>آماده سفارش هستید؟</h2>
        <p>حساب بسازید، پلن را انتخاب کنید و وضعیت را در داشبورد دنبال کنید.</p>
        <div className="hero-cta">
          <Link href="/register" className="primary">
            ساخت حساب
          </Link>
          <Link href="/login" className="secondary-btn">
            ورود
          </Link>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
