"use client";
import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import api from "@/lib/axios";
import PostCreationDialog from '@/components/dialogs/PostCreationDialog';
import PageHeader from '@/components/common/PageHeader';


const ListingsLayout = ({ children }) => {
    const pathname = usePathname();
    const [showCreateDialog, setShowCreateDialog] = useState(false);
    const [pendingCategory, setPendingCategory] = useState(null);
    const [selectedPostType, setSelectedPostType] = useState('rental');
    const [dashboardStats, setDashboardStats] = useState({
        wallet_summary: {
            services: {
                rental: { post: { total: 0 }, boost: { total: 0 }, extension: { total: 0 } },
                seeking: { post: { total: 0 }, boost: { total: 0 }, extension: { total: 0 } },
                companion: { post: { total: 0 }, boost: { total: 0 }, extension: { total: 0 } }
            }
        }
    });
    const [statsLoading, setStatsLoading] = useState(false);

    const getCurrentCategory = () => {
        if (pathname.includes('/housing/')) return 'housing';
        if (pathname.includes('/travel-companion')) return 'companion';
        if (pathname.includes('/legal')) return 'legal';
        if (pathname.includes('/events')) return 'events';
        return 'housing';
    };

    const getCurrentService = () => {
        if (pathname.includes('/rental')) return 'rental';
        if (pathname.includes('/seeking')) return 'seeking';
        return null;
    };

    const currentCategory = getCurrentCategory();
    const currentService = getCurrentService();

    // Helper to get wallet service data based on current route
    const getWalletServiceData = () => {
        if (currentCategory === "companion") {
            return dashboardStats.wallet_summary?.services?.companion || { post: { total: 0 }, boost: { total: 0 }, extension: { total: 0 } };
        } else if (currentCategory === "housing") {
            if (currentService === "seeking") {
                return dashboardStats.wallet_summary?.services?.seeking || { post: { total: 0 }, boost: { total: 0 }, extension: { total: 0 } };
            } else {
                return dashboardStats.wallet_summary?.services?.rental || { post: { total: 0 }, boost: { total: 0 }, extension: { total: 0 } };
            }
        }
        return { post: { total: 0 }, boost: { total: 0 }, extension: { total: 0 } };
    };

    // Fetch dashboard stats
    const fetchDashboardStats = async () => {
        setStatsLoading(true);
        try {
            const response = await api.get("/api/v1/dashboard/stats");
            setDashboardStats(response.data.data);
        } catch (err) {
            console.error("Failed to fetch dashboard stats:", err);
        } finally {
            setStatsLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardStats();
    }, []);


    const handleCategoryClickForCreate = (cat) => {
        const categoryMap = {
            'Housing': 'Housing',
            'Travel Companion': 'Travel Companion',
            'Legal': 'Legal',
            'Events': 'Events'
        };

        setPendingCategory(categoryMap[cat]);

        if (cat === "Housing") {
            if (currentService === "seeking") {
                setSelectedPostType("seeking");
            } else {
                setSelectedPostType("rental");
            }
        } else {
            setSelectedPostType("rental");
        }
        setShowCreateDialog(true);
    };

    // Generate breadcrumbs based on current path
    const getBreadcrumbs = () => {
        const breadcrumbs = [{ label: "Listings", href: "/user/listings" }];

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

    // Determine if we should show stats (not for legal/events)
    const shouldShowStats = () => {
        return !pathname.includes('/legal') && !pathname.includes('/events');
    };

    // Get create button text based on current page
    const getCreateButtonText = () => {
        if (pathname.includes('/rentals')) return "Create Rental";
        if (pathname.includes('/seeking')) return "Create Seeking";
        if (pathname.includes('/travel-companion')) return "Create Companion";
        if (pathname.includes('/legal')) return "Create Legal";
        if (pathname.includes('/events')) return "Create Event";
        return "Create New";
    };


    return (
        <div className="min-h-screen">
            {/* Create Post Dialog */}
            <PostCreationDialog
                isOpen={showCreateDialog}
                onClose={() => setShowCreateDialog(false)}
                category={pendingCategory}
                defaultPostType={selectedPostType}
            />

            {/* Sticky Page Header with Breadcrumbs and Stats */}
            <div className="sticky top-0 z-40 bg-white px-3 sm:px-8 lg:px-3 py-3">
                <PageHeader
                    breadcrumbs={getBreadcrumbs()}
                    showStats={shouldShowStats()}
                    statsData={getWalletServiceData()}
                    statsLoading={statsLoading}
                    showCreateButton={(currentCategory === 'housing' || currentCategory === 'companion') ? true : false}
                    onCreateClick={() => {
                        if (currentCategory === 'housing') {
                            handleCategoryClickForCreate('Housing');
                        } else if (currentCategory === 'companion') {
                            handleCategoryClickForCreate('Travel Companion');
                        } else if (currentCategory === 'legal') {
                            handleCategoryClickForCreate('Legal');
                        } else if (currentCategory === 'events') {
                            handleCategoryClickForCreate('Events');
                        }
                    }}
                    createButtonText={getCreateButtonText()}
                />
            </div>

            {/* Page Content with top padding for sticky header */}
            <div className="px-3 sm:px-8 lg:px-3">
                {children}
            </div>
        </div>
    );
};

export default ListingsLayout;