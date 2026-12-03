import { PaymentsScreen } from "@/components/admin/payments-screen";
import { getPaymentsForScreen } from "@/lib/orders";

export const instant = false;

const QUERY_MAX = 100;

interface PaymentsSearchParams {
  q?: string;
  page?: string;
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<PaymentsSearchParams>;
}) {
  const [payments, sp] = await Promise.all([
    getPaymentsForScreen(),
    searchParams,
  ]);

  const initialQuery =
    typeof sp.q === "string" ? sp.q.trim().slice(0, QUERY_MAX) : "";
  const rawPage = Number.parseInt(
    typeof sp.page === "string" ? sp.page : "",
    10
  );
  const initialPage = Number.isFinite(rawPage) && rawPage > 1 ? rawPage : 1;

  return (
    <PaymentsScreen
      payments={payments}
      initialQuery={initialQuery}
      initialPage={initialPage}
    />
  );
}
