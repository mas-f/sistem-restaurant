import { AdminCardGridSkeleton } from "@/components/page-skeleton";

/** Meja ditampilkan sebagai grid kartu status. */
export default function TablesLoading() {
  return <AdminCardGridSkeleton items={10} columns={5} />;
}
