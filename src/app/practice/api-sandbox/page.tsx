import type { Metadata } from "next";
import { ApiSandboxClient } from "@/components/ApiSandboxClient";

export const metadata: Metadata = {
  title: "ShopKori Live API Playground",
  description:
    "Interactive Postman-style API testing sandbox for ShopKori endpoints: Auth, BVA Cart validation, Coupons, and IDOR security.",
};

export default function ApiSandboxPage() {
  return (
    <div className="min-h-[80vh] bg-[#F8FAFC] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <ApiSandboxClient />
      </div>
    </div>
  );
}

