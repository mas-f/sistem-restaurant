import { AdminCardGridSkeleton } from "@/components/page-skeleton";

/** QR meja ditampilkan sebagai grid kartu QR. */
export default function QrTablesLoading() {
  return <AdminCardGridSkeleton items={10} columns={5} variant="qr" />;
}
