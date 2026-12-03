import { AdminCardGridSkeleton } from "@/components/page-skeleton";

/** Kategori ditampilkan sebagai grid kartu. */
export default function CategoriesLoading() {
  return <AdminCardGridSkeleton items={6} columns={3} />;
}
