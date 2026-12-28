import type { Metadata } from "next";
import { SqlLabClient } from "@/components/SqlLabClient";

export const metadata: Metadata = {
  title: "In-Browser SQLite QA Lab",
  description:
    "Practice SQL SELECT, JOIN, LEFT JOIN & GROUP BY HAVING queries on the ShopKori database inside your browser.",
};

export default function SqlLabPage() {
  return (
    <div className="min-h-[80vh] bg-[#F8FAFC] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SqlLabClient />
      </div>
    </div>
  );
}

