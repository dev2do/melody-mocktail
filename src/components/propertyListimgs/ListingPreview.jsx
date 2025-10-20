import { ChevronLeft } from 'lucide-react'
import React from 'react'
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarDays, Bed, Bath, Ruler, Home, Edit } from 'lucide-react';
import Image from "next/image";


const ListingPreview = ({data, imgData, videoData}) => {
  return (
    <div className="p-6 flex flex-col gap-8 items-center text-center h-[80vh]">
        <div onClick={()=>{
            onBack()
        }} href="/user/listings" className=" top-8 w-[96%] flex flex-row items-center text-[#000] cursor-pointer">
            <ChevronLeft />
            <a className="ml-1">Back</a>
        </div>
      {/* <h2 className="text-2xl font-semibold mt-8 lg:mt-16 max-w-[75%]">Are you looking to rent out a property or seeking for a property?</h2> */}
      <div className="max-w-5xl mx-auto p-4 space-y-6">
      {/* Header Section */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">Review Property Details</h1>
          <p className="text-sm text-muted-foreground"><strong>{data.property_name}, {data.address.state} |</strong> {data.address.house_no}, {data.address.address_details}, {data.address.city}, {data.address.country}</p>
        </div>
        <Button variant="secondary" className="text-sm flex items-center gap-2 hover:text-white hover:bg-[#EE436B] transition-all duration-300">
          <Edit className="w-4 h-4" /> Edit
        </Button>
      </div>

      {/* Confirmation Text */}
      <p className="text-xs text-muted-foreground">
        By selecting confirm, you agree that this property post reflects your requirements, and agree it will be posted and applications will be processed
        following Melody mocktails Terms, cookie and privacy policies.
      </p>

      {/* Date Available */}
      <div className="text-red-500 font-medium">Available From : 10-1-2025</div>

      {/* Images Grid */}
      <div className="grid grid-cols-4 gap-2">
        <div className="col-span-2 row-span-2">
          <Image src="/images/image2.png" width={600} height={400} alt="Main property" className="rounded-xl w-full h-full object-cover" />
        </div>
        {(data.property_photos ? data.property_photos : imgData).map((i) => (
          <Image key={i} src={`/image${i}.jpg`} width={300} height={200} alt={`Property ${i}`} className="rounded-xl object-cover w-full h-24" />
        ))}
        <div className="relative rounded-xl bg-muted flex items-center justify-center text-lg font-medium text-muted-foreground">
          +10
        </div>
      </div>

      {/* Property Info */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xl font-semibold">
          <Home className="w-5 h-5" /> Rental Home In Brandon, Florida
          {/* <Badge variant="outline">Villa</Badge> */}
        </div>
        <p className="text-muted-foreground text-sm">10420 Queens Blvd, Forest Hills, NY 11375, USA</p>
        <p className="text-sm text-muted-foreground">1.4 Min From City Center (13m walk, 22m bus, 30m car)</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2 text-center mt-4">
        <div className="border rounded-xl p-4">
          <p className="text-lg font-bold">$2500</p>
          <p className="text-xs text-muted-foreground">Rent Per Month</p>
        </div>
        <div className="border rounded-xl p-4">
          <p className="text-lg font-bold">Long Term</p>
          <p className="text-xs text-muted-foreground">Stay</p>
        </div>
        <div className="border rounded-xl p-4">
          <p className="text-lg font-bold">2</p>
          <p className="text-xs text-muted-foreground">Beds</p>
        </div>
        <div className="border rounded-xl p-4">
          <p className="text-lg font-bold">2</p>
          <p className="text-xs text-muted-foreground">Baths</p>
        </div>
        <div className="col-span-4 border rounded-xl p-4 text-center">
          <p className="text-lg font-bold">850</p>
          <p className="text-xs text-muted-foreground">SQFT</p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="w-full mt-6">
        <TabsList className="grid grid-cols-6 w-full">
          {['Overview', 'Top features', 'Amenities', 'Additional Information', 'Bills Included', 'Explore neighborhood'].map((tab, idx) => (
            <TabsTrigger key={idx} value={tab.toLowerCase().replace(/ /g, '-')}>{tab}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Overview Content */}
      <div>
        <h3 className="font-semibold">Overview</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Private room with bath, in house laundry. Only Electricity extra. Primary location – Target 3 min Drive – Walmart 4 min Drive – min Drive Contact for more details.
        </p>
      </div>

      {/* Top Amenities */}
      <div className="mt-4">
        <h3 className="font-semibold">Top Amenities</h3>
        <div className="flex flex-wrap gap-2 mt-2">
          {["WIFI", "Air Conditioning", "TV/ Cable", "Refrigerator", "Washer", "Dryer", "Room Heater", "Microwave"].map((item, i) => (
            <Badge key={i} variant="outline">{item}</Badge>
          ))}
        </div>
      </div>
    </div>
    </div>
  )
}

export default ListingPreview