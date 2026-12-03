import { AdminDetailSkeleton } from "@/components/page-skeleton";

/** Umpan balik langsung saat membuka detail pembayaran dari daftar. */
export default function PaymentDetailLoading() {
  return <AdminDetailSkeleton sections={2} rows={2} panels={2} />;
}
