'use client';

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ListFilter, X } from 'lucide-react';
import { FaChevronDown } from "react-icons/fa6";
import { useRentalStore } from '@/store/useRentalStore';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

const filters = [
  {
    name: "Property type",
    key:"property_type",
    options : [
      {
        value:"apartment",
        name:"Apartment"
      },
      {
        value:"condo",
        name:"Condo"
      },
      {
        value:"single_family_home",
        name:"Single family Hous"
      },
      {
        value:"townhouse",
        name:"Town House"
      },
    ]
    // options: ["Apartment", "Condo", "Single family House", "Town Home"]
  },
  {
    name: "Rental type",
    key:"rental_type",
    options : [
      {
        value:"entire_property",
        name:"Entire Property"
      },
      {
        value:"multiple_rooms",
        name:"Multiple Rooms"
      },
      {
        value:"single_room",
        name:"Single Room"
      },
      {
        value:"shared_room",
        name:"Shared Rooms"
      },
    ]
    // options: ["Entire Property", "Multiple Rooms", "Single Room", "Shared Rooms"]
  },
  {
    name: "City",
    key:"city",
    options : [
      {
        value:"Taxes",
        name:"Taxes"
      },
      {
        value:"new_york",
        name:"New York"
      },
      {
        value:"florida",
        name:"Florida"
      },
      {
        value:"Austin",
        name:"Austin"
      },
    ]
    // options: ["Taxes", "New York", "Florida", "Austin"]
  },
  {
    name: "Available from",
    key:"available_from_date",
    options: ["Included", "Not Included", "Partially Included"]
  },
  {
    name: "Budget",
    key:"budget",
    options : [
      {
        value:"0-500",
        name:"< $500"
      },
      {
        value:"500-1000",
        name:"$500 - $1000"
      },
      {
        value:"1000-1500",
        name:"$1000 - $1500"
      },
      {
        value:"1500",
        name:"$1500+"
      },
    ],
    // options: ["< $500", "$500 - $1000", "$1000 - $1500", "$1500+"]
  },
  {
    name: "Lease duration",
    key:"lease_duration",
    options: [
      {
        value:"3-months",
        name:"3 months"
      },
      {
        value:"6-months",
        name:"6 months"
      },
      {
        value:"12-months",
        name:"12 months"
      },
    ]
    // ["3 months", "6 months", "1 year"]
  },
  {
    name: "Sublease",
    key:"sublease",
    options: [
      {
        value:"true",
        name:"Yes"
      },
      {
        value:"false",
        name:"No"
      }
    ]
  },
  {
    name: "Sort by",
    key:"sort_by",
    options: [
      {
        value:"ready_to_move",
        name:"Ready to move"
      },
      {
        value:"rent_high_to_low",
        name:"Rent high to low"
      },
      {
        value:"rent_low_to_high",
        name:"Rent low to high"
      },
      {
        value:"most_viewed",
        name:"Most viewed"
      }
    ]
  },
  
];

const seekFilters = [
  {
    name: "User type",
    key:"user_type",
    options : [
      {
        value:"student",
        name:"Student"
      },
      {
        value:"working_professional",
        name:"Working professional"
      },
      
    ]
  },
  {
    name: "Rental type",
    key:"rental_type",
    options : [
      {
        value:"entire_property",
        name:"Entire Property"
      },
      {
        value:"multiple_rooms",
        name:"Multiple Rooms"
      },
      {
        value:"single_room",
        name:"Single Room"
      },
      {
        value:"shared_room",
        name:"Shared Rooms"
      },
    ]
    // options: ["Entire Property", "Multiple Rooms", "Single Room", "Shared Rooms"]
  },
  {
    name: "Property type",
    key:"property_type",
    options : [
      {
        value:"apartment",
        name:"Apartment"
      },
      {
        value:"condo",
        name:"Condo"
      },
      {
        value:"single_family_home",
        name:"Single family Hous"
      },
      {
        value:"townhouse",
        name:"Town House"
      },
    ]
    // options: ["Apartment", "Condo", "Single family House", "Town Home"]
  },
  {
    name: "City",
    key:"city",
    options : [
      {
        value:"Taxes",
        name:"Taxes"
      },
      {
        value:"new_york",
        name:"New York"
      },
      {
        value:"florida",
        name:"Florida"
      },
      {
        value:"Austin",
        name:"Austin"
      },
    ]
    // options: ["Taxes", "New York", "Florida", "Austin"]
  },
  {
    name: "Move in Date",
    key:"move_in_date",
    options: ["Included", "Not Included", "Partially Included"]
  },
  {
    name: "Budget",
    key:"budget",
    options : [
      {
        value:"0-500",
        name:"< $500"
      },
      {
        value:"500-1000",
        name:"$500 - $1000"
      },
      {
        value:"1000-1500",
        name:"$1000 - $1500"
      },
      {
        value:"1500",
        name:"$1500+"
      },
    ],
    // options: ["< $500", "$500 - $1000", "$1000 - $1500", "$1500+"]
  },
  {
    name: "Lease duration",
    key:"lease_duration",
    options: [
      {
        value:"3-months",
        name:"3 months"
      },
      {
        value:"6-months",
        name:"6 months"
      },
      {
        value:"12-months",
        name:"12 months"
      },
    ]
    // ["3 months", "6 months", "1 year"]
  },
  {
    name: "Preferred gender",
    key:"preferred_gender",
    options: [
      {
        value:"male",
        name:"Male"
      },
      {
        value:"female",
        name:"Female"
      },
      {
        value:"no_Preference",
        name:"No Preference"
      },
    ]
  },
  {
    name: "Sort by",
    key:"sort_by",
    options: [
      {
        value:"ready_to_move",
        name:"Ready to move"
      },
      {
        value:"rent_high_to_low",
        name:"Rent high to low"
      },
      {
        value:"rent_low_to_high",
        name:"Rent low to high"
      }
    ]
  },
];

export default function FilterBar({applyFilter}) {
  const { appliedFilters, setSelectedFilters } = useRentalStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const typeParam = searchParams.get("type");
  // Apply filters from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const selected = [];

    filters.forEach((filter) => {
      const val = params.get(filter.key);
      if (val) selected.push(val);
    });

    setSelectedFilters(selected);
  }, []);

  // Handle filter select
  const handleSelect = (filterKey, selectedValue) => {
    // Remove previous selection for same category
    const filtered = appliedFilters.filter((val) => {
      const categoryOptions = filters.find(f => f.key === filterKey)?.options.map(opt => opt.value) || [];
      return !categoryOptions.includes(val);
    });

    const newFilters = [...filtered, selectedValue];
    setSelectedFilters(newFilters);

    const params = new URLSearchParams(searchParams?.toString());
    params.set(filterKey, selectedValue);
    router.push(`?${params.toString()}`, { scroll: false });

    applyFilter(newFilters);
  };


  // Handle clear all
  const handleClearAll = () => {
    setSelectedFilters([]);
    const params = new URLSearchParams(searchParams?.toString());
    filters.forEach((filter) => {
      params.delete(filter.key);
    });
    seekFilters.forEach((filter) => {
      params.delete(filter.key);
    });
    router.push(`?${params.toString()}`, { scroll: false });
    applyFilter([]);
  };

  return (
    <div className="hidden lg:flex flex-wrap gap-2">
    {
  (typeParam === "offered" ? filters : seekFilters).map((filter) => {
    const isDateInput = ["available_from_date", "move_in_date"].includes(filter.key);

    if (isDateInput) {
      var currentDate = new Date()
      return (
        <div key={filter.key} className="relative">
          {/* <label className="text-sm mr-2">{filter.name}</label> */}
          <input
            type="text"
            // value={currentDate}
            onFocus={(e) => (e.target.type = "date")}
            onBlur={(e) => {
              if (!e.target.value) e.target.type = "text";
            }}
            placeholder={isDateInput == "available_from_date" ? "Available from" : "Move in Date"}
            onChange={(e) => handleSelect(filter.key, e.target.value)}
            className="border border-gray-300 text-sm px-3 py-2 rounded-full focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      );
    }

    return (
      <DropdownMenu key={filter.name}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="rounded-full font-normal">
            {filter.name}
            <span className="ml-1">
              <FaChevronDown className='ml-3 text-[#525252]' />
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {filter.options.map((option) => (
            <DropdownMenuItem
              key={option.value}
              onSelect={() => handleSelect(filter.key, option.value)}
            >
              {option.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  })
}
    

    {appliedFilters.length > 0 && (
      <div
        onClick={handleClearAll}
        className="rounded-full font-normal flex items-center gap-1 text-[#EE436B] border-pink-200 border-[1px] px-2 py-1 cursor-pointer"
      >
        <ListFilter className="w-4 h-4" />
        <X className="w-4 h-4" />
        Clear All
      </div>
    )}
  </div>
  );
}
