import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  CircleAlert,
  Clock,
  CreditCard,
  MapPin,
  Receipt,
  Users,
  Wallet,
} from "lucide-react";
import { ProductImage } from "@/components/customer/product-image";
import { DateTime } from "@/components/detail-date";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import type { PaymentDetail } from "@/lib/orders";
import type { PaymentMethod, PaymentStatus } from "@/lib/types";
import { rupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

const METHOD_LABEL: Record<PaymentMethod, string> = {
  QRIS: "QRIS",
  CASH: "Tunai",
};

const STATUS_NOTICE: Partial<
  Record<
    PaymentStatus,
    { icon: typeof CircleAlert; title: string; description: string; cls: string }
  >
> = {
  PENDING: {
    icon: Clock,
    title: "Pembayaran belum dikonfirmasi",
    description: "Transaksi ini masih menunggu penyelesaian.",
    cls: "border-status-waiting-fg/30 bg-status-waiting-bg text-status-waiting-fg",
  },
  FAILED: {
    icon: CircleAlert,
    title: "Pembayaran gagal",
    description: "Periksa kembali transaksi bersama kasir.",
    cls: "border-status-error-fg/30 bg-status-error-bg text-status-error-fg",
  },
  REFUNDED: {
    icon: CircleAlert,
    title: "Dana sudah dikembalikan",
    description: "Pembayaran ini sudah direfund ke pelanggan.",
    cls: "border-border bg-muted text-muted-foreground",
  },
};

function SummaryCard({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs font-semibold text-muted-foreground">{label}</p>
      <p
        className={cn(
          "tnum mt-1.5 font-heading text-lg font-extrabold",
          tone
        )}
      >
        {value}
      </p>
      {hint ? (
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right font-semibold">{value}</dd>
    </div>
  );
}

export function PaymentDetailScreen({
  payment,
  backHref,
}: {
  payment: PaymentDetail;
  backHref: string;
}) {
  const table = payment.session.table;
  const totalItems = payment.orders.reduce(
    (sum, order) =>
      sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0
  );
  const receiptHref =
    payment.status === "PAID"
      ? `/staff/cashier/receipt/${payment.code}`
      : null;
  const notice = STATUS_NOTICE[payment.status];

  return (
    <div className="space-y-5">
      <div>
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary hover:underline"
        >
          <ArrowLeft className="size-3.5" aria-hidden /> Kembali ke payments
        </Link>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-2xl font-extrabold">
              Pembayaran {payment.code}
            </h1>
            <StatusBadge status={payment.status} />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
              <CreditCard className="size-3" aria-hidden />
              {METHOD_LABEL[payment.method]}
            </span>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden />
              <DateTime iso={payment.paidAt} />
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="size-3.5" aria-hidden />
              Kasir: {payment.cashierName ?? "—"}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5" aria-hidden />
              Meja {table.code} · {table.area}
            </span>
          </p>
        </div>

        {receiptHref ? (
          <Link
            href={receiptHref}
            className={buttonVariants({
              className: "h-9 rounded-full px-4 text-sm font-bold",
            })}
          >
            <Receipt className="size-4" aria-hidden /> Lihat struk
          </Link>
        ) : null}
      </div>

      {notice ? (
        <div
          className={cn(
            "flex items-start gap-2 rounded-xl border px-4 py-3 text-sm font-semibold",
            notice.cls
          )}
        >
          <notice.icon className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            {notice.title}
            <span className="mt-0.5 block text-xs font-normal opacity-80">
              {notice.description}
            </span>
          </span>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <SummaryCard label="Total Dibayar" value={rupiah(payment.amount)} />
        <SummaryCard
          label="Order"
          value={`${payment.orders.length} order`}
          hint={`${totalItems} item`}
        />
        <SummaryCard
          label="Metode"
          value={METHOD_LABEL[payment.method]}
          hint={
            payment.method === "CASH" && payment.amountReceived != null
              ? `Diterima ${rupiah(payment.amountReceived)}`
              : payment.method === "QRIS"
                ? "Pembayaran digital"
                : undefined
          }
        />
        <SummaryCard
          label="Meja"
          value={table.code}
          hint={`${table.area} · ${payment.session.guests} tamu`}
        />
      </div>

      <section aria-label="Order yang dibayar" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-heading text-sm font-extrabold">
            Order yang Dibayar
          </h2>
          <span className="tnum text-xs text-muted-foreground">
            {payment.orders.length} order · {totalItems} item
          </span>
        </div>

        {payment.orders.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card px-4 py-8 text-center text-sm text-muted-foreground">
            Tidak ada order yang tercatat pada pembayaran ini.
          </div>
        ) : (
          payment.orders.map((order) => (
            <article
              key={order.id}
              className="overflow-hidden rounded-xl border border-border bg-card"
            >
              <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="tnum font-bold hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    {order.code}
                  </Link>
                  <StatusBadge status={order.status} />
                  <StatusBadge status={order.kitchenStatus} />
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <DateTime iso={order.createdAt} />
                  <span className="tnum font-bold text-foreground">
                    {rupiah(order.total)}
                  </span>
                </div>
              </header>

              {order.items.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-secondary/60 text-left text-xs font-bold tracking-wide text-muted-foreground uppercase">
                        <th className="px-4 py-2.5">Produk</th>
                        <th className="px-4 py-2.5 text-right">Harga</th>
                        <th className="px-4 py-2.5 text-center">Qty</th>
                        <th className="px-4 py-2.5 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {order.items.map((item) => (
                        <tr key={item.id} className="hover:bg-secondary/40">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="relative size-10 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                                <ProductImage
                                  src={item.imageUrl ?? ""}
                                  alt=""
                                  sizes="40px"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold">
                                  {item.productName}
                                </p>
                                {item.note ? (
                                  <p className="text-xs text-muted-foreground">
                                    Catatan: {item.note}
                                  </p>
                                ) : null}
                              </div>
                            </div>
                          </td>
                          <td className="tnum px-4 py-3 text-right text-muted-foreground">
                            {rupiah(item.unitPrice)}
                          </td>
                          <td className="tnum px-4 py-3 text-center font-semibold">
                            {item.quantity}
                          </td>
                          <td className="tnum px-4 py-3 text-right font-bold">
                            {rupiah(item.unitPrice * item.quantity)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="px-4 py-6 text-sm text-muted-foreground">
                  Tidak ada item pada order ini.
                </p>
              )}

              <div className="flex items-center justify-between border-t border-border px-4 py-2 text-sm">
                <span className="text-muted-foreground">Total order</span>
                <span className="tnum font-bold">{rupiah(order.total)}</span>
              </div>

              {order.note ? (
                <p className="border-t border-border px-4 py-2 text-xs text-muted-foreground">
                  Catatan order: {order.note}
                </p>
              ) : null}
            </article>
          ))
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section
          aria-label="Informasi pembayaran"
          className="rounded-xl border border-border bg-card p-4"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-sm font-extrabold">
              Informasi Pembayaran
            </h2>
            <StatusBadge status={payment.status} />
          </div>
          <dl className="space-y-2 text-sm">
            <DetailRow
              label="Kode"
              value={<span className="tnum">{payment.code}</span>}
            />
            <DetailRow label="Metode" value={METHOD_LABEL[payment.method]} />
            <DetailRow label="Jumlah" value={rupiah(payment.amount)} />
            {payment.method === "CASH" ? (
              <>
                <DetailRow
                  label="Uang diterima"
                  value={
                    payment.amountReceived != null
                      ? rupiah(payment.amountReceived)
                      : "—"
                  }
                />
                <DetailRow
                  label="Kembalian"
                  value={
                    payment.change != null ? rupiah(payment.change) : "—"
                  }
                />
              </>
            ) : null}
            <DetailRow label="Kasir" value={payment.cashierName ?? "—"} />
            <DetailRow
              label="Waktu bayar"
              value={<DateTime iso={payment.paidAt} />}
            />
            <DetailRow
              label="Dibuat"
              value={<DateTime iso={payment.createdAt} />}
            />
            <DetailRow
              label="Diperbarui"
              value={<DateTime iso={payment.updatedAt} />}
            />
          </dl>

          {receiptHref ? (
            <Link
              href={receiptHref}
              className={buttonVariants({
                variant: "outline",
                className: "mt-3 h-9 w-full rounded-full text-xs font-bold",
              })}
            >
              <Receipt className="size-3.5" aria-hidden /> Lihat struk
            </Link>
          ) : null}
        </section>

        <section
          aria-label="Sesi dan meja"
          className="rounded-xl border border-border bg-card p-4"
        >
          <h2 className="mb-3 font-heading text-sm font-extrabold">
            Sesi &amp; Meja
          </h2>
          <dl className="space-y-2 text-sm">
            <DetailRow label="Meja" value={`${table.code} · ${table.area}`} />
            <DetailRow label="Kapasitas" value={`${table.seats} kursi`} />
            <DetailRow
              label="Tamu"
              value={
                <span className="inline-flex items-center gap-1">
                  <Users className="size-3.5" aria-hidden />
                  {payment.session.guests} orang
                </span>
              }
            />
            <DetailRow
              label="Sesi dibuka"
              value={<DateTime iso={payment.session.openedAt} />}
            />
            <DetailRow
              label="Status tagihan"
              value={<StatusBadge status={payment.session.billStatus} />}
            />
            {payment.session.closedAt ? (
              <DetailRow
                label="Sesi ditutup"
                value={<DateTime iso={payment.session.closedAt} />}
              />
            ) : null}
            {payment.status !== "PAID" ? (
              <DetailRow
                label="Status pembayaran"
                value={
                  <span className="inline-flex items-center gap-1 text-status-waiting-fg">
                    <Wallet className="size-3.5" aria-hidden />
                    {payment.status === "FAILED"
                      ? "Gagal"
                      : payment.status === "REFUNDED"
                        ? "Dikembalikan"
                        : "Menunggu"}
                  </span>
                }
              />
            ) : null}
          </dl>
        </section>
      </div>
    </div>
  );
}
