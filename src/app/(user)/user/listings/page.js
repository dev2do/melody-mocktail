"use client";
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
const ListingsRedirectPage = () => {
  const router = useRouter();
  useEffect(() => {
    router.replace('/user/listings/rentals?status=all');
  }, [router]);
  return null; 
};

export default ListingsRedirectPage;
