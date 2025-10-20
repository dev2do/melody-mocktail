'use client';

import UserDashboardLayout from "@/components/layouts/UserDashboardLayout";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import "@/styles/scrollbar.css";

export default function UserLayout({ children }) {
  const { isUserLoggedIn } = useAuth();
  const router = useRouter();
  const [isAuthChecked, setIsAuthChecked] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const token = Cookies.get("userToken");
      const hasToken = Boolean(token);
      
      if (!hasToken) {
        router.replace('/');
      } else {
        setIsAuthChecked(true);
      }
    };

    checkAuth();
  }, [router]);

  useEffect(() => {
    if (isAuthChecked && !isUserLoggedIn) {
      router.replace('/');
    }
  }, [isUserLoggedIn, router, isAuthChecked]);

  if (!isAuthChecked || !isUserLoggedIn) {
    return null;
  }

  return (
      <UserDashboardLayout>
        {children}
      </UserDashboardLayout>
  );
}