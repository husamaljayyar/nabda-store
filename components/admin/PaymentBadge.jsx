const labels = {
  NOT_REQUIRED: "Not required",
  PENDING: "Awaiting payment",
  PAID: "Paid",
  DECLINED: "Declined",
  CANCELED: "Canceled",
  REVIEW: "Review",
  REFUNDED: "Refunded",
};

const styles = {
  NOT_REQUIRED: "bg-sand text-muted",
  PENDING: "bg-pulse/15 text-pulse",
  PAID: "bg-olive/15 text-olive",
  DECLINED: "bg-pulse/15 text-pulse",
  CANCELED: "bg-ink/10 text-muted",
  REVIEW: "bg-amber-100 text-amber-800",
  REFUNDED: "bg-ink/10 text-muted",
};

export default function PaymentBadge({ status }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs ${styles[status] ?? "bg-sand text-muted"}`}>{labels[status] ?? status}</span>;
}
