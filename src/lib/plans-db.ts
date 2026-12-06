import { ensureSchema, getSql } from './db';
import { PRODUCT_PLANS, type Plan } from './plans';

export type AdminPlan = Plan & { productId: string; active: boolean; auto: boolean; available: number; sold: number };

async function seed() {
  const sql = getSql();
  const c = await sql`SELECT COUNT(*)::int AS c FROM plans`;
  if (Number(c[0]?.c || 0) > 0) return;
  for (const [productId, plans] of Object.entries(PRODUCT_PLANS)) {
    for (const [i, p] of plans.entries()) {
      await sql`INSERT INTO plans (product_id, id, label, amount, sort) VALUES (${productId}, ${p.id}, ${p.label}, ${p.amount}, ${i}) ON CONFLICT DO NOTHING`;
    }
  }
}

/** پلن‌های فعال برای فروشگاه؛ برای پلن‌های تحویل خودکار موجودی هم می‌آید */
export async function getPlansMap(): Promise<Record<string, Plan[]>> {
  await ensureSchema();
  await seed();
  const sql = getSql();
  const rows = await sql`
    SELECT p.product_id, p.id, p.label, p.amount, p.auto,
      (SELECT COUNT(*)::int FROM stock s WHERE s.product_id = p.product_id AND s.plan_id = p.id AND s.status = 'available') AS stock
    FROM plans p WHERE p.active ORDER BY p.product_id, p.sort, p.amount`;
  const map: Record<string, Plan[]> = {};
  for (const r of rows) {
    (map[String(r.product_id)] ||= []).push({
      id: String(r.id),
      label: String(r.label),
      amount: Number(r.amount),
      auto: Boolean(r.auto),
      stock: Number(r.stock),
    });
  }
  return map;
}

export async function getAdminPlans(): Promise<AdminPlan[]> {
  await ensureSchema();
  await seed();
  const sql = getSql();
  const rows = await sql`
    SELECT p.*,
      (SELECT COUNT(*)::int FROM stock s WHERE s.product_id = p.product_id AND s.plan_id = p.id AND s.status = 'available') AS available,
      (SELECT COUNT(*)::int FROM stock s WHERE s.product_id = p.product_id AND s.plan_id = p.id AND s.status = 'sold') AS sold
    FROM plans p ORDER BY p.product_id, p.sort, p.amount`;
  return rows.map((r) => ({
    productId: String(r.product_id),
    id: String(r.id),
    label: String(r.label),
    amount: Number(r.amount),
    active: Boolean(r.active),
    auto: Boolean(r.auto),
    available: Number(r.available),
    sold: Number(r.sold),
  }));
}

export async function upsertPlan(p: { productId: string; id: string; label: string; amount: number; active: boolean; auto: boolean }) {
  await ensureSchema();
  const sql = getSql();
  await sql`
    INSERT INTO plans (product_id, id, label, amount, active, auto)
    VALUES (${p.productId}, ${p.id}, ${p.label}, ${p.amount}, ${p.active}, ${p.auto})
    ON CONFLICT (product_id, id) DO UPDATE SET label = ${p.label}, amount = ${p.amount}, active = ${p.active}, auto = ${p.auto}`;
}

export async function deletePlan(productId: string, id: string) {
  await ensureSchema();
  const sql = getSql();
  await sql`DELETE FROM plans WHERE product_id = ${productId} AND id = ${id}`;
}

export async function addStock(productId: string, planId: string, lines: string[]): Promise<number> {
  await ensureSchema();
  const sql = getSql();
  let n = 0;
  for (const line of lines.map((l) => l.trim()).filter(Boolean)) {
    await sql`INSERT INTO stock (product_id, plan_id, payload) VALUES (${productId}, ${planId}, ${line})`;
    n++;
  }
  return n;
}

/** یک اکانت آماده برمی‌دارد. اگر قبلاً برای همین سفارش برداشته شده، همان را برمی‌گرداند. */
export async function claimStock(order: { id: string; productId: string; planId?: string }): Promise<string | null> {
  if (!order.planId) return null;
  await ensureSchema();
  const sql = getSql();
  const plan = await sql`SELECT auto FROM plans WHERE product_id = ${order.productId} AND id = ${order.planId}`;
  if (!plan[0]?.auto) return null;
  const done = await sql`SELECT payload FROM stock WHERE order_id = ${order.id} LIMIT 1`;
  if (done[0]) return String(done[0].payload);
  const rows = await sql`
    UPDATE stock SET status = 'sold', order_id = ${order.id}, sold_at = NOW()
    WHERE id = (
      SELECT id FROM stock
      WHERE product_id = ${order.productId} AND plan_id = ${order.planId} AND status = 'available'
      ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED)
    RETURNING payload`;
  return rows[0] ? String(rows[0].payload) : null;
}
