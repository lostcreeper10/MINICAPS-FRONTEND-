'use client';

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { setToken } from "@/lib/auth";
import { setAuthToken } from "@/lib/api";

export default function GoogleRedirectPage() {
  const params = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const token = params.get("token");

    if (token) {
      setToken(token);
      setAuthToken(token);
      router.push("/dashboard");
    }
  }, [params]);

  return <p>Signing you in…</p>;
}
