// Ad Components Export
// Central export file for all ad-related components

export { default as BaseAdCard } from './BaseAdCard';
export { default as AdCardFactory } from './AdCardFactory';
export { 
  RentalPostingAdCard,
  TravelCompanionAdCard, 
  RentalSeekingAdCard,
  SplitViewAdCard,
  BannerAdCard 
} from './AdCardFactory';

// Legacy components (kept for backward compatibility)
export { default as InlineAdCard } from './InlineAdCard';
export { default as HorizontalBanner } from './HorizontalBanner';
export { default as DetailPageAd } from './DetailPageAd';
export { default as Ads2layout } from './Ads2layout';
export { default as Ads3layout } from './Ads3layout';

// Configuration and utilities
export { AD_CARD_CONFIGS, getAdCardConfig, detectCardType, getCardEffects } from './adCardConfigs';
export { AD_CONTENT_VARIANTS, getRandomAdContent, getContextualAdContent } from './adContentVariants';