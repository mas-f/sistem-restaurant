import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  CircleCheck,
  Clock,
  MapPin,
  Receipt,
  Users,
  Wallet,
} from "lucide-react";
import { ProductImage } from "@/components/customer/product-image";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import type { OrderDetail } from "@/lib/orders";
import type { KitchenStatus, PaymentMethod } from "@/lib/types";
import { rupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

const KITCHEN_STEPS: { key: KitchenStatus; label: string }[] = [
  { key: "NEW", label: "Baru" },
  { key: "ACCEPTED", label: "Diterima" },
  { key: "PREPARING", label: "Memasak" },
  { key: "READY", label: "Siap" },
];

const METHOD_LABEL: Record<PaymentMethod, string> = {
  QRIS: "QRIS",
  CASH: "Tunai",
};

function DateTime({ iso }: { iso?: string | null }) {
  if (!iso) return <span className="text-muted-foreground">-</span>;

  // Normalisasi format SQL ("YYYY-MM-DD HH:mm:ss.sss") menjadi ISO-8601 valid
  const hasTimezone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(iso);
  const withT = iso.replace(" ", "T");
  const normalizedIso = hasTimezone ? withT : `${withT}Z`;

  const date = new Date(normalizedIso);
  if (Number.isNaN(date.getTime())) {
    return <span className="text-muted-foreground">-</span>;
  }

  const tanggal = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);

  const jam = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);

  return (
    <span className="whitespace-nowrap">
      {tanggal}{" "}
      <span className="text-muted-foreground">{jam}</span>
    </span>
  );
}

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

export function OrderDetailScreen({
  order,
  backHref,
}: {
  order: OrderDetail;
  backHref: string;
}) {
  const table = order.session.table;
  const totalPortions = order.items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );
  const currentStep = KITCHEN_STEPS.findIndex(
    (step) => step.key === order.kitchenStatus
  );
  const receiptHref =
    order.payment && order.payment.status === "PAID"
      ? `/staff/cashier/receipt/${order.payment.code}`
      : null;

  return (
    <div className="space-y-5">
      <div>
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary hover:underline"
        >
          <ArrowLeft className="size-3.5" aria-hidden /> Kembali ke orders
        </Link>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-2xl font-extrabold">
              Order {order.code}
            </h1>
            <StatusBadge status={order.status} />
            <StatusBadge status={order.kitchenStatus} />
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5" aria-hidden />
              Meja {table.code} · {table.area}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden />
              <DateTime iso={order.createdAt} />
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

      {order.status === "CANCELLED" ? (
        <div className="flex items-center gap-2 rounded-xl border border-status-error-fg/30 bg-status-error-bg px-4 py-3 text-sm font-semibold text-status-error-fg">
          <CircleAlert className="size-4 shrink-0" aria-hidden />
          Order ini dibatalkan. Tidak ada item yang perlu disiapkan.
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <SummaryCard label="Total" value={rupiah(order.total)} />
        <SummaryCard
          label="Item"
          value={`${order.items.length} menu`}
          hint={`${totalPortions} porsi`}
        />
        <SummaryCard
          label="Pembayaran"
          value={order.paid ? "Lunas" : "Belum dibayar"}
          hint={order.payment ? METHOD_LABEL[order.payment.method] : undefined}
          tone={
            order.paid
              ? "text-status-available-fg"
              : "text-status-waiting-fg"
          }
        />
        <SummaryCard
          label="Meja"
          value={table.code}
          hint={`${table.area} · ${order.session.guests} tamu`}
        />
      </div>

      <section
        aria-label="Item pesanan"
        className="overflow-hidden rounded-xl border border-border bg-card"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-4 py-3">
          <h2 className="font-heading text-sm font-extrabold">Item Pesanan</h2>
          <span className="tnum text-xs text-muted-foreground">
            {order.items.length} menu · {totalPortions} porsi
          </span>
        </div>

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
                          <p className="font-semibold">{item.productName}</p>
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

        <div className="space-y-2 border-t border-border px-4 py-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-bold">Total</span>
            <span className="tnum font-extrabold">{rupiah(order.total)}</span>
          </div>
          {order.note ? (
            <p className="pt-1 text-xs text-muted-foreground">
              Catatan order: {order.note}
            </p>
          ) : null}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">

        <section
          aria-label="Sesi dan meja"
          className="rounded-xl border border-border bg-card p-4"
        >
          <h2 className="mb-3 font-heading text-sm font-extrabold">
            Sesi &amp; Meja
          </h2>
          <dl className="space-y-2 text-sm">
            <DetailRow
              label="Meja"
              value={`${table.code} · ${table.area}`}
            />
            <DetailRow label="Kapasitas" value={`${table.seats} kursi`} />
            <DetailRow
              label="Tamu"
              value={
                <span className="inline-flex items-center gap-1">
                  <Users className="size-3.5" aria-hidden />
                  {order.session.guests} orang
                </span>
              }
            />
            <DetailRow
              label="Sesi dibuka"
              value={<DateTime iso={order.session.openedAt} />}
            />
            <DetailRow
              label="Status tagihan"
              value={<StatusBadge status={order.session.billStatus} />}
            />
            {order.session.closedAt ? (
              <DetailRow
                label="Sesi ditutup"
                value={<DateTime iso={order.session.closedAt} />}
              />
            ) : null}
          </dl>
        </section>

        <section
          aria-label="Pembayaran"
          className="rounded-xl border border-border bg-card p-4"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-sm font-extrabold">Pembayaran</h2>
            {order.payment ? (
              <StatusBadge status={order.payment.status} />
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-status-waiting-bg px-2 py-0.5 text-xs font-semibold text-status-waiting-fg">
                <CircleAlert className="size-3" aria-hidden /> Belum dibayar
              </span>
            )}
          </div>

          {order.payment ? (
            <div className="space-y-3">
              <dl className="space-y-2 text-sm">
                <DetailRow
                  label="Kode"
                  value={
                    <span className="tnum">{order.payment.code}</span>
                  }
                />
                <DetailRow
                  label="Metode"
                  value={METHOD_LABEL[order.payment.method]}
                />
                <DetailRow
                  label="Kasir"
                  value={order.payment.cashierName ?? "—"}
                />
                <DetailRow
                  label="Waktu bayar"
                  value={<DateTime iso={order.payment.paidAt} />}
                />
                {order.payment.method === "CASH" ? (
                  <>
                    <DetailRow
                      label="Uang diterima"
                      value={
                        order.payment.amountReceived != null
                          ? rupiah(order.payment.amountReceived)
                          : "—"
                      }
                    />
                    <DetailRow
                      label="Kembalian"
                      value={
                        order.payment.change != null
                          ? rupiah(order.payment.change)
                          : "—"
                      }
                    />
                  </>
                ) : null}
              </dl>

              {receiptHref ? (
                <Link
                  href={receiptHref}
                  className={buttonVariants({
                    variant: "outline",
                    className:
                      "h-9 w-full rounded-full text-xs font-bold",
                  })}
                >
                  <Receipt className="size-3.5" aria-hidden /> Lihat struk
                </Link>
              ) : null}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border bg-secondary/40 px-3 py-4">
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                <Wallet className="size-4" aria-hidden /> Belum dibayar
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Pembayaran diproses kasir dari halaman kasir.
              </p>
            </div>
          )}
        </section>

        <section
          aria-label="Progres dapur"
          className="rounded-xl border border-border bg-card p-4"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-sm font-extrabold">
              Progres Dapur
            </h2>
            <StatusBadge status={order.kitchenStatus} />
          </div>

          <ol className="grid grid-cols-4 gap-2">
            {KITCHEN_STEPS.map((step, index) => {
              const reached = currentStep >= index;
              return (
                <li
                  key={step.key}
                  className="flex flex-col items-center gap-1.5 text-center"
                >
                  <span
                    className={cn(
                      "flex size-8 items-center justify-center rounded-full border text-xs font-bold",
                      reached
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-secondary text-muted-foreground"
                    )}
                  >
                    {reached ? (
                      <CheckCircle2 className="size-4" aria-hidden />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      reached ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {step.label}
                  </span>
                </li>
              );
            })}
          </ol>

          {order.status === "COMPLETED" ? (
            <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-status-available-fg">
              <CircleCheck className="size-3.5" aria-hidden /> Order selesai dan
              sudah disajikan.
            </p>
          ) : order.status === "CANCELLED" ? (
            <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-status-error-fg">
              <CircleAlert className="size-3.5" aria-hidden /> Progres dihentikan
              karena order dibatalkan.
            </p>
          ) : null}
        </section>

        <section
          aria-label="Informasi order"
          className="rounded-xl border border-border bg-card p-4"
        >
          <h2 className="mb-3 font-heading text-sm font-extrabold">
            Informasi Order
          </h2>
          <dl className="space-y-2 text-sm">
            <DetailRow
              label="Status order"
              value={<StatusBadge status={order.status} />}
            />
            <DetailRow
              label="Status dapur"
              value={<StatusBadge status={order.kitchenStatus} />}
            />
            <DetailRow
              label="Dibuat"
              value={<DateTime iso={order.createdAt} />}
            />
            <DetailRow
              label="Diperbarui"
              value={<DateTime iso={order.updatedAt} />}
            />
          </dl>
        </section>
      </div>
    </div>
  );
}
