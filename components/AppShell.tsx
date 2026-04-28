"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { useCoachStorage } from "@/lib/storage";

export function AppShell({ children }: { children: ReactNode }) {
  const { isReady, isOnboardingDone } = useCoachStorage();
  const router = useRouter();

  useEffect(() => {
    if (isReady && !isOnboardingDone) {
      router.replace("/onboarding");
    }
  }, [isReady, isOnboardingDone, router]);

  if (!isReady || !isOnboardingDone) {
    return null;
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-xl px-4 pt-5 safe-bottom sm:px-6">
      <AppHeader />
      {children}
      <BottomNav />
    </div>
  );
}
