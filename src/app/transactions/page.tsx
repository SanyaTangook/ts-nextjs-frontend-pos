"use client";

import { useEffect, useState } from "react";
import { getTransactions, getTransaction } from "@/lib/api";
import { Transaction } from "@/types";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<Transaction | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    getTransactions().then(setTransactions).finally(() => setLoading(false));
  }, []);

  const openDetail = async (id: number) => {
    setLoadingDetail(true);
    const tx = await getTransaction(id);
    setDetail(tx);
    setLoadingDetail(false);
  };

  return (
    <div>
      <div className="page-header">
        <h1>◈ ประวัติการขาย</h1>
        <span className="text-muted" style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>{transactions.length} รายการ</span>
      </div>

      <div className="card">
        {loading ? <div className="loading">กำลังโหลด...</div> : transactions.length === 0 ? (
          <div className="empty">ยังไม่มีรายการ</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>ID</th><th>ยอดรวม</th><th>วันที่</th><th>เวลา</th><th></th></tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const dt = new Date(tx.created_at);
                  return (
                    <tr key={tx.id}>
                      <td className="text-muted">#{tx.id}</td>
                      <td className="text-accent" style={{ fontWeight: 600 }}>฿{tx.total_amount.toLocaleString("th-TH", { minimumFractionDigits: 2 })}</td>
                      <td>{dt.toLocaleDateString("th-TH", { day: "2-digit", month: "short", year: "numeric" })}</td>
                      <td className="text-muted" style={{ fontSize: 12 }}>{dt.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}</td>
                      <td><button className="btn btn-sm" onClick={() => openDetail(tx.id)}>ดูรายละเอียด</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(detail || loadingDetail) && (
        <div className="overlay" onClick={() => setDetail(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            {loadingDetail ? <div className="loading">กำลังโหลด...</div> : detail ? (
              <>
                <div className="modal-header">
                  <h2>รายการ #{detail.id}</h2>
                  <span className="text-muted" style={{ fontSize: 12, fontFamily: "var(--font-mono)" }}>{new Date(detail.created_at).toLocaleString("th-TH")}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 20 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text2)", fontFamily: "var(--font-mono)", paddingBottom: 6, borderBottom: "1px solid var(--border)" }}>
                    <span>สินค้า</span><span>จำนวน × ราคา = ยอด</span>
                  </div>
                  {detail.items?.map((item) => (
                    <div key={item.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontFamily: "var(--font-mono)" }}>
                      <span>{item.product_name}</span>
                      <span className="text-muted">
                        {item.quantity} × ฿{item.unit_price.toFixed(2)} = <span className="text-accent">฿{item.subtotal.toLocaleString("th-TH", { minimumFractionDigits: 2 })}</span>
                      </span>
                    </div>
                  ))}
                </div>
                <div style={{ borderTop: "1px solid var(--border2)", paddingTop: 16, display: "flex", justifyContent: "space-between", marginBottom: 24 }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text2)" }}>TOTAL</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 22, fontWeight: 600, color: "var(--accent)" }}>
                    ฿{detail.total_amount.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <button className="btn" style={{ width: "100%", justifyContent: "center" }} onClick={() => setDetail(null)}>ปิด</button>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}