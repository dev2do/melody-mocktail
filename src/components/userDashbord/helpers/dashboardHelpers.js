export const formatDate = (date) => {
  if (!date || date === "N/A" || date === "") return "Not specified";
  
  try {
    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) return "Not specified";
    
    const day = String(dateObj.getDate()).padStart(2, '0');
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const year = dateObj.getFullYear();
    
    return `${day}/${month}/${year}`;
  } catch {
    return "Not specified";
  }
};

export const formatBudget = (budget, currency = 'USD') => {
  const getCurrencySymbol = (currencyCode) => {
    const currencySymbols = {
      'USD': '$',
      'EUR': '€',
      'GBP': '£',
      'CAD': 'C$',
      'AUD': 'A$',
      'INR': '₹',
      'JPY': '¥',
      'CNY': '¥',
      'AED': 'د.إ',
      'SAR': 'ر.س',
      'MXN': '$',
      'BRL': 'R$',
      'ZAR': 'R',
      'CHF': 'Fr',
      'SEK': 'kr',
      'NOK': 'kr',
      'DKK': 'kr',
      'PLN': 'zł',
      'THB': '฿',
      'MYR': 'RM',
      'SGD': 'S$',
      'HKD': 'HK$',
      'NZD': 'NZ$',
      'KRW': '₩',
      'PHP': '₱'
    };
    return currencySymbols[currencyCode] || currencyCode || '$';
  };
  
  return budget ? `${getCurrencySymbol(currency)}${budget}` : 'Budget not set';
};

export const truncateText = (text, maxWords = 2) => {
  if (!text) return "";
  const words = text.trim().split(/\s+/);
  return words.slice(0, maxWords).join(" ");
};

export const capitalizeName = (name) => {
  if (!name) return "";
  return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
};