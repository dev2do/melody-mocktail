"use client";
import React, { useMemo, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import AdCardFactory from "@/components/ads/AdCardFactory";
import { data } from "autoprefixer";

const ListView = ({
  cards = [],
  CardComponent,
  SkeletonComponent,
  isLoading = false,
  isError = false,
  error = null,
  columnsConfig = { mobile: 1, desktop: 4 },
  adConfig = {
    enabled: false,
    InlineAdComponent: null,
    HorizontalBannerComponent: null,
    inlineAdInterval: { min: 4, max: 5 },
    bannerInterval: 3, // Every 3 rows
    // New enhanced ad configuration
    useSmartAds: true, // Enable new ad system
    moduleType: null, // 'rental-posting', 'travel-companion', 'rental-seeking'
    adVariant: "contextual", // 'contextual', 'random', or specific variant
  },
  onCardClick = () => {},
  onCardHover = () => {},
  skeletonCount = 6,
  cardSize = "medium",
}) => {
  const scrollContainerRef = useRef(null);
  const cardRefs = useRef({});
  const [hoveredCardId, setHoveredCardId] = React.useState(null);

  // Create cards with ads integrated
  const cardsWithAds = useMemo(() => {
    if (!adConfig.enabled || cards.length === 0) {
      // Always wrap cards in consistent structure, even when no ads
      return cards.map((card, i) => ({
        type: "card",
        id: card.id || `card-${i}`,
        data: card,
      }));
    }

    const result = [];
    let cardCount = 0;
    let rowCount = 0;
    let nextAdPosition =
      Math.floor(
        Math.random() *
          (adConfig.inlineAdInterval.max - adConfig.inlineAdInterval.min + 1)
      ) + adConfig.inlineAdInterval.min;

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];

      // Add horizontal banner after every X rows (except first row)
      if (
        adConfig.HorizontalBannerComponent &&
        cardCount > 0 &&
        cardCount % (columnsConfig.desktop * adConfig.bannerInterval) === 0
      ) {
        result.push({
          type: "horizontal-banner",
          id: `banner-${rowCount}`,
          component: adConfig.HorizontalBannerComponent,
          colSpan: columnsConfig.desktop,
        });
        rowCount++;
      }

      // Add inline ad at random intervals
      if (adConfig.InlineAdComponent && cardCount === nextAdPosition) {
        result.push({
          type: "inline-ad",
          id: `ad-${cardCount}`,
          component: adConfig.InlineAdComponent,
        });

        // Set next ad position
        const interval =
          Math.floor(
            Math.random() *
              (adConfig.inlineAdInterval.max -
                adConfig.inlineAdInterval.min +
                1)
          ) + adConfig.inlineAdInterval.min;
        nextAdPosition = cardCount + interval + 1;
      }

      // Add the actual card
      result.push({
        type: "card",
        id: card.id || `card-${i}`,
        data: card,
      });
      console.log("gdhkj", data);
      cardCount++;
    }

    return result;
  }, [cards, adConfig, columnsConfig.desktop]);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.5,
        when: "beforeChildren",
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3 },
    },
  };

  // Scroll to center card functionality
  const scrollToCard = useCallback((cardId) => {
    const cardElement = cardRefs.current[cardId];
    const scrollContainer = scrollContainerRef.current;

    if (cardElement && scrollContainer) {
      const cardRect = cardElement.getBoundingClientRect();
      const containerRect = scrollContainer.getBoundingClientRect();

      const cardCenter = cardRect.top + cardRect.height / 2;
      const containerCenter = containerRect.top + containerRect.height / 2;
      const scrollOffset = cardCenter - containerCenter;

      scrollContainer.scrollBy({
        top: scrollOffset,
        behavior: "smooth",
      });
    }
  }, []);

  // Handle card interactions
  const handleCardClick = (card) => {
    onCardClick(card);
  };

  const handleCardHover = (cardId, isHovering) => {
    setHoveredCardId(isHovering ? cardId : null);

    if (isHovering && cardSize === "large") {
      // Only scroll to center for large cards (split mode)
      scrollToCard(cardId);
    }

    onCardHover(cardId, isHovering);
  };

  // Grid classes
  const getGridClasses = () => {
    const { mobile, desktop } = columnsConfig;

    // Use specific classes to ensure they're included in the CSS bundle
    const mobileClasses = mobile === 1 ? "grid-cols-1" : `grid-cols-${mobile}`;
    const desktopClasses =
      desktop === 1
        ? "md:grid-cols-1"
        : desktop === 2
        ? "md:grid-cols-2"
        : desktop === 3
        ? "md:grid-cols-3"
        : desktop === 4
        ? "md:grid-cols-4"
        : desktop === 5
        ? "md:grid-cols-5"
        : `md:grid-cols-${desktop}`;

    // For split view (single column), remove centering and max-width constraints
    const isSplitView = desktop === 1 && cardSize === "large";
    if (isSplitView) {
      return `grid ${mobileClasses} ${desktopClasses} gap-4 w-full`;
    }

    return `grid ${mobileClasses} ${desktopClasses} gap-4 justify-items-center mx-auto max-w-7xl`;
  };

  // Debug logging for card data
  React.useEffect(() => {
    if (cards.length > 0) {
      console.log(`ListView rendering ${cardSize} cards:`, {
        cardCount: cards.length,
        cardSize,
        firstCard: cards[0],
        columnsConfig,
      });
    }
  }, [cards, cardSize, columnsConfig]);

  return (
    <motion.div
      className="w-full bg-gray-50"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Main Content */}
      <div className="min-h-[600px] p-6" ref={scrollContainerRef}>
        {/* Loading State */}
        {isLoading && (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className={getGridClasses()}
          >
            {Array.from({ length: skeletonCount }).map((_, index) => (
              <SkeletonComponent key={index} size={cardSize} />
            ))}
          </motion.div>
        )}

        {/* Error State */}
        {isError && !isLoading && (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="text-red-400 text-6xl mb-4">⚠️</div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                Error Loading Items
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                {error?.message || "Something went wrong while loading items."}
              </p>
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-[#EE436B] text-white rounded-md hover:bg-[#d63957] transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Content */}
        {!isLoading && !isError && (
          <>
            {cardsWithAds.length > 0 ? (
              <motion.div
                className={getGridClasses()}
                variants={containerVariants}
              >
                {cardsWithAds.map((item) => {
                  // Render horizontal banner (full width)
                  if (item.type === "horizontal-banner") {
                    // Use smart ad system for banners if enabled
                    if (adConfig.useSmartAds) {
                      return (
                        <motion.div
                          key={item.id}
                          variants={itemVariants}
                          className={`col-span-full w-full my-4`}
                        >
                          <AdCardFactory
                            cardSize={cardSize}
                            columnsConfig={{ mobile: 1, desktop: 1 }}
                            moduleType={adConfig.moduleType}
                            variant={adConfig.adVariant}
                            adId={item.id}
                            placement="banner"
                            className="w-full"
                          />
                        </motion.div>
                      );
                    }

                    return (
                      <motion.div
                        key={item.id}
                        variants={itemVariants}
                        className={`col-span-full w-full my-4`}
                      >
                        <item.component />
                      </motion.div>
                    );
                  }

                  // Render inline ad
                  if (item.type === "inline-ad") {
                    // Use smart ad system if enabled, otherwise fallback to legacy
                    if (adConfig.useSmartAds) {
                      return (
                        <motion.div
                          key={item.id}
                          variants={itemVariants}
                          className="w-full flex justify-center items-start"
                        >
                          <AdCardFactory
                            cardSize={cardSize}
                            columnsConfig={columnsConfig}
                            moduleType={adConfig.moduleType}
                            variant={adConfig.adVariant}
                            adId={item.id}
                            placement="inline"
                          />
                        </motion.div>
                      );
                    }

                    return (
                      <motion.div
                        key={item.id}
                        variants={itemVariants}
                        className="w-full flex justify-center items-start"
                      >
                        <item.component />
                      </motion.div>
                    );
                  }

                  // Render regular card
                  const isSplitView =
                    columnsConfig.desktop === 1 && cardSize === "large";
                  return (
                    <motion.div
                      key={item.id}
                      variants={itemVariants}
                      className={`transition-all duration-200 ${
                        isSplitView ? "w-full h-full" : ""
                      }`}
                      ref={(el) => {
                        if (el) {
                          cardRefs.current[item.data.id] = el;
                        }
                      }}
                      onMouseEnter={() => handleCardHover(item.data.id, true)}
                      onMouseLeave={() => handleCardHover(item.data.id, false)}
                      onClick={() => handleCardClick(item.data)}
                    >
                      <CardComponent
                        size={cardSize}
                        isHovered={hoveredCardId === item.data.id}
                        isActive={hoveredCardId === item.data.id}
                        {...item.data}
                      />
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : (
              // Empty state
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <div className="text-gray-400 text-6xl mb-4">📋</div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">
                    No Items Found
                  </h3>
                  <p className="text-sm text-gray-500">
                    Try adjusting your filters or search criteria.
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
};

export default ListView;
