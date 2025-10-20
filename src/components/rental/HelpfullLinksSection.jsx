'use client';

import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ChevronDown, Underline } from 'lucide-react';
import { useState } from 'react';

const tabs = [
  'Rooms Nearby Cities',
  'Others Metro Areas',
  'Rental Metro Areas',
  'Roommate Metro Areas',
  'University In New York Metro Area',
  'Nearby Rooms',
  
];

const locations = Array(24).fill('Rooms For Rent In Sunnyside, NY');
const phonelocations = Array(12).fill('Rooms For Rent In Sunnyside, NY');


export default function HelpfullLinksSection() {
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <div className="w-full max-w-screen-xl mx-auto px-4 py-10">
      {/* Mobile Dropdown View */}
      <div className="block lg:hidden text-center">
        <h2 className="text-xl font-bold mb-4">
          Roommates & Rooms for Rent in Popular Locations
        </h2>
        <div className="relative inline-block text-left mb-6">
          <Button
            variant="outline"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="rounded-full border-[#EE436B] text-[#000] hover:bg-pink-50 px-4"
          >
            {activeTab}
            <ChevronDown className="ml-2 h-4 w-4" />
          </Button>
          {dropdownOpen && (
            <div className="absolute mt-2 w-full z-10 bg-white border rounded shadow">
              {tabs.map((tab) => (
                <div
                  key={tab}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm text-left"
                  onClick={() => {
                    setActiveTab(tab);
                    setDropdownOpen(false);
                  }}
                >
                  {tab}
                </div>
              ))}
            </div>
          )}
        </div>

        <ul className="space-y-4 text-base text-gray-800">
          {phonelocations.map((location, index) => (
            <li key={index}>
              <a
                href="#"
                className={`text-xl`}
              >
                {location}
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Desktop Tabs View */}
      <div className="hidden lg:block">
        <h2 className="text-3xl text-center text-[#981B1B] font-serif mb-6 italic">
          Helpful links
        </h2>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="justify-center flex-wrap mb-6 bg-white shadow-none w-full border-b-[1px] border-[#D9D9D9]">
            {tabs.map((tab, index) => (
              <TabsTrigger key={index} className={`bg-white text-[#000] border-0 rounded-none py-4 shadow-none  ${tab==activeTab ? "border-b-[1px] border-[#F2222B]": "border-0"}`}  value={tab}>
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>
          {tabs.map((tab) => (
            <TabsContent key={tab} value={tab}>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3  gap-4 text-gray-800">
                {locations.map((location, index) => (
                  <a key={index} href="#" className="hover:underline block text-xl">
                    {location}
                  </a>
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
