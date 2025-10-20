import React from 'react'
import RecentlyUploadedRentalPosts from './RecentlyUploadedRentalPosts'
import WhyMelodyMocktails from './WhyMelodyMocktails'
import RentalRequirement from '../common/RentalRequirement'
import TravelCompanionSection from '../TravelcompanionLand/TravelCompanionSection'
import ListenOurCommuSection from '../listenOurCommunity/ListenOurCommuSection'
import ExplorOurBlogs from '../common/ExploreOurBlogs'
import JoinOurCommunitySection from '../joinOurCommunity/JoinOurCommunitySection'
import JoinOurCommunitySectionSm from '../joinOurCommunity/JoinOurCommunitySectionSm'
import RoomsAndRoommates from '../common/RoomsAndRoommates'
import JoinOurCommunity from '../joinOurCommunity/JoinOurCommunitySignUp'
import PopularCitiesSection from '../popularCity/PopularCitiesSection'
import Ads3layout from '../common/AdsSection/Ads3layout'
import Ads2layout from '../common/AdsSection/Ads2layout'
import HelpfullLinksSection from '../rental/HelpfullLinksSection'

const HomePage = () => {
  return (
    <div className='w-full flex flex-col items-center'>
        <div className='w-full h-[400px] flex flex-row items-center justify-center bg-gray-200 text-red-700 text-3xl font-semibold'>
            Hero section 
        </div>
        {/* <RecentlyUploadedRentalPosts/>
        <Ads3layout/>
        <WhyMelodyMocktails/>
        <RentalRequirement/>
        <PopularCitiesSection/>
        <Ads2layout/>
        <TravelCompanionSection/>
        <ListenOurCommuSection/>
        <ExplorOurBlogs/>
        <JoinOurCommunitySection/>
        <JoinOurCommunitySectionSm/>
        <HelpfullLinksSection/>
        <JoinOurCommunity/> */}
    </div>
  )
}

export default HomePage