"use client";

import { X } from "lucide-react";
import { LearnerAuthCard } from "@/components/LearnerAuthCard";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  redirectPath?: string;
}

export function AuthModal({
  open,
  onClose,
  redirectPath = "/practice",
}: AuthModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign-in modal"
          className="absolute right-3 top-3 z-10 rounded-lg p-1.5 text-[#64748B] transition hover:bg-[#F1F5F9] hover:text-[#0F172A]"
        >
          <X className="h-4 w-4" />
        </button>
        <LearnerAuthCard
          redirectPath={redirectPath}
          onSuccess={onClose}
          compact
        />
      </div>
    </div>
  );
}

