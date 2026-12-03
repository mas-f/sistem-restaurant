import { AdminDetailSkeleton } from "@/components/page-skeleton";

/** Resep produk: header produk lalu daftar bahan yang dipakai. */
export default function ProductRecipeLoading() {
  return <AdminDetailSkeleton rows={4} panels={2} />;
}
