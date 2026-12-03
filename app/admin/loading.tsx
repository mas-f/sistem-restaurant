import { AdminDashboardSkeleton } from "@/components/page-skeleton";

/** Fallback untuk halaman admin yang belum punya loading khusus. */
export default function AdminLoading() {
  return <AdminDashboardSkeleton />;
}
