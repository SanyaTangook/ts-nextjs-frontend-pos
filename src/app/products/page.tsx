"use client";

import { useEffect, useState } from "react";
import { getProducts, createProduct, updateProduct, deleteProduct } from "@/lib/api";
import { Product, CreateProductRequest } from "@/types";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"create" | "edit" | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState({ name: "", price: "", stock: "" });
  const [saving, setSaving] = useState(false);

  const load = () => getProducts().then(setProducts).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", price: "", stock: "" });
    setModal("create");
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({ name: p.name, price: String(p.price), stock: String(p.stock) });
    setModal("edit");
  };

  const handleSave = async () => {
    if (!form.name || !form.price) return;
    setSaving(true);
    try {
      const body: CreateProductRequest = {
        name: form.name,
        price: parseFloat(form.price),
        stock: parseInt(form.stock) || 0,
      };
      if (modal === "edit" && editing) {
        await updateProduct(editing.id, body);
      } else {
        await createProduct(body);
      }
      setModal(null);
      load();
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : "เกิดข้อผิดพลาด");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("ลบสินค้านี้?")) return;
    await deleteProduct(id);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h1>◈ สินค้า</h1>
        <button className="btn btn-primary" onClick={openCreate}>+ เพิ่มสินค้า</button>
      </div>

      <div className="card">
        {loading ? <div className="loading">กำลังโหลด...</div> : products.length === 0 ? (
          <div className="empty">ยังไม่มีสินค้า</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>ID</th><th>ชื่อสินค้า</th><th>ราคา</th><th>คงเหลือ</th><th>อัปเดต</th><th></th></tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="text-muted">#{p.id}</td>
                    <td style={{ fontWeight: 500 }}>{p.name}</td>
                    <td className="text-accent">฿{p.price.toLocaleString("th-TH", { minimumFractionDigits: 2 })}</td>
                    <td>
                      <span className={`badge ${p.stock === 0 ? "badge-red" : p.stock < 5 ? "badge-yellow" : "badge-green"}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="text-muted" style={{ fontSize: 11 }}>{new Date(p.updated_at).toLocaleDateString("th-TH")}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-sm" onClick={() => openEdit(p)}>แก้ไข</button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}>ลบ</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{modal === "create" ? "เพิ่มสินค้า" : "แก้ไขสินค้า"}</h2>
              <button className="btn btn-sm" onClick={() => setModal(null)}>×</button>
            </div>
            <div className="form-group">
              <label>ชื่อสินค้า</label>
              <input placeholder="เช่น น้ำดื่ม 600ml" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>ราคา (บาท)</label>
              <input type="number" placeholder="0.00" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>
            <div className="form-group">
              <label>จำนวนในสต็อก</label>
              <input type="number" placeholder="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setModal(null)}>ยกเลิก</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? "กำลังบันทึก..." : "บันทึก"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}