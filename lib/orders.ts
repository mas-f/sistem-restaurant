import { prisma } from "@/lib/prisma";
import {
  ORDER_QUERY_MAX,
  ORDER_STATUS_TO_DB,
  type DbOrderStatus,
  type OrderStatusFilter,
} from "@/lib/order-filters";
import type { Prisma } from "@/lib/generated/prisma/client";
import type {
  BillStatus,
  DiningTable,
  KitchenStatus,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  PaymentView,
  ReceiptView,
  TableSession,
  TableStatus,
} from "@/lib/types";

// Enum database lowercase → tipe UI uppercase (PRD §26).
type DbTableStatus = "available" | "occupied" | "waiting_payment" | "reserved" | "cleaning";
type DbBillStatus = "not_requested" | "requested" | "processing" | "paid";
type DbKitchenStatus = "new" | "accepted" | "preparing" | "ready";
type DbPaymentMethod = "cash" | "qris";
type DbPaymentStatus = "pending" | "paid" | "failed" | "refunded";

const TABLE_STATUS_TO_UI: Record<DbTableStatus, TableStatus> = {
  available: "AVAILABLE",
  occupied: "OCCUPIED",
  waiting_payment: "WAITING_PAYMENT",
  reserved: "RESERVED",
  cleaning: "CLEANING",
};

const BILL_STATUS_TO_UI: Record<DbBillStatus, BillStatus> = {
  not_requested: "NOT_REQUESTED",
  requested: "REQUESTED",
  processing: "PROCESSING",
  paid: "PAID",
};

const ORDER_STATUS_TO_UI: Record<DbOrderStatus, OrderStatus> = {
  pending: "PENDING",
  confirmed: "CONFIRMED",
  preparing: "PREPARING",
  ready: "READY",
  completed: "COMPLETED",
  cancelled: "CANCELLED",
};

const KITCHEN_STATUS_TO_UI: Record<DbKitchenStatus, KitchenStatus> = {
  new: "NEW",
  accepted: "ACCEPTED",
  preparing: "PREPARING",
  ready: "READY",
};

const PAYMENT_METHOD_TO_UI: Record<DbPaymentMethod, PaymentMethod> = {
  cash: "CASH",
  qris: "QRIS",
};

const PAYMENT_STATUS_TO_UI: Record<DbPaymentStatus, PaymentStatus> = {
  pending: "PENDING",
  paid: "PAID",
  failed: "FAILED",
  refunded: "REFUNDED",
};

export type OrderRow = {
  id: string;
  code: string;
  sessionId: string;
  tableCode: string;
  status: DbOrderStatus;
  kitchenStatus: DbKitchenStatus;
  subtotal: number;
  total: number;
  note: string;
  paymentId?: string | null;
  createdAt: Date;
  items: Array<{
    id: string;
    productId: string | null;
    productName: string;
    quantity: number;
    unitPrice: number;
    note: string;
    /** Ikut hanya bila query menyertakan relasi produk (mis. halaman lacak). */
    product?: { imageUrl: string } | null;
  }>;
  session?: {
    id: string;
    table: { sessionToken: string };
  } | null;
};

export type TableSessionRow = {
  id: string;
  tableId: string;
  guests: number;
  billStatus: DbBillStatus;
  openedAt: Date;
  orders?: Array<{ id: string }>;
};

export type DiningTableRow = {
  id: string;
  code: string;
  seats: number;
  area: string;
  status: DbTableStatus;
  sessionToken: string;
};

export type PaymentRow = {
  id: string;
  code: string;
  sessionId: string;
  amount: number;
  method: DbPaymentMethod;
  status: DbPaymentStatus;
  paidAt: Date;
  cashier: { name: string | null } | null;
  session: {
    table: { code: string };
  };
  orders: Array<{ code: string }>;
};

export function toUiOrder(
  row: OrderRow,
  fallbackSessionToken = ""
): Order {
  return {
    id: row.id,
    code: row.code,
    sessionId: row.sessionId,
    sessionToken: row.session?.table.sessionToken ?? fallbackSessionToken,
    tableCode: row.tableCode,
    items: row.items.map((item) => ({
      id: item.id,
      productId: item.productId ?? "",
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      modifierNames: [],
      modifierDelta: 0,
      note: item.note,
      imageUrl: item.product?.imageUrl,
    })),
    createdAt: row.createdAt.toISOString(),
    status: ORDER_STATUS_TO_UI[row.status],
    kitchenStatus: KITCHEN_STATUS_TO_UI[row.kitchenStatus],
    note: row.note,
    paid: row.paymentId != null,
    subtotal: row.subtotal,
    total: row.total,
  };
}

export function toUiTableSession(row: TableSessionRow): TableSession {
  return {
    id: row.id,
    tableId: row.tableId,
    guests: row.guests,
    startedAt: row.openedAt.toISOString(),
    billStatus: BILL_STATUS_TO_UI[row.billStatus],
    orderIds: row.orders?.map((order) => order.id) ?? [],
  };
}

export function toUiDiningTable(row: DiningTableRow): DiningTable {
  return {
    id: row.id,
    code: row.code,
    seats: row.seats,
    area: row.area,
    status: TABLE_STATUS_TO_UI[row.status],
    sessionToken: row.sessionToken,
  };
}

export function toUiPayment(row: PaymentRow): PaymentView {
  return {
    id: row.id,
    code: row.code,
    sessionId: row.sessionId,
    tableCode: row.session.table.code,
    orderCodes: row.orders.map((order) => order.code),
    amount: row.amount,
    method: PAYMENT_METHOD_TO_UI[row.method],
    status: PAYMENT_STATUS_TO_UI[row.status],
    paidAt: row.paidAt.toISOString(),
    cashierName: row.cashier?.name ?? null,
  };
}

/** Order untuk halaman staff, terbaru dulu (tanpa pagination). */
export async function getOrdersForScreen(take = 200): Promise<Order[]> {
  const rows = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take,
    include: {
      items: { orderBy: { id: "asc" } },
      session: { include: { table: { select: { sessionToken: true } } } },
    },
  });

  return rows.map((row) => toUiOrder(row));
}

export interface OrdersPageParams {
  q?: string;
  status?: OrderStatusFilter;
  page?: number;
  pageSize?: number;
}

export interface OrdersPageResult {
  orders: Order[];
  total: number;
  page: number;
  totalPages: number;
  showingFrom: number;
  showingTo: number;
}

export type OrderDetailItem = {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  note: string;
  imageUrl: string | null;
};

export type OrderDetailPayment = {
  code: string;
  method: PaymentMethod;
  status: PaymentStatus;
  paidAt: string;
  amountReceived: number | null;
  change: number | null;
  cashierName: string | null;
};

export type OrderDetail = {
  id: string;
  code: string;
  tableCode: string;
  status: OrderStatus;
  kitchenStatus: KitchenStatus;
  subtotal: number;
  total: number;
  note: string;
  createdAt: string;
  updatedAt: string;
  paid: boolean;
  session: {
    guests: number;
    openedAt: string;
    closedAt: string | null;
    billStatus: BillStatus;
    table: {
      code: string;
      area: string;
      seats: number;
    };
  };
  items: OrderDetailItem[];
  payment: OrderDetailPayment | null;
};

export type PaymentDetailItem = {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  note: string;
  imageUrl: string | null;
};

export type PaymentDetailOrder = {
  id: string;
  code: string;
  status: OrderStatus;
  kitchenStatus: KitchenStatus;
  total: number;
  note: string;
  createdAt: string;
  items: PaymentDetailItem[];
};

export type PaymentDetail = {
  id: string;
  code: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  amountReceived: number | null;
  change: number | null;
  paidAt: string;
  createdAt: string;
  updatedAt: string;
  cashierName: string | null;
  session: {
    guests: number;
    openedAt: string;
    closedAt: string | null;
    billStatus: BillStatus;
    table: {
      code: string;
      area: string;
      seats: number;
    };
  };
  orders: PaymentDetailOrder[];
};

/**
 * Satu halaman daftar order untuk admin: filter status + pencarian kode
 * order/meja dijalankan di database, bukan di client, supaya pagination
 * selalu mencakup seluruh data (bukan hanya 200 order terbaru).
 */
export async function getOrdersPage({
  q = "",
  status = "ALL",
  page = 1,
  pageSize = 10,
}: OrdersPageParams = {}): Promise<OrdersPageResult> {
  const query = q.trim().slice(0, ORDER_QUERY_MAX);
  const safePageSize = Math.max(1, Math.trunc(pageSize));

  const where: Prisma.OrderWhereInput = {
    AND: [
      status === "ALL" ? {} : { status: ORDER_STATUS_TO_DB[status] },
      query
        ? {
            OR: [
              { code: { contains: query, mode: "insensitive" } },
              { tableCode: { contains: query, mode: "insensitive" } },
            ],
          }
        : {},
    ],
  };

  const requestedPage = Math.max(1, Math.trunc(page) || 1);

  const findRows = (targetPage: number) =>
    prisma.order.findMany({
      where,
      // Tie-breaker `id` menjaga urutan stabil saat `createdAt` kembar, supaya
      // tidak ada baris yang terlewat/dobel antar halaman.
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (targetPage - 1) * safePageSize,
      take: safePageSize,
      include: {
        items: { orderBy: { id: "asc" } },
        session: { include: { table: { select: { sessionToken: true } } } },
      },
    });

  // `count` dan pengambilan baris halaman tidak saling bergantung — jalankan
  // bersamaan, lalu ambil ulang hanya bila nomor halaman dari URL melewati
  // batas (kasus jarang, mis. setelah menghapus order terakhir di halaman akhir).
  const [total, firstRows] = await Promise.all([
    prisma.order.count({ where }),
    findRows(requestedPage),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const currentPage = Math.min(requestedPage, totalPages);
  const rows =
    currentPage === requestedPage ? firstRows : await findRows(currentPage);

  return {
    orders: rows.map((row) => toUiOrder(row)),
    total,
    page: currentPage,
    totalPages,
    showingFrom: total === 0 ? 0 : (currentPage - 1) * safePageSize + 1,
    showingTo: Math.min(currentPage * safePageSize, total),
  };
}

/**
 * Detail satu order untuk halaman admin. Relasi yang diambil sengaja dibatasi
 * pada yang ditampilkan: item (+ gambar produk), sesi/meja, dan pembayaran.
 */
export async function getOrderDetail(id: string): Promise<OrderDetail | null> {
  const row = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        orderBy: { id: "asc" },
        include: { product: { select: { imageUrl: true } } },
      },
      session: {
        include: {
          table: { select: { code: true, area: true, seats: true } },
        },
      },
      payment: {
        include: { cashier: { select: { name: true } } },
      },
    },
  });

  if (!row) return null;

  return {
    id: row.id,
    code: row.code,
    tableCode: row.tableCode,
    status: ORDER_STATUS_TO_UI[row.status],
    kitchenStatus: KITCHEN_STATUS_TO_UI[row.kitchenStatus],
    subtotal: row.subtotal,
    total: row.total,
    note: row.note,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    paid: row.paymentId != null,
    session: {
      guests: row.session.guests,
      openedAt: row.session.openedAt.toISOString(),
      closedAt: row.session.closedAt?.toISOString() ?? null,
      billStatus: BILL_STATUS_TO_UI[row.session.billStatus],
      table: {
        code: row.session.table.code,
        area: row.session.table.area,
        seats: row.session.table.seats,
      },
    },
    items: row.items.map((item) => ({
      id: item.id,
      productName: item.productName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      note: item.note,
      imageUrl: item.product?.imageUrl ?? null,
    })),
    payment: row.payment
      ? {
          code: row.payment.code,
          method: PAYMENT_METHOD_TO_UI[row.payment.method],
          status: PAYMENT_STATUS_TO_UI[row.payment.status],
          paidAt: row.payment.paidAt.toISOString(),
          amountReceived: row.payment.amountReceived,
          change: row.payment.change,
          cashierName: row.payment.cashier?.name ?? null,
        }
      : null,
  };
}

/** Order aktif untuk Kitchen Display, terlama dulu agar antrean terlihat. */
export async function getKitchenOrders(): Promise<Order[]> {
  const rows = await prisma.order.findMany({
    where: { status: { notIn: ["completed", "cancelled"] } },
    orderBy: { createdAt: "asc" },
    take: 200,
    include: {
      items: {
        orderBy: { id: "asc" },
        include: { product: { select: { imageUrl: true } } },
      },
      session: { include: { table: { select: { sessionToken: true } } } },
    },
  });

  return rows.map((row) => toUiOrder(row));
}

/** Data meja, sesi terbuka, dan order aktif untuk layar kasir. */
export async function getCashierData(): Promise<{
  tables: DiningTable[];
  sessions: TableSession[];
  orders: Order[];
}> {
  const [tables, sessions] = await Promise.all([
    prisma.diningTable.findMany({
      orderBy: { code: "asc" },
      select: {
        id: true,
        code: true,
        seats: true,
        area: true,
        status: true,
        sessionToken: true,
      },
    }),
    prisma.tableSession.findMany({
      where: { status: "open" },
      orderBy: { openedAt: "asc" },
      include: {
        table: { select: { sessionToken: true } },
        orders: {
          where: { status: { not: "cancelled" }, paymentId: null },
          orderBy: { createdAt: "asc" },
          include: {
            items: {
              orderBy: { id: "asc" },
              include: { product: { select: { imageUrl: true } } },
            },
          },
        },
      },
    }),
  ]);

  return {
    tables: tables.map(toUiDiningTable),
    sessions: sessions.map(toUiTableSession),
    // Token meja sudah tersedia di session induk, jadi order tidak perlu
    // meng-include ulang relasi session → table (menghemat 2 query).
    orders: sessions.flatMap((session) =>
      session.orders.map((order) =>
        toUiOrder(order, session.table.sessionToken)
      )
    ),
  };
}

/** Riwayat pembayaran untuk halaman admin dan kasir. */
export async function getPaymentsForScreen(take = 200): Promise<PaymentView[]> {
  const rows = await prisma.payment.findMany({
    orderBy: { paidAt: "desc" },
    take,
    include: {
      cashier: { select: { name: true } },
      session: { include: { table: { select: { code: true } } } },
      orders: { select: { code: true }, orderBy: { createdAt: "asc" } },
    },
  });

  return rows.map(toUiPayment);
}

/** Kwitansi untuk satu pembayaran, termasuk hanya order yang dibayar di transaksi itu. */
export async function getReceiptByCode(
  code: string
): Promise<ReceiptView | null> {
  const row = await prisma.payment.findUnique({
    where: { code },
    include: {
      cashier: { select: { name: true } },
      session: { include: { table: { select: { code: true } } } },
      orders: {
        orderBy: { createdAt: "asc" },
        include: { items: { orderBy: { id: "asc" } } },
      },
    },
  });

  if (!row) return null;

  return {
    paymentCode: row.code,
    paidAt: row.paidAt.toISOString(),
    tableCode: row.session.table.code,
    cashierName: row.cashier?.name ?? null,
    method: PAYMENT_METHOD_TO_UI[row.method],
    amount: row.amount,
    amountReceived: row.amountReceived,
    change: row.change,
    orders: row.orders.map((order) => ({
      code: order.code,
      createdAt: order.createdAt.toISOString(),
      items: order.items.map((item) => ({
        id: item.id,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        note: item.note,
      })),
    })),
  };
}

/**
 * Detail satu pembayaran untuk admin: payment, kasir, sesi/meja, dan seluruh
 * order yang dilunasi dalam transaksi ini beserta itemnya.
 */
export async function getPaymentDetail(
  id: string
): Promise<PaymentDetail | null> {
  const row = await prisma.payment.findUnique({
    where: { id },
    include: {
      cashier: { select: { name: true } },
      session: {
        include: {
          table: { select: { code: true, area: true, seats: true } },
        },
      },
      orders: {
        orderBy: { createdAt: "asc" },
        include: {
          items: {
            orderBy: { id: "asc" },
            include: { product: { select: { imageUrl: true } } },
          },
        },
      },
    },
  });

  if (!row) return null;

  return {
    id: row.id,
    code: row.code,
    amount: row.amount,
    method: PAYMENT_METHOD_TO_UI[row.method],
    status: PAYMENT_STATUS_TO_UI[row.status],
    amountReceived: row.amountReceived,
    change: row.change,
    paidAt: row.paidAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    cashierName: row.cashier?.name ?? null,
    session: {
      guests: row.session.guests,
      openedAt: row.session.openedAt.toISOString(),
      closedAt: row.session.closedAt?.toISOString() ?? null,
      billStatus: BILL_STATUS_TO_UI[row.session.billStatus],
      table: {
        code: row.session.table.code,
        area: row.session.table.area,
        seats: row.session.table.seats,
      },
    },
    orders: row.orders.map((order) => ({
      id: order.id,
      code: order.code,
      status: ORDER_STATUS_TO_UI[order.status],
      kitchenStatus: KITCHEN_STATUS_TO_UI[order.kitchenStatus],
      total: order.total,
      note: order.note,
      createdAt: order.createdAt.toISOString(),
      items: order.items.map((item) => ({
        id: item.id,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        note: item.note,
        imageUrl: item.product?.imageUrl ?? null,
      })),
    })),
  };
}

/** Awal hari menurut zona waktu server — dipakai filter "hari ini". */
function startOfLocalDay(daysAgo = 0): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);
  return date;
}

export type AdminDashboardData = {
  tables: DiningTable[];
  activeOrders: Order[];
  ordersTodayCount: number;
  todayRevenue: number;
  yesterdayRevenue: number;
};

/** KPI dashboard admin: meja, order aktif, dan pendapatan hari ini. */
export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const todayStart = startOfLocalDay();
  const yesterdayStart = startOfLocalDay(1);

  const [tables, activeOrders, ordersTodayCount, todayPayments, yesterdayPayments] =
    await Promise.all([
      prisma.diningTable.findMany({
        orderBy: { code: "asc" },
        select: {
          id: true,
          code: true,
          seats: true,
          area: true,
          status: true,
          sessionToken: true,
        },
      }),
      prisma.order.findMany({
        where: { status: { notIn: ["completed", "cancelled"] } },
        orderBy: { createdAt: "desc" },
        take: 50,
        include: {
          items: { orderBy: { id: "asc" } },
          session: { include: { table: { select: { sessionToken: true } } } },
        },
      }),
      prisma.order.count({ where: { createdAt: { gte: todayStart } } }),
      prisma.payment.aggregate({
        where: { status: "paid", paidAt: { gte: todayStart } },
        _sum: { amount: true },
      }),
      prisma.payment.aggregate({
        where: {
          status: "paid",
          paidAt: { gte: yesterdayStart, lt: todayStart },
        },
        _sum: { amount: true },
      }),
    ]);

  return {
    tables: tables.map(toUiDiningTable),
    activeOrders: activeOrders.map((row) => toUiOrder(row)),
    ordersTodayCount,
    todayRevenue: todayPayments._sum.amount ?? 0,
    yesterdayRevenue: yesterdayPayments._sum.amount ?? 0,
  };
}

export type SalesData = {
  orders: Order[];
  payments: PaymentView[];
};

/** Penjualan hari ini untuk halaman Sales Dashboard. */
export async function getSalesData(): Promise<SalesData> {
  const todayStart = startOfLocalDay();

  const [orders, payments] = await Promise.all([
    prisma.order.findMany({
      where: {
        createdAt: { gte: todayStart },
        status: { not: "cancelled" },
      },
      orderBy: { createdAt: "asc" },
      include: {
        items: { orderBy: { id: "asc" } },
        session: { include: { table: { select: { sessionToken: true } } } },
      },
    }),
    prisma.payment.findMany({
      where: { status: "paid", paidAt: { gte: todayStart } },
      orderBy: { paidAt: "asc" },
      include: {
        cashier: { select: { name: true } },
        session: { include: { table: { select: { code: true } } } },
        orders: { select: { code: true }, orderBy: { createdAt: "asc" } },
      },
    }),
  ]);

  return {
    orders: orders.map((row) => toUiOrder(row)),
    payments: payments.map(toUiPayment),
  };
}
