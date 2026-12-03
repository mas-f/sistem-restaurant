import type { MenuProduct } from "@/lib/types";
import type { ProductAvailability } from "@/lib/recipe";

/** Tab sintetis "Semua" — tidak pernah bertabrakan dengan id UUID dari DB. */
export const ALL_CATEGORY_ID = "all";

/**
 * Di bawah/sama dengan angka ini, menu ditandai "sisa sedikit". Dipakai badge
 * kartu menu tamu dan keterangan di dialog detail supaya ambangnya tidak
 * pernah berbeda antar komponen.
 */
export const LOW_PORTION_THRESHOLD = 10;

export interface MenuProductRow {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  categoryId: string;
  category: {
    name: string;
    slug: string;
  };
}

/** Baris Prisma → props serializable untuk komponen menu tamu. */
export function toMenuProduct(
  row: MenuProductRow,
  availability: ProductAvailability = { state: "NO_RECIPE" }
): MenuProduct {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    imageUrl: row.imageUrl,
    categoryId: row.categoryId,
    available: availability.state === "AVAILABLE",
    portions:
      availability.state === "AVAILABLE" ? availability.portions : 0,
  };
}
