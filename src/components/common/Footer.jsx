"use client"
import Link from 'next/link'
import React, { useState } from 'react'
import { FaFacebook } from "react-icons/fa";
import { AiFillInstagram } from "react-icons/ai";
import { FaLinkedinIn } from "react-icons/fa";
import { FaYoutube } from "react-icons/fa6";
import { FaSquareXTwitter } from "react-icons/fa6";
import { MdPhoneInTalk } from "react-icons/md";
import { MdEmail } from "react-icons/md";
import { FaAnglesRight } from "react-icons/fa6";

// Import your popup component
import AdvertisePopup from '../landing/AdvertisePopup'  // Adjust the path as needed

const Footer = () => {
  const [showPopup, setShowPopup] = useState(false);

  const openPopup = () => setShowPopup(true);
  const closePopup = () => setShowPopup(false);

  return (
    <div className='footerBackground w-full py-6 bottom-0 flex flex-col items-center'>
      <div className='flex flex-col lg:flex-row justify-between w-[100%] py-6 border-b-[2px] border-[#656565]  px-2'>
        <div className='w-full sm:w-[152px] flex justify-center'>
          <img
            src={"https://melodymocktail.blob.core.windows.net/website%2FmmAwsImagesBucket/MmNewLogo%201%403x-1747228518496.png"}
            className='w-[152px] h-[71px] object-cover text-center'
            alt="Melody Mocktail Logo"
          />
        </div>

        <div className='w-[100%] lg:w-[60%] text-sm mt-5 lg:mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-bold text-white'>
          <Link href="/" className='hover:underline transition-all duration-300 cursor-pointer'>HOME</Link>
          <Link href="/about-us" className='hover:underline transition-all duration-300 cursor-pointer'>ABOUT US</Link>
          <Link href="/blogs/blogListing" className='hover:underline transition-all duration-300 cursor-pointer'>BLOGS</Link>
          <Link href="/contact-us" className='hover:underline transition-all duration-300 cursor-pointer'>CONTACT US</Link>
          <Link href="/termsandconditions" className='hover:underline transition-all duration-300 cursor-pointer'>TERMS & CONDITIONS</Link>
          <Link href="/privacypolicy" className='hover:underline transition-all duration-300 cursor-pointer'>PRIVACY POLICY</Link>
        </div>

        <div className='mt-3 py-1 text-[#FFE8AB] flex lg:hidden'>
          Follow us on
        </div>
        <div className='flex flex-row items-center justify-between space-x-8 mt-5 lg:mt-3 w-[90%] lg:w-auto'>
          <Link href={"https://www.facebook.com/melodymocktail/"}>
            <FaFacebook size={26} className='text-[#ffe8ab] hover:scale-125 duration-300 transition-all' />
          </Link>
          <Link href={"https://www.instagram.com/melody_mocktail/?hl=en"}>
            <AiFillInstagram size={26} className='text-[#ffe8ab] hover:scale-125 duration-300 transition-all' />
          </Link>
          <Link href={"https://in.linkedin.com/company/melody-mocktail"}>
            <FaLinkedinIn size={26} className='text-[#ffe8ab] hover:scale-125 duration-300 transition-all' />
          </Link>
          <Link href={"https://www.youtube.com/@melodymocktail"}>
            <FaYoutube size={26} className='text-[#ffe8ab] hover:scale-125 duration-300 transition-all' />
          </Link>
          <Link href={"https://x.com/MelodyMocktail"}>
            <FaSquareXTwitter size={26} className='text-[#ffe8ab] hover:scale-125 duration-300 transition-all' />
          </Link>
        </div>
      </div>

      <div className='flex w-[90%] flex-col lg:flex-row justify-between items-start lg:items-center py-10 space-y-5 lg:space-y-0'>
        <a className='text-2xl lg:text-3xl text-[#fff] font-bold'>DO YOU WANT TO POST AN AD?</a>

        {/* Make this clickable to open popup */}
        <div
          onClick={openPopup}
          className='text-xl font-semibold text-[#FFE8AB] cursor-pointer hover:scale-110 transition-all duration-300 hover:underline flex flex-row items-center select-none'
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') openPopup() }}
        >
          Advertise With us here <FaAnglesRight className='ml-1 mt-[2px]' size={18} />
        </div>

        {/* <div className='text-xl text-[#fff] font-bold flex flex-row items-center'><MdPhoneInTalk className='mr-3' />+1 4694434605 </div> */}
        <div className='text-xl text-[#fff] font-bold flex flex-row items-center'><MdEmail className='mr-3' />help@melodymocktail.com</div>
      </div>

      <div className='flex w-[90%] flex-col lg:flex-row justify-center items-center py-6'>
        <a className='text-xs text-[#fff] '>MELODY MOCKTAIL@2024, ALL RIGHT RESERVED</a>
        
      </div>

      {/* Conditionally render popup */}
      {showPopup && <AdvertisePopup isOpen={showPopup} onClose={closePopup} />}
    </div>
  );
};

export default Footer
