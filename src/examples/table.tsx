"use client";

import { Badge } from "@/components/ui/badge";
import { Table } from "@/components/ui/table";

const invoices = [
  { id: "1043", customer: "Bakery Moon", status: "Paid", amount: 480 },
  { id: "1042", customer: "Studio Ahoi", status: "Waiting", amount: 1250 },
  { id: "1041", customer: "Atlas Travel", status: "Refused", amount: 96 },
  { id: "1040", customer: "Green Bikes", status: "Paid", amount: 310 },
] as const;

const colors = { Paid: "green", Waiting: "yellow", Refused: "red" } as const;
const euros = new Intl.NumberFormat("en", { style: "currency", currency: "EUR" });

export default function TableExample() {
  return (
    <Table
      label="Invoices"
      className="w-xl max-w-full"
      rows={invoices}
      rowKey={({ id }) => id}
      defaultSort={{ key: "amount", descending: true }}
      columns={[
        { key: "customer", header: "Customer", sort: true },
        {
          key: "status",
          header: "Status",
          sort: true,
          cell: ({ status }) => <Badge color={colors[status]}>{status}</Badge>,
        },
        {
          key: "amount",
          header: "Amount",
          sort: true,
          align: "right",
          cell: ({ amount }) => euros.format(amount),
        },
      ]}
    />
  );
}
