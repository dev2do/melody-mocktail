"use client";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { usePathname } from "next/navigation";

export default function AppShell({ children }) {
  const pathname = usePathname();
  const hideHeaderFooter = pathname.startsWith("/user");
  return (
    <>
      {!hideHeaderFooter && <Header />}
      {children}
      {!hideHeaderFooter && <Footer />}
    </>
  );
}