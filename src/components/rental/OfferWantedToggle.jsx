'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { useRentalStore } from '@/store/useRentalStore';

export default function OfferWantedToggle({ onChange }) {
  // const [selected, setSelected] = useState('offered');
  const {filters, setFilters, rentalType, setRentalType} = useRentalStore();


  return (
    <div className="flex rounded-full border border-gray-300 w-fit p-1">
      {['offered', 'wanted'].map((type) => (
        <button
          key={type}
          onClick={() => {
            if(rentalType==type){
              return
            }
            onChange(type)
          }}
          className={clsx(
            'px-7 py-1.5 rounded-full lg:text-sm font-semibold transition-all duration-200',
            rentalType === type
              ? 'text-[#EE436B] border-2 border-[#EE436B]'
              : 'text-black border-2 border-[#ffffff]' 
          )}
        >
          {type}
        </button>
      ))}
    </div>
  );
}
