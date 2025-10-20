import { useRentalStore } from '@/store/useRentalStore';
import { X } from 'lucide-react';

// const filters = ['Stay Duration', '$25,000', 'Short Term'];

export default function SelectedFilter() {

  const { appliedFilters, setSelectedFilters } = useRentalStore();

  return (
    <div className=" hidden lg:flex flex-wrap gap-2 mt-3">
      {appliedFilters.map((filter) => (
        <div
          key={filter}
          className="flex items-center gap-1 px-3 py-1 rounded-full bg-pink-50 text-[#000] text-sm"
        >
          <span>{filter}</span>
          <X onClick={()=>{
            var currentFilter = [...appliedFilters]
            var newlist = currentFilter.filter(item => item != filter);
            setSelectedFilters(newlist)
          }} className="w-4 h-4 cursor-pointer hover:text-[#EE436B] transition-colors" />
        </div>
      ))}
    </div>
  );
}
