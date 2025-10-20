// 



'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { PiMapPinFill } from "react-icons/pi";
import MapComponent from '../rental/MapComponents';
import { useRentalStore } from '@/store/useRentalStore';
import { useEffect } from 'react';

// Zod schema
const schema = z.object({
  house_no: z.string().min(1, "House number is required"),
  address_details: z.string().min(1, "Address details are required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  country: z.string().min(1, "Country is required"),
  zip_code: z.string().min(1, "Zip code is required"),
});

export default function PropertyAddress({ onBack, onNext }) {
  const [coords, setCoords] = useState({ lat: 0, lng: 0 });
  const propertyAddress = useRentalStore((state) => state.propertyAddress);
  const setPropertyAddress = useRentalStore((state) => state.setPropertyAddress);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = (data) => {
    const formatted = {
      address: {
        house_no: data.house_no,
        address_details: data.address_details,
        city: data.city,
        state: data.state,
        zip_code: data.zip_code,
        country: data.country,
      },
      latitude: coords.lat,
      longitude: coords.lng,
    };

    console.log(formatted);
    onNext?.(formatted);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-[96%] mx-auto space-y-6 px-4 py-8 flex flex-col items-center min-h-[250px]"
    >
      <h2 className="text-2xl lg:text-4xl font-bold text-center">What's the address of your property?</h2>

      {/* Map */}
      <div className="max-w-[700px] w-full">
        <div className="rounded-lg overflow-hidden border h-[180px] lg:h-[240px] bg-muted">
          <MapComponent
            markers={[]}
            setActiveMarker={() => {}}
            setHoverId={() => {}}
            hoverId={null}
            activeMarker={null}
            // onSelectPosition={(lat, lng) => setCoords({ lat, lng })}
          />
        </div>

        {/* Fields */}
        <div className="space-y-4">
          <div>
            <Label className="text-[#1C252E] py-2">House No / Flat / Block No</Label>
            <div className="flex items-center">
              <Input
                placeholder="i.e 70 Washington Square South"
                {...register('house_no')}
                className="my-2 h-12 pr-7"
                value={propertyAddress.house_no || ''}
                onChange={(e) => {
                  setPropertyAddress({ ...propertyAddress, house_no: e.target.value });
                  // If you want to keep react-hook-form in sync:
                  setValue('house_no', e.target.value);
                }}
              />
              <PiMapPinFill className="text-2xl -ml-7 text-[#637381]" />
            </div>
            {errors.house_no && <p className="text-sm text-red-500">{errors.house_no.message}</p>}
          </div>

          <div>
            <Label className="text-[#1C252E] py-2">Address details (Apartment / House name)</Label>
            <Input
              placeholder="Apartment number / House name"
              {...register('address_details')}
              className="my-2 h-12"
              value={propertyAddress.address_details || ''}
              onChange={(e) => {
                setPropertyAddress({ ...propertyAddress, address_details: e.target.value });
                setValue('address_details', e.target.value);
              }}
            />
            {errors.address_details && <p className="text-sm text-red-500">{errors.address_details.message}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-[#1C252E] py-2">City</Label>
              <Input {...register('city')} className="my-2 h-12" value={propertyAddress.city || ''} onChange={(e) => {
                setPropertyAddress({ ...propertyAddress, city: e.target.value });
                setValue('city', e.target.value);
              }} />
              {errors.city && <p className="text-sm text-red-500">{errors.city.message}</p>}
            </div>

            <div>
              <Label className="text-[#1C252E] py-2">State</Label>
              <Input {...register('state')} className="my-2 h-12" value={propertyAddress.state || ''} onChange={(e) => {
                setPropertyAddress({ ...propertyAddress, state: e.target.value });
                setValue('state', e.target.value);
              }} />
              {errors.state && <p className="text-sm text-red-500">{errors.state.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-[#1C252E] py-2">Country</Label>
              <Select onValueChange={(val) => {
                setPropertyAddress({ ...propertyAddress, country: val });
                setValue('country', val);
              }} value={propertyAddress.country || ''}>
                <SelectTrigger className="my-2 h-12">
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USA">USA</SelectItem>
                  <SelectItem value="India">India</SelectItem>
                </SelectContent>
              </Select>
              {errors.country && <p className="text-sm text-red-500">{errors.country.message}</p>}
            </div>

            <div>
              <Label className="text-[#1C252E] py-2">Zip code</Label>
              <Input {...register('zip_code')} className="my-2 h-12" value={propertyAddress.zip_code || ''} onChange={(e) => {
                setPropertyAddress({ ...propertyAddress, zip_code: e.target.value });
                setValue('zip_code', e.target.value);
              }} />
              {errors.zip_code && <p className="text-sm text-red-500">{errors.zip_code.message}</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-row items-center justify-center">
        {/* Removed Next button */}
      </div>
    </form>
  );
}