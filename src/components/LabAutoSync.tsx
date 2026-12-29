"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { syncPracticeProgressToServer } from "@/lib/practice-progress";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";

export function LabAutoSync() {
  const pathname = usePathname();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userRef = useRef<{
    id?: string | null;
    email?: string | null;
    fullName?: string | null;
  } | null>(null);

  useEffect(() => {
    if (!pathname.startsWith("/practice")) return;

    const triggerSync = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        void syncPracticeProgressToServer(userRef.current ?? undefined);
      }, 400);
    };

    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      void supabase.auth.getSession().then(({ data }) => {
        const u = data.session?.user;
        userRef.current = u
          ? {
              id: u.id,
              email: u.email ?? null,
              fullName:
                (u.user_metadata?.full_name as string | undefined) ?? null,
            }
          : null;
        void syncPracticeProgressToServer(userRef.current ?? undefined);
      });
    } else {
      void syncPracticeProgressToServer();
    }

    // Intercept localStorage.setItem for any bugtorelease_* progress key
    const origSetItem = window.localStorage.setItem.bind(window.localStorage);
    window.localStorage.setItem = function (key: string, value: string) {
      origSetItem(key, value);
      if (
        key.startsWith("bugtorelease_") &&
        key !== "bugtorelease_lab_session_id_v1"
      ) {
        triggerSync();
      }
    };

    return () => {
      window.localStorage.setItem = origSetItem;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [pathname]);

  return null;
}

