import { AdminCardGridSkeleton } from "@/components/page-skeleton";

/** Supplier ditampilkan sebagai grid kartu. */
export default function SuppliersLoading() {
  return <AdminCardGridSkeleton items={6} columns={3} />;
}
