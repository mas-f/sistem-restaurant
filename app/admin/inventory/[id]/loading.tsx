import { AdminDetailSkeleton } from "@/components/page-skeleton";

/** Detail bahan baku: KPI, riwayat stok, dan panel informasi. */
export default function IngredientDetailLoading() {
  return <AdminDetailSkeleton rows={5} panels={2} />;
}
