
"use client";
import React, { useEffect, useRef } from 'react';
import OurCommunitySaysCard from '../common/OurCommunitySaysCard';
import api from '@/lib/axios';
import './communityScroll.css'; // Make sure this path is correct

const cardsData = [
  { id: 1, text: "Card 1", gif:"https://media.tenor.com/tDO8ufPuEK8AAAAM/milky-way-star-gold.gif" },
  { id: 2, text: "Card 2", gif: "https://media.tenor.com/dGLZnTUGV_UAAAAM/galaxy.gif" },
  { id: 3, text: "Card 3", gif: "https://media.tenor.com/vhtDBGUTPlEAAAAM/galaxy-space.gif" },
  { id: 4, text: "Card 4", gif: "https://media.tenor.com/QZIOWXld-s0AAAAM/pretty-sky.gif" },
  { id: 5, text: "Card 5", gif: "https://media.tenor.com/9kSC_0nI9rcAAAAM/king.gif" },
];

const InfiniteScrollColumn = ({ cards, delayMultiplier = 1 }) => {
  return (
    <div className="overflow-hidden gap-2 h-[1080px] w-[250px] group">
      <div
        className="vertical-slider group-hover:paused"
        style={{
          
          '--duration': `${20 / delayMultiplier}s`,
        }}
      >
        {[...cards, ...cards].map((card, idx) => (
          <div key={idx} className="vertical-item">
            <OurCommunitySaysCard />
          </div>
        ))}
      </div>
    </div>
  );
};


const ListenOurCommuSection = () => {
  const getReviews = async () => {
    try {
      let response = await api.get('/api/v1/reviews', {
        maxBodyLength: Infinity,
      });
      let responsedata = response.data.reviews;
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getReviews();
  }, []);

  return (
    <div className='w-full bg-[#FEF2F2] flex flex-col lg:flex-row justify-center items-center py-8'>
      <div className='w-[90%] flex flex-col lg:flex-row items-center justify-between'>
        <div className='w-full lg:w-[48%] flex flex-col justify-center lg:items-center'>
          <div className='text-[#000] text-xl lg:text-6xl font-semibold w-[200px] lg:w-[650px]'>
            Listen what our community says..
          </div>
          <img
            src={"/svg/reviewAvatar.svg"}
            className='w-[95%] max-h-[400px] lg:max-h-[600px] sm:object-fit max-w-[600px] -mt-14'
          />
        </div>

        <div className="hidden lg:flex gap-3 mt-8 w-[50%] max-w-[850px] my-8 cursor-pointer justify-center">
          <InfiniteScrollColumn cards={cardsData} delayMultiplier={1} />
          <InfiniteScrollColumn cards={cardsData} delayMultiplier={1.3} />
          <InfiniteScrollColumn cards={cardsData} delayMultiplier={1.6} />
        </div>
      </div>

      <div className='w-full flex lg:hidden flex-row overflow-x-scroll px-8 pb-5'>
        {[1, 2, 3, 4, 5, 6].map((item, index) => (
          <OurCommunitySaysCard key={index} />
        ))}
      </div>
    </div>
  );
};

export default ListenOurCommuSection;
