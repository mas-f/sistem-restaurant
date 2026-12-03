import { notFound } from "next/navigation";
import { OrderDetailScreen } from "@/components/admin/order-detail-screen";
import { ORDER_QUERY_MAX, parseOrderStatusFilter } from "@/lib/order-filters";
import { getOrderDetail } from "@/lib/orders";

export const instant = false;

interface OrderDetailSearchParams {
  q?: string;
  status?: string;
  page?: string;
}

export default async function AdminOrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<OrderDetailSearchParams>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);

  const order = await getOrderDetail(id);
  if (!order) notFound();

  // Filter daftar dibawa lewat query agar tombol kembali mengembalikan
  // pengguna ke halaman/filter yang sama.
  const q =
    typeof sp.q === "string" ? sp.q.trim().slice(0, ORDER_QUERY_MAX) : "";
  const status = parseOrderStatusFilter(sp.status);
  const rawPage = Number.parseInt(
    typeof sp.page === "string" ? sp.page : "",
    10
  );
  const page = Number.isFinite(rawPage) && rawPage > 1 ? rawPage : 1;

  const backParams = new URLSearchParams();
  if (q) backParams.set("q", q);
  if (status !== "ALL") backParams.set("status", status);
  if (page > 1) backParams.set("page", String(page));
  const backQuery = backParams.toString();
  const backHref = backQuery ? `/admin/orders?${backQuery}` : "/admin/orders";

  return <OrderDetailScreen order={order} backHref={backHref} />;
}
