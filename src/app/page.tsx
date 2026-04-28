"use client";

import { useEffect, useState } from "react";
import { getProducts, checkout } from "@/lib/api";
import { useCart } from "@/lib/cart-context";
import { Product, Transaction } from "@/types";

export default function POSPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [receipt, setReceipt] = useState<Transaction | null>(null);
  const { items, addItem, removeItem, updateQty, clearCart, total, count } = useCart();

  useEffect(() => {
    getProducts().then(setProducts).finally(() => setLoading(false));
  }, []);

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setCheckingOut(true);
    try {
      const tx = await checkout({
        items: items.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
      });
      setReceipt(tx);
      clearCart();
      getProducts().then(setProducts);
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "เกิดข้อผิดพลาด");
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24, alignItems: "start" }}>
      {/* Product Grid */}
      <div>
        <div className="page-header">
          <h1>◈ หน้าขาย</h1>
          <span className="text-muted" style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>
            {products.length} รายการ
          </span>
        </div>
        {loading ? (
          <div className="loading">กำลังโหลด...</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 12 }}>
            {products.map((p) => (
              <ProductCard key={p.id} product={p} onAdd={() => addItem(p)} />
            ))}
          </div>
        )}
      </div>

      {/* Cart */}
      <div className="card" style={{ position: "sticky", top: 76 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <h2>ตะกร้า {count > 0 && <span className="badge badge-yellow">{count}</span>}</h2>
          {items.length > 0 && (
            <button className="btn btn-sm" onClick={clearCart} style={{ color: "var(--text2)" }}>ล้าง</button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="empty" style={{ padding: "32px 0" }}>ยังไม่มีสินค้า</div>
        ) : (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
              {items.map((item) => (
                <CartRow
                  key={item.product.id}
                  item={item}
                  onRemove={() => removeItem(item.product.id)}
                  onQtyChange={(q) => updateQty(item.product.id, q)}
                />
              ))}
            </div>
            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16, marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)" }}>TOTAL</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 20, fontWeight: 600, color: "var(--accent)" }}>
                  ฿{total.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
            <button
              className="btn btn-primary"
              style={{ width: "100%", justifyContent: "center", padding: "12px" }}
              onClick={handleCheckout}
              disabled={checkingOut}
            >
              {checkingOut ? "กำลังบันทึก..." : "✓ ชำระเงิน"}
            </button>
          </>
        )}
      </div>

      {/* Receipt Modal */}
      {receipt && (
        <div className="overlay" onClick={() => setReceipt(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="text-green">✓ ชำระเงินสำเร็จ</h2>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)" }}>#{receipt.id}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 20 }}>
              {receipt.items?.map((item) => (
                <div key={item.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontFamily: "var(--font-mono)" }}>
                  <span>{item.product_name} × {item.quantity}</span>
                  <span>฿{item.subtotal.toLocaleString("th-TH", { minimumFractionDigits: 2 })}</span>
                </div>
              ))}
            </div>
            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16, display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)" }}>TOTAL</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 22, fontWeight: 600, color: "var(--accent)" }}>
                ฿{receipt.total_amount.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={() => setReceipt(null)}>
              ปิด
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ProductCard({ product, onAdd }: { product: Product; onAdd: () => void }) {
  const outOfStock = product.stock === 0;
  return (
    <div
      className="card"
      style={{ cursor: outOfStock ? "not-allowed" : "pointer", opacity: outOfStock ? 0.5 : 1, transition: "border-color 0.15s", padding: 16 }}
      onClick={!outOfStock ? onAdd : undefined}
      onMouseEnter={(e) => { if (!outOfStock) (e.currentTarget as HTMLDivElement).style.borderColor = "var(--accent)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border)"; }}
    >
      <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 500, marginBottom: 6 }}>{product.name}</div>
      <div style={{ fontFamily: "var(--font-mono)", fontSize: 18, fontWeight: 600, color: "var(--accent)", marginBottom: 8 }}>
        ฿{product.price.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
      </div>
      <span className={`badge ${outOfStock ? "badge-red" : "badge-green"}`}>
        {outOfStock ? "หมด" : `คงเหลือ ${product.stock}`}
      </span>
    </div>
  );
}

function CartRow({ item, onRemove, onQtyChange }: { item: { product: Product; quantity: number }; onRemove: () => void; onQtyChange: (q: number) => void }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", borderBottom: "1px solid var(--border)" }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontFamily: "var(--font-mono)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.product.name}</div>
        <div style={{ fontSize: 11, color: "var(--text2)", fontFamily: "var(--font-mono)" }}>
          ฿{(item.product.price * item.quantity).toLocaleString("th-TH", { minimumFractionDigits: 2 })}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <button className="btn btn-sm" onClick={() => onQtyChange(item.quantity - 1)} style={{ padding: "2px 8px" }}>−</button>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, minWidth: 20, textAlign: "center" }}>{item.quantity}</span>
        <button className="btn btn-sm" onClick={() => onQtyChange(item.quantity + 1)} disabled={item.quantity >= item.product.stock} style={{ padding: "2px 8px" }}>+</button>
      </div>
      <button className="btn btn-sm btn-danger" onClick={onRemove} style={{ padding: "2px 8px" }}>×</button>
    </div>
  );
}