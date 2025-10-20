import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ReactQueryProvider from "@/lib/react-query-provider";
import AuthPopup from "@/components/auth/pop-up";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { ToastContainer } from "react-toastify";
import WishlistProvider from "@/components/providers/WishlistProvider";
import InterestRequestProvider from "@/components/providers/InterestRequestProvider";
import { ChatProvider } from "@/contexts/ChatContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Melody Mocktail",
  description: "",
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

import MobileBottomNavbar from "@/components/landing/mobile-bottom-navigation";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head></head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <GoogleOAuthProvider clientId="1008885474478-lte183ndj440h4thvudrjchsjtpaf0mh.apps.googleusercontent.com">
          <ReactQueryProvider>
            <WishlistProvider>
              <InterestRequestProvider>
                <ChatProvider>
                  {children}
                  <AuthPopup />
                  <ToastContainer/>
                  <MobileBottomNavbar />
                </ChatProvider>
              </InterestRequestProvider>
            </WishlistProvider>
          </ReactQueryProvider>
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}