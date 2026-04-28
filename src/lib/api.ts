import { Product, CreateProductRequest, UpdateProductRequest, Transaction, CheckoutRequest } from "@/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://pos-bk-eccaa8.9sanya.dpdns.org/api";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json();
}

export const getProducts = () => apiFetch<Product[]>("/products");
export const getProduct = (id: number) => apiFetch<Product>(`/products/${id}`);
export const createProduct = (body: CreateProductRequest) =>
  apiFetch<Product>("/products", { method: "POST", body: JSON.stringify(body) });
export const updateProduct = (id: number, body: UpdateProductRequest) =>
  apiFetch<Product>(`/products/${id}`, { method: "PUT", body: JSON.stringify(body) });
export const deleteProduct = (id: number) =>
  apiFetch<void>(`/products/${id}`, { method: "DELETE" });

export const getTransactions = () => apiFetch<Transaction[]>("/transactions");
export const getTransaction = (id: number) => apiFetch<Transaction>(`/transactions/${id}`);

export const checkout = (body: CheckoutRequest) =>
  apiFetch<Transaction>("/checkout", { method: "POST", body: JSON.stringify(body) });