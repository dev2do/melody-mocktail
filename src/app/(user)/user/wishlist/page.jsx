"use client";
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const WishlistRedirectPage = () => {
  const router = useRouter();

  useEffect(() => {
    // Redirect to housing rentals by default
    router.replace('/user/wishlist/rentals');
  }, [router]);

  return null;
};

export default WishlistRedirectPage;