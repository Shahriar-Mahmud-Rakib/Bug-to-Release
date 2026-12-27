import type { Metadata } from "next";
import { ShopKoriSandbox } from "@/components/ShopKoriSandbox";

export const metadata: Metadata = {
  title: "ShopKori Bug-Hunt Sandbox",
  description:
    "Hunt 8 deliberate QA bugs in the ShopKori interactive e-commerce sandbox using Manual QA & Chrome DevTools.",
};

export default function ShopKoriPage() {
  return (
    <div className="min-h-[80vh] bg-[#F8FAFC] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <ShopKoriSandbox />
      </div>
    </div>
  );
}

