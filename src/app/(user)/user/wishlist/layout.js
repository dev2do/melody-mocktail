"use client";
import React from 'react';
import { usePathname } from 'next/navigation';
import PageHeader from '@/components/common/PageHeader';


const WishlistLayout = ({ children }) => {
    const pathname = usePathname();



    // Generate breadcrumbs based on current path
    const getBreadcrumbs = () => {
        const breadcrumbs = [{ label: "Wishlist", href: "/user/wishlist" }];
        
        if (pathname.includes('/rentals')) {
            breadcrumbs.push({ label: "Rentals" });
        } else if (pathname.includes('/seeking')) {
            breadcrumbs.push({ label: "Seeking" });
        } else if (pathname.includes('/travel-companion')) {
            breadcrumbs.push({ label: "Travel Companion" });
        } else if (pathname.includes('/legal')) {
            breadcrumbs.push({ label: "Legal" });
        } else if (pathname.includes('/events')) {
            breadcrumbs.push({ label: "Events" });
        }
        
        return breadcrumbs;
    };

    return (
        <div className="px-3 sm:px-8 lg:px-3 py-3">
            {/* Page Header with Breadcrumbs only (no stats for wishlist) */}
            <PageHeader 
                breadcrumbs={getBreadcrumbs()}
                showStats={false}
                showCreateButton={false}
            />
            
            {children}
        </div>
    );
};

export default WishlistLayout;