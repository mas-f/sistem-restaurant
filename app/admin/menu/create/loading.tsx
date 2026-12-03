import { AdminFormSkeleton } from "@/components/page-skeleton";

/** Form produk lebih lebar dan memakai dua kolom. */
export default function CreateProductLoading() {
  return <AdminFormSkeleton fields={6} columns={2} wide />;
}
