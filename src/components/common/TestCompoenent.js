import React from 'react'
import { Skeleton } from '../ui/skeleton'
import RentalPost from './RentalSeekingCards'
import MultipleRoom from"./MultipleRooms"
import ExploreOurBlogs  from "./ExploreOurBlogs"

const TestCompoenent = () => {
  return (
    <>
    <div className="flex flex-col space-y-3">
      <Skeleton className="h-[325px] w-[350px] rounded-xl" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-[350px]" />
        <Skeleton className="h-4 w-[300px]" />
      </div>

    </div>
      <RentalPost/>
      <MultipleRoom/>
      <ExploreOurBlogs/>
    </>
  )
}

export default TestCompoenent