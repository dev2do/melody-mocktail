'use client';

import clsx from 'clsx';
import { useSearchParams, useRouter } from 'next/navigation';

export default function OfferWantedToggle({ onChange }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const currentType = searchParams.get('rental_type') || 'offered';


  const handleRentalTypeSelect = (selectedValue) => {
    if (currentType === selectedValue) {
      return;
    }
    
    const params = new URLSearchParams(searchParams?.toString());
    params.set('rental_type', selectedValue);
    router.push(`?${params.toString()}`, { scroll: false });
    
    if (onChange) {
      onChange(selectedValue);
    }
  };

  return (
    <div className="flex rounded-full border border-gray-300 w-fit p-1 max-h-8">
      {['offered', 'wanted'].map((type) => (
        <button
          key={type}
          onClick={() => handleRentalTypeSelect(type)}
          className={clsx(
            'px-4 py-0.5 h-6 rounded-full lg:text-sm font-semibold transition-all duration-300 capitalize flex items-center justify-center cursor-pointer',
            currentType === type
              ? 'text-[#EE436B] border-1 border-[#EE436B]'
              : 'text-black border-1 border-[#ffffff]' 
          )}
        >
          {type}
        </button>
      ))}
    </div>
  );
}
