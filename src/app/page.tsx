// app/panel/page.tsx
"use client";
import { useAuthCtx } from "@/shared/components/AuthProvider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import LoginPage from "./login/page";
export default function PanelPage() {
  const { user } = useAuthCtx();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.replace("/login");
    }
  }, [user, router]);

  if (!user) return null;

  return (
    <main>
      <LoginPage />
    </main>
  );
}
