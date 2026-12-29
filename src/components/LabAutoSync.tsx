"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  getLabProfile,
  syncPracticeProgressToServer,
} from "@/lib/practice-progress";

export function LabAutoSync() {
  const pathname = usePathname();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!pathname.startsWith("/practice")) return;

    const syncWithLabProfile = () => {
      const profile = getLabProfile();
      void syncPracticeProgressToServer(
        profile
          ? { email: profile.email, fullName: profile.fullName || null }
          : undefined
      );
    };

    const triggerSync = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(syncWithLabProfile, 400);
    };

    syncWithLabProfile();
    const heartbeat = setInterval(syncWithLabProfile, 120_000);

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
      clearInterval(heartbeat);
      window.localStorage.setItem = origSetItem;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [pathname]);

  return null;
}
