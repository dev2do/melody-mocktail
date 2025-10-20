# Smart Ad Card System

A scalable, contextual ad system that automatically adapts to different card types, sizes, and layouts across all modules.

## Features

- **🎯 Context-Aware**: Automatically detects card type and shows relevant ads
- **📐 Size-Matching**: Ad cards match exact dimensions of surrounding content cards
- **🔄 Easy Extension**: Add new modules with just configuration updates
- **🎨 Visual Consistency**: Maintains design consistency with original card styles
- **📱 Responsive**: Works across all screen sizes and view modes
- **⚡ Performance**: Minimal bundle size with lazy loading support

## Quick Start

### 1. Basic ListView Integration

```javascript
import ListView from '@/components/views/ListView';

<ListView
  cards={yourCards}
  CardComponent={YourCardComponent}
  cardSize="medium"
  columnsConfig={{ mobile: 1, desktop: 3 }}
  adConfig={{
    enabled: true,
    useSmartAds: true,
    moduleType: 'rental-posting', // 'rental-posting' | 'travel-companion' | 'rental-seeking'
    adVariant: 'contextual', // 'contextual' | 'random' | specific variant name
    inlineAdInterval: { min: 4, max: 6 },
    bannerInterval: 3,
  }}
/>
```

### 2. Direct Ad Component Usage

```javascript
import { RentalPostingAdCard, TravelCompanionAdCard } from '@/components/ads';

// Contextual ad that matches rental posting cards
<RentalPostingAdCard
  cardSize="medium"
  variant="contextual"
  onClick={() => console.log('Ad clicked')}
/>

// Travel-specific ad
<TravelCompanionAdCard
  cardSize="small"
  variant="random"
/>
```

## Configuration

### Ad Config Options

```javascript
adConfig = {
  enabled: true,                    // Enable/disable ads
  useSmartAds: true,               // Use new smart ad system
  moduleType: 'rental-posting',    // Module context for ad selection
  adVariant: 'contextual',         // Ad content strategy
  inlineAdInterval: { min: 4, max: 6 }, // Cards between inline ads
  bannerInterval: 3,               // Rows between banner ads
  
  // Legacy support (optional)
  InlineAdComponent: null,         // Fallback inline ad component
  HorizontalBannerComponent: null, // Fallback banner component
}
```

### Card Types & Sizes

The system automatically detects and matches these card configurations:

| Card Type | Size | Dimensions | Layout |
|-----------|------|------------|---------|
| `rental-posting` | small | 20rem × 22rem | Vertical |
| `rental-posting` | medium | 22rem × 24rem | Vertical |
| `rental-posting` | large | 43.75rem × 15rem | Horizontal |
| `travel-companion` | default | 22rem × auto | Two-Section |
| `rental-seeking` | small | 20rem × 22rem | Vertical |
| `rental-seeking` | medium | 22rem × 24rem | Vertical |

### View Mode Detection

```javascript
// Grid View (multiple columns)
columnsConfig: { mobile: 1, desktop: 3 }
cardSize: "medium"

// Split View (single column, large cards)
columnsConfig: { mobile: 1, desktop: 1 }
cardSize: "large"
```

## Ad Content Variants

### Available Categories

- **Property**: Property search, premium properties, moving services, insurance
- **Travel**: Travel deals, travel insurance, airport transfer
- **Financial**: Home loans, credit cards
- **Local**: Local services, food delivery
- **Brand**: Platform-specific ads
- **Seasonal**: Holiday and seasonal promotions

### Contextual Selection

The system automatically selects appropriate ads based on:
- Current module type
- Card size and layout
- Season/time of year
- User context (if available)

## Adding New Modules

### 1. Add Configuration

```javascript
// In adCardConfigs.js
export const AD_CARD_CONFIGS = {
  // ... existing configs
  'your-new-module-small': {
    width: '18rem',
    height: '20rem',
    maxWidth: 'max-w-[18rem]',
    layout: 'vertical', // 'vertical' | 'horizontal' | 'travel-companion' | custom
    containerClasses: 'bg-white rounded-lg overflow-hidden w-full h-[20rem] cursor-pointer flex flex-col mx-auto',
    padding: 'p-3',
    fontSize: '0.75rem',
  },
};
```

### Special Layout Types

- **`vertical`**: Standard single-container vertical layout
- **`horizontal`**: Two-panel horizontal layout (split view)
- **`travel-companion`**: Two-section vertical layout (top + bottom sections)
- **Custom**: Create your own layout in BaseAdCard.js

### 2. Add Content Category (Optional)

```javascript
// In adContentVariants.js
export const getContextualAdContent = (context = {}) => {
  const { moduleType } = context;
  
  if (moduleType === 'your-new-module') {
    return getRandomAdContent('your-category');
  }
  
  // ... existing logic
};
```

### 3. Use in Your Component

```javascript
<ListView
  adConfig={{
    enabled: true,
    useSmartAds: true,
    moduleType: 'your-new-module',
    adVariant: 'contextual',
  }}
/>
```

## Advanced Usage

### Custom Ad Content

```javascript
import AdCardFactory from '@/components/ads/AdCardFactory';

const customAdContent = {
  title: "Special Offer",
  description: "Limited time deal just for you",
  buttonText: "Claim Now",
  icon: "🎉",
  background: "bg-gradient-to-br from-red-400 to-red-600",
  buttonColor: "bg-white text-red-600 hover:bg-gray-100",
};

<AdCardFactory
  cardSize="medium"
  content={customAdContent}
  onClick={() => trackCustomAd()}
/>
```

### Analytics Integration

```javascript
<AdCardFactory
  adId="homepage-rental-001"
  placement="inline"
  onClick={(e) => {
    analytics.track('ad_clicked', {
      adId: 'homepage-rental-001',
      placement: 'inline',
      cardType: 'rental-posting',
    });
  }}
/>
```

## Migration Guide

### From Legacy Ad Components

**Before:**
```javascript
import InlineAdCard from '@/components/ads/InlineAdCard';

<InlineAdCard
  variant="premium"
  size="medium"
/>
```

**After:**
```javascript
import { AdCardFactory } from '@/components/ads';

<AdCardFactory
  cardSize="medium"
  moduleType="rental-posting"
  variant="contextual"
/>
```

### Benefits of Migration

- ✅ Automatic size matching with content cards
- ✅ Contextual ad selection
- ✅ Better performance
- ✅ Future-proof for new modules
- ✅ Consistent visual design

## Troubleshooting

### Ads Not Appearing
1. Check `adConfig.enabled = true`
2. Verify `adConfig.useSmartAds = true`
3. Ensure cards array has enough items for ad interval

### Wrong Ad Size
1. Verify `cardSize` prop matches your cards
2. Check `columnsConfig` for split view detection
3. Confirm `moduleType` is set correctly

### Ad Content Issues
1. Check console for content selection logs
2. Verify `moduleType` spelling
3. Try `variant="random"` for testing

## Performance Considerations

- Ad components are lightweight and optimized
- Content variants are tree-shaken automatically
- Configurations are cached for repeated use
- No additional network requests for ad content

## Browser Support

- All modern browsers (Chrome 60+, Firefox 55+, Safari 12+)
- IE 11+ (with polyfills)
- Mobile browsers (iOS Safari, Chrome Mobile)