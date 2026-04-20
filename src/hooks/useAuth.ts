"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function useAuth() {
  const [user, setUser] = useState<any>({ name: "Admin User", role: "Admin", email: "admin@staffzen.com" });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const logout = async () => {
    router.push("/");
  };

  return { user, loading, logout };
}
