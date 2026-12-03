import { Skeleton } from "@/components/ui/skeleton";

/**
 * Kerangka tampilan saat segmen halaman masih menunggu data server.
 * Dipakai oleh `loading.tsx` supaya navigasi langsung memberi umpan balik
 * (bukan layar beku) sementara beberapa round trip database selesai.
 */

function LoadingAnnouncer({ label }: { label: string }) {
  return <span className="sr-only">{label}</span>;
}

function PageHeaderSkeleton() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-7 w-48" />
      <Skeleton className="h-4 w-full max-w-md" />
    </div>
  );
}

function FilterBarSkeleton({ pills = 4 }: { pills?: number }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Skeleton className="h-9 w-full max-w-56 rounded-lg" />
      {Array.from({ length: pills }).map((_, index) => (
        <Skeleton key={index} className="h-8 w-20 rounded-full" />
      ))}
    </div>
  );
}

function ListCardSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <div className="border-b border-border px-4 py-3">
        <Skeleton className="h-4 w-28" />
      </div>
      <div className="divide-y divide-border">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="flex items-center gap-3 px-4 py-3">
            <Skeleton className="size-11 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="h-3 w-3/5" />
            </div>
            <Skeleton className="h-6 w-20 shrink-0 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Halaman admin generik: judul, filter, lalu daftar. */
export function AdminPageSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="space-y-5" role="status" aria-live="polite">
      <LoadingAnnouncer label="Memuat halaman admin…" />
      <PageHeaderSkeleton />
      <FilterBarSkeleton />
      <ListCardSkeleton rows={rows} />
    </div>
  );
}

/** Daftar menu: baris dengan thumbnail gambar produk. */
export function AdminMenuSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-5" role="status" aria-live="polite">
      <LoadingAnnouncer label="Memuat daftar menu…" />
      <PageHeaderSkeleton />
      <FilterBarSkeleton pills={5} />
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="divide-y divide-border">
          {Array.from({ length: rows }).map((_, index) => (
            <div key={index} className="flex items-center gap-3 px-4 py-3">
              <Skeleton className="size-14 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-2/3" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-6 w-24 shrink-0 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Layar staf (kitchen/cashier/orders) yang memakai lebar penuh. */
export function StaffPageSkeleton({ columns = 4 }: { columns?: number }) {
  return (
    <div
      className="min-h-dvh space-y-4 bg-background px-4 py-4 lg:px-6"
      role="status"
      aria-live="polite"
    >
      <LoadingAnnouncer label="Memuat layar staf…" />
      <div className="flex flex-wrap items-center gap-3">
        <Skeleton className="size-9 rounded-lg" />
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3 w-24" />
        </div>
        <Skeleton className="ml-auto h-9 w-full max-w-56 rounded-lg" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: columns }).map((_, column) => (
          <div key={column} className="space-y-3">
            <Skeleton className="h-8 w-full rounded-lg" />
            {Array.from({ length: 3 }).map((_, card) => (
              <div
                key={card}
                className="space-y-2 rounded-xl border border-border bg-card p-3 shadow-xs"
              >
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-16 w-full rounded-lg" />
                <Skeleton className="h-8 w-full rounded-lg" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Alur tamu (menu meja, keranjang, pelacakan pesanan). */
export function OrderPageSkeleton() {
  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-5xl space-y-4 px-4 py-5"
      role="status"
      aria-live="polite"
    >
      <LoadingAnnouncer label="Memuat halaman pesanan…" />
      <div className="flex items-center gap-3">
        <Skeleton className="size-9 rounded-lg" />
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3 w-28" />
        </div>
      </div>
      <Skeleton className="h-9 w-full rounded-full" />
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex gap-3 rounded-xl border border-border bg-card p-3 shadow-xs"
          >
            <Skeleton className="size-20 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-3/5" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-4/5" />
              <Skeleton className="h-5 w-24" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Halaman detail admin (order & payment): tombol kembali, judul + status,
 * kartu ringkasan, kartu item, lalu panel info. Dipakai `loading.tsx` di
 * segmen `[id]` supaya klik "Detail" langsung menampilkan kerangka halaman.
 */
export function AdminDetailSkeleton({
  sections = 1,
  rows = 3,
  panels = 2,
  showProgress = false,
}: {
  sections?: number;
  rows?: number;
  panels?: number;
  showProgress?: boolean;
}) {
  return (
    <div className="space-y-5" role="status" aria-live="polite">
      <LoadingAnnouncer label="Memuat detail…" />

      <div>
        <Skeleton className="h-3.5 w-36" />
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-8 w-64 max-w-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-28" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="space-y-2 rounded-xl border border-border bg-card p-4"
          >
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-3 w-16" />
          </div>
        ))}
      </div>

      {Array.from({ length: sections }).map((_, section) => (
        <div
          key={section}
          className="overflow-hidden rounded-xl border border-border bg-card"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="divide-y divide-border">
            {Array.from({ length: rows }).map((_, row) => (
              <div key={row} className="flex items-center gap-3 px-4 py-3">
                <Skeleton className="size-10 shrink-0 rounded-md" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-2/5" />
                  <Skeleton className="h-3 w-3/5" />
                </div>
                <Skeleton className="hidden h-4 w-16 shrink-0 sm:block" />
                <Skeleton className="h-4 w-8 shrink-0" />
                <Skeleton className="h-4 w-20 shrink-0" />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-border px-4 py-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
      ))}

      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: panels }).map((_, panel) => (
          <div
            key={panel}
            className="space-y-3 rounded-xl border border-border bg-card p-4"
          >
            <Skeleton className="h-4 w-32" />
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, row) => (
                <div
                  key={row}
                  className="flex items-center justify-between gap-3"
                >
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-3.5 w-20" />
                </div>
              ))}
            </div>
          </div>
        ))}

        {showProgress ? (
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: 4 }).map((_, step) => (
                <div
                  key={step}
                  className="flex flex-col items-center gap-1.5"
                >
                  <Skeleton className="size-8 rounded-full" />
                  <Skeleton className="h-3 w-12" />
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** Form admin (create/edit): judul, kartu isian, lalu tombol aksi. */
export function AdminFormSkeleton({
  fields = 5,
  columns = 1,
  wide = false,
}: {
  fields?: number;
  columns?: 1 | 2;
  wide?: boolean;
}) {
  return (
    <div className="space-y-5" role="status" aria-live="polite">
      <LoadingAnnouncer label="Memuat formulir…" />
      <PageHeaderSkeleton />

      <div
        className={`space-y-4 rounded-xl border border-border bg-card p-5 shadow-xs ${
          wide ? "w-full" : "max-w-lg"
        }`}
      >
        <div
          className={
            columns === 2 ? "grid gap-5 sm:grid-cols-2" : "space-y-4"
          }
        >
          {Array.from({ length: fields }).map((_, index) => (
            <div key={index} className="space-y-1.5">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-3 w-32" />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Skeleton className="h-10 w-28 rounded-full" />
          <Skeleton className="h-10 w-24 rounded-full" />
        </div>
      </div>
    </div>
  );
}

/** Daftar berbentuk kartu: kategori, meja, supplier, dan QR meja. */
export function AdminCardGridSkeleton({
  items = 6,
  columns = 3,
  variant = "default",
}: {
  items?: number;
  columns?: 2 | 3 | 5;
  variant?: "default" | "qr";
}) {
  const cols =
    columns === 5
      ? "grid-cols-2 sm:grid-cols-3 xl:grid-cols-5"
      : columns === 2
        ? "sm:grid-cols-2"
        : "sm:grid-cols-2 xl:grid-cols-3";

  return (
    <div className="space-y-5" role="status" aria-live="polite">
      <LoadingAnnouncer label="Memuat daftar…" />
      <PageHeaderSkeleton />
      <FilterBarSkeleton pills={2} />

      <div className={`grid gap-3 ${cols}`}>
        {Array.from({ length: items }).map((_, index) => (
          <div
            key={index}
            className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-xs"
          >
            {variant === "qr" ? (
              <>
                <Skeleton className="aspect-square w-full rounded-lg" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-3 w-24" />
              </>
            ) : (
              <>
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Dashboard admin: kartu KPI lalu panel ringkasan. */
export function AdminDashboardSkeleton({
  panels = 2,
  rows = 5,
}: {
  panels?: number;
  rows?: number;
}) {
  return (
    <div className="space-y-6" role="status" aria-live="polite">
      <LoadingAnnouncer label="Memuat dashboard…" />
      <PageHeaderSkeleton />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="space-y-2 rounded-xl border border-border bg-card p-4"
          >
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-3 w-16" />
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: panels }).map((_, panel) => (
          <div
            key={panel}
            className="space-y-3 rounded-xl border border-border bg-card p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-16" />
            </div>
            <div className="space-y-3">
              {Array.from({ length: rows }).map((_, row) => (
                <div key={row} className="flex items-center gap-3">
                  <Skeleton className="size-9 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-2/5" />
                    <Skeleton className="h-3 w-3/5" />
                  </div>
                  <Skeleton className="h-4 w-16 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Struk pembayaran 80mm sebelum data kwitansi selesai dimuat. */
export function ReceiptSkeleton() {
  return (
    <div
      className="min-h-dvh bg-muted/40 px-4 py-8"
      role="status"
      aria-live="polite"
    >
      <LoadingAnnouncer label="Memuat struk…" />
      <div className="mx-auto w-full max-w-[80mm] space-y-3">
        <div className="flex gap-2">
          <Skeleton className="h-10 flex-1 rounded-full" />
          <Skeleton className="size-10 rounded-full" />
        </div>

        <div className="space-y-4 rounded-lg border border-border bg-card p-4">
          <div className="space-y-2 text-center">
            <Skeleton className="mx-auto h-6 w-32" />
            <Skeleton className="mx-auto h-3 w-40" />
          </div>

          <div className="space-y-2 border-y border-dashed border-border py-3">
            {Array.from({ length: 4 }).map((_, row) => (
              <div key={row} className="flex justify-between gap-3">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </div>

          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, row) => (
              <div key={row} className="flex justify-between gap-3">
                <Skeleton className="h-3 w-32" />
                <Skeleton className="h-3 w-16" />
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t border-dashed border-border pt-3">
            <div className="flex justify-between gap-3">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
