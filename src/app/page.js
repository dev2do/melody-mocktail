import LandingPage from "@/components/landing/index";
import UserVerificationCheck from "@/components/dashboard/user-verification-check";

export default function Home() {
  return (
    <div>
      {/* This component fetches dashboard stats and shows verification popup if needed */}
      <UserVerificationCheck />
      <LandingPage />
    </div>
  );
}
