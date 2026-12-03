import { AdminFormSkeleton } from "@/components/page-skeleton";

/** Form produk lebih lebar dan memakai dua kolom. */
export default function EditProductLoading() {
  return <AdminFormSkeleton fields={6} columns={2} wide />;
}
