

"use client";
import React from 'react';
import Link from 'next/link';
import { FaFacebook, FaLinkedinIn } from "react-icons/fa";
import { AiFillInstagram } from "react-icons/ai";
import { FaYoutube } from "react-icons/fa6";
// import { FaSquareXTwitter } from "react-icons/fa6";

import './communityScroll.css'; // Reuse the same CSS

const cardsData = [
  { id: 1, text: "Card 1", gif:"https://media.tenor.com/tDO8ufPuEK8AAAAM/milky-way-star-gold.gif" },
  { id: 2, text: "Card 2", gif: "https://media.tenor.com/dGLZnTUGV_UAAAAM/galaxy.gif" },
  { id: 3, text: "Card 3", gif: "https://media.tenor.com/vhtDBGUTPlEAAAAM/galaxy-space.gif"  },
  { id: 4, text: "Card 4", gif: "https://media.tenor.com/QZIOWXld-s0AAAAM/pretty-sky.gif"  },
  { id: 5, text: "Card 5", gif: "https://media.tenor.com/9kSC_0nI9rcAAAAM/king.gif"  },
];

const InfiniteScrollColumn = ({ cards, delayMultiplier = 1 }) => {
  return (
    <div className="overflow-hidden h-[600px] w-[200px] group">
      <div
        className="vertical-slider group-hover:paused"
        style={{
          '--duration': `${20 / delayMultiplier}s`,
        }}
      >
        {[...cards, ...cards].map((card, idx) => (
          <div
            key={idx}
            className="vertical-item flex items-center justify-center rounded-md overflow-hidden"
          >
            <img
              src={card.gif}
              className="h-[300px] w-full object-cover rounded-md"
              alt={`card-${idx}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

const JoinOurCommunitySection = () => {
  return (
    <div className='w-full hidden py-8 bg-[#FDF3F2] lg:flex flex-col items-center'>
      <div className='text-4xl text-[#000000] font-semibold'>
        Join Our Community
      </div>

      <div className='flex flex-row items-center justify-between space-x-8 mt-[50px]'>
        <Link href={"/"}><FaFacebook size={26} className='text-[#3C0508] hover:scale-125 duration-300 transition-all'/></Link>
        <Link href={"/"}><AiFillInstagram size={26} className='text-[#3C0508] hover:scale-125 duration-300 transition-all'/></Link>
        <Link href={"/"}><FaLinkedinIn size={26} className='text-[#3C0508] hover:scale-125 duration-300 transition-all'/></Link>
        <Link href={"/"}><FaYoutube size={26} className='text-[#3C0508] hover:scale-125 duration-300 transition-all'/></Link>
        {/* <Link href={"/"}><FaSquareXTwitter size={26} className='text-[#3C0508] hover:scale-125 duration-300 transition-all'/></Link> */}
      </div>

      <div className="flex gap-3 mt-10 cursor-pointer justify-center">
        <InfiniteScrollColumn cards={cardsData} delayMultiplier={1} />
        <InfiniteScrollColumn cards={cardsData} delayMultiplier={1.3} />
        <InfiniteScrollColumn cards={cardsData} delayMultiplier={1.6} />
        <InfiniteScrollColumn cards={cardsData} delayMultiplier={2} />
        <InfiniteScrollColumn cards={cardsData} delayMultiplier={2.2} />
        <InfiniteScrollColumn cards={cardsData} delayMultiplier={1.8} />
      </div>
    </div>
  );
};

export default JoinOurCommunitySection;
