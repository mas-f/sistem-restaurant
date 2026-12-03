"use client";

import Link from "next/link";
import { ChevronRight, ClipboardList } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { TimeLabel } from "@/components/time-label";
import { rupiah } from "@/lib/format";
import type { Order } from "@/lib/types";

/**
 * Tabel order tanpa state — dipakai halaman admin (berpaginasi) dan staff
 * (tanpa pagination) agar tampilan keduanya tidak menyimpang.
 */
export function OrdersTable({
  orders,
  detailHref,
  emptyTitle = "Tidak ada order",
  emptyHint = "Coba ubah filter atau kata kunci.",
}: {
  orders: Order[];
  /** Bila diisi, kode order dan kolom Aksi membuka halaman detail. */
  detailHref?: (order: Order) => string;
  emptyTitle?: string;
  emptyHint?: string;
}) {
  const hasActions = Boolean(detailHref);

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-14 text-center">
        <ClipboardList className="size-6 text-muted-foreground" aria-hidden />
        <p className="text-sm font-semibold">{emptyTitle}</p>
        <p className="text-xs text-muted-foreground">{emptyHint}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-secondary/60 text-left text-xs font-bold tracking-wide text-muted-foreground uppercase">
            <th className="px-4 py-2.5">Order</th>
            <th className="px-4 py-2.5">Meja</th>
            <th className="px-4 py-2.5">Item</th>
            <th className="px-4 py-2.5 text-right">Total</th>
            <th className="px-4 py-2.5">Waktu</th>
            <th className="px-4 py-2.5">Status</th>
            {hasActions ? (
              <th className="px-4 py-2.5 text-right">Aksi</th>
            ) : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {orders.map((order) => {
            const total =
              order.total ??
              order.items.reduce(
                (sum, item) =>
                  sum + (item.unitPrice + item.modifierDelta) * item.quantity,
                0
              );
            const href = detailHref?.(order);

            return (
              <tr key={order.id} className="hover:bg-secondary/40">
                <td className="tnum px-4 py-3 font-semibold">
                  {href ? (
                    <Link
                      href={href}
                      className="hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      {order.code}
                    </Link>
                  ) : (
                    order.code
                  )}
                </td>
                <td className="px-4 py-3 font-bold">{order.tableCode}</td>
                <td className="max-w-56 truncate px-4 py-3 text-muted-foreground">
                  {order.items
                    .map((item) => `${item.quantity}× ${item.productName}`)
                    .join(", ")}
                </td>
                <td className="tnum px-4 py-3 text-right font-bold">
                  {rupiah(total)}
                </td>
                <td className="tnum px-4 py-3 text-muted-foreground">
                  <TimeLabel iso={order.createdAt} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={order.status} />
                </td>
                {href ? (
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={href}
                      className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-bold transition hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      Detail
                      <ChevronRight className="size-3.5" aria-hidden />
                    </Link>
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
