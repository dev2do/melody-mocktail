// Ad Card Configuration System
// This file defines all the possible ad card sizes and layouts for different modules

export const AD_CARD_CONFIGS = {
  // Rental Posting Cards - Updated to match standardized dimensions
  'rental-posting-small': {
    width: '18rem',
    height: '19rem',
    maxWidth: 'max-w-[18rem]',
    layout: 'vertical',
    containerClasses: 'bg-white rounded-lg overflow-hidden w-[18rem] h-[19rem] cursor-pointer flex flex-col mx-auto shadow-md transition-shadow',
    padding: 'p-3',
    fontSize: '0.68rem',
  },
  'rental-posting-medium': {
    width: '22rem',
    height: '22rem',
    maxWidth: 'max-w-[22rem]',
    layout: 'vertical',
    containerClasses: 'bg-white rounded-lg overflow-hidden w-[22rem] h-[22rem] cursor-pointer flex flex-col mx-auto shadow-lg transition-shadow',
    padding: 'p-3',
    fontSize: '0.7rem',
  },
  'rental-posting-large': {
    width: '43.75rem',
    height: '15rem',
    maxWidth: 'max-w-[43.75rem]',
    layout: 'horizontal',
    containerClasses: 'bg-white rounded-lg overflow-hidden w-full max-w-[43.75rem] h-[15rem] cursor-pointer flex mx-auto shadow-lg transition-shadow',
    padding: 'p-3',
    fontSize: '0.7rem',
  },

  // Travel Companion Cards - Updated with size variants
  'travel-companion-small': {
    width: '18rem',
    height: '19rem',
    maxWidth: 'max-w-[18rem]',
    layout: 'travel-companion',
    containerClasses: 'border-0',
    padding: 'p-3',
    fontSize: '0.68rem',
  },
  'travel-companion-medium': {
    width: '22rem',
    height: '22rem',
    maxWidth: 'max-w-[22rem]',
    layout: 'travel-companion',
    containerClasses: 'border-0',
    padding: 'p-4',
    fontSize: '0.7rem',
  },
  'travel-companion-large': {
    width: '43.75rem',
    height: '15rem',
    maxWidth: 'max-w-[43.75rem]',
    layout: 'travel-companion-horizontal',
    containerClasses: 'border-0',
    padding: 'p-4',
    fontSize: '0.7rem',
  },
  'travel-companion': {
    width: '22rem',
    height: '22rem',
    maxWidth: 'max-w-[22rem]',
    layout: 'travel-companion',
    containerClasses: 'border-0',
    padding: 'p-4',
    fontSize: '0.7rem',
  },

  // Rental Seeking Cards - Updated to match standardized dimensions
  'rental-seeking-small': {
    width: '18rem',
    height: '19rem',
    maxWidth: 'max-w-[18rem]',
    layout: 'vertical',
    containerClasses: 'bg-white rounded-lg overflow-hidden w-[18rem] h-[19rem] cursor-pointer flex flex-col mx-auto shadow-md transition-shadow',
    padding: 'p-3',
    fontSize: '0.68rem',
  },
  'rental-seeking-medium': {
    width: '22rem',
    height: '22rem',
    maxWidth: 'max-w-[22rem]',
    layout: 'vertical',
    containerClasses: 'bg-white rounded-lg overflow-hidden w-[22rem] h-[22rem] cursor-pointer flex flex-col mx-auto shadow-lg transition-shadow',
    padding: 'p-4',
    fontSize: '0.7rem',
  },

  // Future module examples (commented out for now)
  // 'roommate-finder-small': {
  //   width: '18rem',
  //   height: '20rem',
  //   maxWidth: 'max-w-[18rem]',
  //   layout: 'vertical',
  //   containerClasses: 'bg-white rounded-lg overflow-hidden w-full h-[20rem] cursor-pointer flex flex-col mx-auto',
  //   padding: 'p-2.5',
  //   fontSize: '0.75rem',
  // },
  // 'event-hosting-large': {
  //   width: '45rem',
  //   height: '16rem',
  //   maxWidth: 'max-w-[45rem]',
  //   layout: 'horizontal',
  //   containerClasses: 'bg-white rounded-lg overflow-hidden w-full h-[16rem] cursor-pointer flex mx-auto',
  //   padding: 'p-4',
  //   fontSize: '0.8rem',
  // },
};

// Helper function to get config by card type and size
export const getAdCardConfig = (cardType, size) => {
  // Handle travel companion with size variants
  if (cardType === 'travel-companion') {
    const configKey = `travel-companion-${size}`;
    return AD_CARD_CONFIGS[configKey] || AD_CARD_CONFIGS['travel-companion'];
  }
  
  const configKey = `${cardType}-${size}`;
  return AD_CARD_CONFIGS[configKey] || AD_CARD_CONFIGS['rental-posting-medium']; // fallback
};

// Helper function to detect card type from context
export const detectCardType = (cardSize, columnsConfig, context = {}) => {
  // Split view detection (large horizontal cards)
  if (columnsConfig?.desktop === 1 && cardSize === "large") {
    if (context.moduleType === 'travel-companion') {
      return 'travel-companion';
    }
    return 'rental-posting'; // Default for split view
  }

  // Travel companion specific detection
  if (context.moduleType === 'travel-companion' || context.cardComponent?.includes?.('travel')) {
    return 'travel-companion';
  }

  // Rental seeking detection
  if (context.moduleType === 'rental-seeking' || context.cardComponent?.includes?.('seeking')) {
    return 'rental-seeking';
  }

  // Default to rental posting
  return 'rental-posting';
};

// Border and shadow effects to match original cards
export const getCardEffects = (cardType, isHovered = false, isActive = false) => {
  const baseEffects = {
    border: isActive || isHovered ? 'border-2 border-[#EE436B]' : 'border border-transparent',
    shadow: isActive || isHovered ? 'shadow-2xl' : 'shadow-lg',
    transform: isActive || isHovered ? 'transform scale-[1.02]' : '',
    transition: 'transition-all duration-200 ease-in-out',
  };

  // Special effects for different card types
  switch (cardType) {
    case 'travel-companion':
      return {
        ...baseEffects,
        shadow: isActive || isHovered ? 'shadow-2xl' : 'shadow-xl',
      };
    case 'rental-seeking':
      return {
        ...baseEffects,
        shadow: isActive || isHovered ? 'shadow-2xl' : 'shadow-lg',
      };
    default:
      return baseEffects;
  }
};