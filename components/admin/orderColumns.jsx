import Link from "next/link";
import { formatPrice, formatDate } from "@/lib/format";
import StatusBadge from "@/components/admin/StatusBadge";
import PaymentBadge from "@/components/admin/PaymentBadge";

export const orderColumns = [
  { key: "ref", label: "Order", render: (order) => <Link className="underline underline-offset-4" href={`/admin/orders/${order.ref}`}>{order.ref}</Link> },
  { key: "customer", label: "Customer", render: (order) => `${order.firstName} ${order.lastName}` },
  { key: "items", label: "Items", render: (order) => order._count.items },
  { key: "date", label: "Date", render: (order) => formatDate(order.createdAt) },
  { key: "total", label: "Total", render: (order) => formatPrice(order.total) },
  { key: "method", label: "Method", render: (order) => order.paymentMethod === "CARD" ? "Card · Authorize.Net" : "Cash on delivery" },
  { key: "status", label: "Order", render: (order) => <StatusBadge status={order.status} /> },
  { key: "payment", label: "Payment", render: (order) => <PaymentBadge status={order.paymentStatus} /> },
];
