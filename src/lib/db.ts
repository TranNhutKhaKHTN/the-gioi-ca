import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { DB, Order, Product, User } from "./types";
import { SEED } from "./seed";
import { applyFilters, type Filters } from "./filters";

/**
 * Lớp lưu trữ đơn giản bằng file JSON (data/db.json) cho MVP.
 * Mọi chỗ khác chỉ gọi các hàm bên dưới, nên sau này đổi sang
 * Postgres/Supabase/Prisma chỉ cần viết lại file này.
 *
 * LƯU Ý: file JSON không dùng được trên hosting serverless (Vercel…)
 * vì ổ đĩa không lưu lại. Chạy trên VPS thì ổn.
 */

const DB_PATH = path.join(process.cwd(), "data", "db.json");

let queue: Promise<unknown> = Promise.resolve();

async function readDB(): Promise<DB> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    return JSON.parse(raw) as DB;
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      await writeDB(SEED);
      return structuredClone(SEED);
    }
    throw err;
  }
}

async function writeDB(db: DB) {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  const tmp = DB_PATH + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, DB_PATH);
}

/** Chạy tuần tự các thao tác ghi để tránh ghi đè lẫn nhau */
function mutate<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const db = await readDB();
    const result = await fn(db);
    await writeDB(db);
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

/* ---------- Sản phẩm ---------- */

export async function listProducts(opts?: {
  includeDrafts?: boolean;
  category?: string;
  categories?: string[];
  q?: string;
  /** Bộ lọc đầy đủ từ URL (lọc chạy trên server) */
  filters?: Filters;
}) {
  const db = await readDB();
  let items = db.products;
  if (!opts?.includeDrafts) items = items.filter((p) => p.status === "published");
  if (opts?.category) items = items.filter((p) => p.category === opts.category);
  if (opts?.categories) items = items.filter((p) => opts.categories!.includes(p.category));
  if (opts?.q) {
    const q = normalize(opts.q);
    items = items.filter((p) => normalize(p.name + " " + p.description).includes(q));
  }
  if (opts?.filters) return applyFilters(items, opts.filters, normalize);
  return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getProduct(id: string) {
  const db = await readDB();
  return db.products.find((p) => p.id === id) ?? null;
}

export async function createProduct(
  data: Omit<Product, "id" | "createdAt" | "updatedAt">,
) {
  return mutate((db) => {
    const now = new Date().toISOString();
    const product: Product = { ...data, id: shortId(), createdAt: now, updatedAt: now };
    db.products.push(product);
    return product;
  });
}

export async function updateProduct(id: string, data: Partial<Product>) {
  return mutate((db) => {
    const p = db.products.find((x) => x.id === id);
    if (!p) throw new Error("Không tìm thấy sản phẩm");
    Object.assign(p, data, { id, updatedAt: new Date().toISOString() });
    return p;
  });
}

export async function deleteProduct(id: string) {
  return mutate((db) => {
    db.products = db.products.filter((p) => p.id !== id);
  });
}

/* ---------- Đơn hàng ---------- */

export async function listOrders() {
  const db = await readDB();
  return [...db.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createOrder(data: Omit<Order, "id" | "createdAt" | "status">) {
  return mutate((db) => {
    // trừ tồn kho
    for (const item of data.items) {
      const p = db.products.find((x) => x.id === item.productId);
      if (p) p.stock = Math.max(0, p.stock - item.qty);
    }
    const order: Order = {
      ...data,
      id: "DH" + Date.now().toString().slice(-8),
      status: "moi",
      createdAt: new Date().toISOString(),
    };
    db.orders.push(order);
    return order;
  });
}

export async function updateOrderStatus(id: string, status: Order["status"]) {
  return mutate((db) => {
    const o = db.orders.find((x) => x.id === id);
    if (o) o.status = status;
  });
}

/* ---------- Tài khoản khách ---------- */

export async function getUser(id: string) {
  const db = await readDB();
  return db.users?.find((u) => u.id === id) ?? null;
}

export async function getUserByPhone(phone: string) {
  const db = await readDB();
  return db.users?.find((u) => u.phone === phone) ?? null;
}

/** Trả về null nếu số điện thoại đã có tài khoản */
export async function createUser(data: Omit<User, "id" | "createdAt">) {
  return mutate((db) => {
    db.users ??= [];
    if (db.users.some((u) => u.phone === data.phone)) return null;
    const user: User = { ...data, id: shortId(), createdAt: new Date().toISOString() };
    db.users.push(user);
    return user;
  });
}

/* ---------- tiện ích ---------- */

function shortId() {
  return randomUUID().replace(/-/g, "").slice(0, 10);
}

export function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}
