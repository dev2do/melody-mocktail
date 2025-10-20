"use client";

import React from 'react'
import ExplorOurBlogs from '../common/ExploreOurBlogs'
import { useRentalStore } from '@/store/useRentalStore'
import AllCategorysOfRentalListingDetail from '../rentallistingdetailpage/AllCategorysOfRentalListingDetail';



const HouseDetail = () => {

    const {houseDetails, setHouseDetails} = useRentalStore();

    const getHouseDetail = async() => {
    
    }

  return (
    <div className='w-full min-h-[70vh] pt-[100px] lg:pt-[160px]'>
        <AllCategorysOfRentalListingDetail property={houseDetails} />
        <ExplorOurBlogs/>
    </div>
  )
}

export default HouseDetail