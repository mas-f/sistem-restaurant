import { notFound } from "next/navigation";
import { PaymentDetailScreen } from "@/components/admin/payment-detail-screen";
import { getPaymentDetail } from "@/lib/orders";

export const instant = false;

const QUERY_MAX = 100;

interface PaymentDetailSearchParams {
  q?: string;
  page?: string;
}

export default async function AdminPaymentDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PaymentDetailSearchParams>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);

  const payment = await getPaymentDetail(id);
  if (!payment) notFound();

  // Pencarian & halaman daftar dibawa lewat query agar tombol kembali
  // mengembalikan pengguna ke posisi yang sama.
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, QUERY_MAX) : "";
  const rawPage = Number.parseInt(
    typeof sp.page === "string" ? sp.page : "",
    10
  );
  const page = Number.isFinite(rawPage) && rawPage > 1 ? rawPage : 1;

  const backParams = new URLSearchParams();
  if (q) backParams.set("q", q);
  if (page > 1) backParams.set("page", String(page));
  const backQuery = backParams.toString();
  const backHref = backQuery ? `/admin/payments?${backQuery}` : "/admin/payments";

  return <PaymentDetailScreen payment={payment} backHref={backHref} />;
}
