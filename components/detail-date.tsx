/**
 * Format tanggal + jam untuk halaman detail admin. Dipisahkan dari
 * `TimeLabel` karena data DB bisa berupa ISO penuh maupun format SQL
 * ("YYYY-MM-DD HH:mm:ss"), dan detail admin dirender di server.
 */
export function DateTime({ iso }: { iso?: string | null }) {
  if (!iso) return <span className="text-muted-foreground">-</span>;

  // Normalisasi format SQL ("YYYY-MM-DD HH:mm:ss.sss") menjadi ISO-8601 valid
  const hasTimezone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(iso);
  const withT = iso.replace(" ", "T");
  const normalizedIso = hasTimezone ? withT : `${withT}Z`;

  const date = new Date(normalizedIso);
  if (Number.isNaN(date.getTime())) {
    return <span className="text-muted-foreground">-</span>;
  }

  const tanggal = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);

  const jam = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);

  return (
    <span className="whitespace-nowrap">
      {tanggal}{" "}
      <span className="text-muted-foreground">{jam}</span>
    </span>
  );
}
