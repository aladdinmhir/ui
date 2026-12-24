"use client";

import { useState } from "react";
import { Pagination } from "@/components/ui/pagination";

export default function PaginationExample() {
  const [page, setPage] = useState(5);

  return <Pagination page={page} pageCount={20} onPageChange={setPage} />;
}
