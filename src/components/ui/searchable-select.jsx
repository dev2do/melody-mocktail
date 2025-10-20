import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown, X } from 'lucide-react';

const SearchableSelect = ({
  value,
  onChange,
  placeholder = "Search and select...",
  className = "",
  disabled = false,
  apiEndpoint,
  staticOptions = [],
  searchKey = 'name',
  valueKey = 'value',
  labelKey = 'label',
  onSearch,
  debounceMs = 300,
  minSearchLength = 2,
  loading = false,
  error = null,
  clearable = true,
  id,
  name
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [options, setOptions] = useState(staticOptions);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // API search with debouncing
  useEffect(() => {
    if (!apiEndpoint && !onSearch) return;
    if (searchTerm.length < minSearchLength) {
      setOptions(staticOptions);
      return;
    }

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(async () => {
      setIsLoading(true);
      setSearchError(null);

      try {
        let results = [];
        
        if (onSearch) {
          // Use custom search function
          results = await onSearch(searchTerm);
        } else if (apiEndpoint) {
          // Use API endpoint
          const response = await fetch(`${apiEndpoint}?search=${encodeURIComponent(searchTerm)}`);
          if (!response.ok) throw new Error('Search failed');
          const data = await response.json();
          results = Array.isArray(data) ? data : data.results || data.data || [];
        }

        setOptions(results);
      } catch (error) {
        console.error('Search error:', error);
        setSearchError('Search failed. Please try again.');
        setOptions([]);
      } finally {
        setIsLoading(false);
      }
    }, debounceMs);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchTerm, apiEndpoint, onSearch, debounceMs, minSearchLength, staticOptions]);

  const handleInputChange = (e) => {
    const newSearchTerm = e.target.value;
    setSearchTerm(newSearchTerm);
    
    if (!isOpen) {
      setIsOpen(true);
    }
  };

  const handleOptionClick = (option) => {
    const selectedValue = typeof option === 'object' ? option[valueKey] : option;
    const selectedLabel = typeof option === 'object' ? option[labelKey] : option;
    
    onChange(selectedValue, option);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('', null);
    setSearchTerm('');
    setIsOpen(false);
  };

  const getDisplayValue = () => {
    if (!value) return '';
    
    // Try to find the option in current options
    const foundOption = options.find(opt => 
      (typeof opt === 'object' ? opt[valueKey] : opt) === value
    );
    
    if (foundOption) {
      return typeof foundOption === 'object' ? foundOption[labelKey] : foundOption;
    }
    
    // Fallback to value itself
    return value;
  };

  const filteredOptions = options.filter(option => {
    if (!searchTerm) return true;
    const searchableText = typeof option === 'object' ? option[searchKey] || option[labelKey] : option;
    return searchableText.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <div
        className={`
          relative w-full min-h-[44px] px-3 py-2 
          bg-white border border-gray-300 rounded-lg 
          focus-within:ring-2 focus-within:ring-purple-500 focus-within:border-purple-500
          ${disabled ? 'bg-gray-50 cursor-not-allowed' : 'cursor-pointer'}
          ${error ? 'border-red-500' : ''}
        `}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
          
          {isOpen ? (
            <input
              ref={inputRef}
              type="text"
              value={searchTerm}
              onChange={handleInputChange}
              placeholder={placeholder}
              className="flex-1 outline-none bg-transparent text-sm"
              disabled={disabled}
              autoFocus
              id={id}
              name={name}
            />
          ) : (
            <div className="flex-1 text-sm text-gray-900 truncate">
              {getDisplayValue() || placeholder}
            </div>
          )}

          <div className="flex items-center gap-1">
            {clearable && value && !disabled && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1 hover:bg-gray-100 rounded"
                tabIndex={-1}
              >
                <X className="w-3 h-3 text-gray-400" />
              </button>
            )}
            
            <ChevronDown 
              className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} 
            />
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-auto">
          {(isLoading || loading) && (
            <div className="flex items-center justify-center py-3">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-500"></div>
              <span className="ml-2 text-sm text-gray-500">Searching...</span>
            </div>
          )}

          {(searchError || error) && (
            <div className="px-3 py-2 text-sm text-red-600">
              {searchError || error}
            </div>
          )}

          {!isLoading && !loading && filteredOptions.length === 0 && searchTerm.length >= minSearchLength && (
            <div className="px-3 py-2 text-sm text-gray-500">
              No results found for "{searchTerm}"
            </div>
          )}

          {!isLoading && !loading && searchTerm.length < minSearchLength && searchTerm.length > 0 && (
            <div className="px-3 py-2 text-sm text-gray-500">
              Type at least {minSearchLength} characters to search
            </div>
          )}

          {!isLoading && !loading && filteredOptions.map((option, index) => {
            const optionValue = typeof option === 'object' ? option[valueKey] : option;
            const optionLabel = typeof option === 'object' ? option[labelKey] : option;
            const isSelected = optionValue === value;

            return (
              <div
                key={`${optionValue}-${index}`}
                className={`
                  px-3 py-2 cursor-pointer text-sm transition-colors
                  hover:bg-gray-50 
                  ${isSelected ? 'bg-purple-50 text-purple-700' : 'text-gray-900'}
                `}
                onClick={() => handleOptionClick(option)}
              >
                {optionLabel}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SearchableSelect;