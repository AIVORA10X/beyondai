import Link from 'next/link';
import type { Product } from '@/lib/catalog';
import { statusText } from '@/lib/catalog';
import type { Plan } from '@/lib/plans';
import { ProductIcon } from '@/components/ProductIcon';

export function ProductCard({ product, plans: allPlans = [] }: { product: Product; plans?: Plan[] }) {
  const plans = product.status === 'active' ? allPlans : [];
  return (
    <article className="product-card">
      {product.tag ? <span className="product-tag">{product.tag}</span> : null}
      <ProductIcon id={product.id} name={product.name} />
      <div className="card-top">
        <span className={`status ${product.status}`}>{statusText[product.status]}</span>
      </div>
      <div className="category">{product.category}</div>
      <h3>{product.name}</h3>
      <p className="short-desc">{product.shortDesc}</p>
      {product.features.length > 0 ? (
        <ul className="feature-list">
          {product.features.slice(0, 3).map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      ) : null}
      {plans.length > 0 ? (
        <ul className="plan-list" aria-label={`پلن‌های ${product.name}`}>
          {plans.map((pl) => (
            <li key={pl.id}>
              <span>{pl.label}</span>
              <strong>{pl.amount.toLocaleString('fa-IR')} تومان</strong>
              {pl.auto && pl.stock === 0 ? (
                <span className="soldout">ناموجود</span>
              ) : (
                <Link href={`/order?product=${product.id}&plan=${pl.id}`} className="order-btn">
                  {pl.auto ? 'خرید و تحویل فوری' : 'خرید'}
                </Link>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="card-bottom">
          <span className="price">{product.priceLabel}</span>
          <Link href={`/order?product=${product.id}`} className="order-btn">
            {product.status === 'active' ? 'سفارش' : 'درخواست بررسی'}
          </Link>
        </div>
      )}
      <small>{product.deliveryNote}</small>
    </article>
  );
}
