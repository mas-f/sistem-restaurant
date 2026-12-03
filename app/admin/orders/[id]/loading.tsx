import { AdminDetailSkeleton } from "@/components/page-skeleton";

/** Umpan balik langsung saat membuka detail order dari daftar. */
export default function OrderDetailLoading() {
  return <AdminDetailSkeleton rows={4} panels={2} showProgress />;
}
