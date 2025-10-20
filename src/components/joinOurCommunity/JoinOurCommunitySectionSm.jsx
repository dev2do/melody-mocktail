import React from 'react'
import { FaFacebook } from "react-icons/fa";
import { AiFillInstagram } from "react-icons/ai";
import { FaLinkedinIn } from "react-icons/fa";
import { FaYoutube } from "react-icons/fa6";
import Link from 'next/link';
import { FaAnglesRight } from "react-icons/fa6";


const JoinOurCommunitySectionSm = () => {
  return (
    <div className='flex flex-col lg:hidden w-full px-5 bg-[#FDF3F2] py-6'>
        <a className='text-xl text-[#000] font-bold'>Join Our Community</a>
        <div className='flex flex-row items-center justify-between space-x-4 mt-[25px] '>
            <div className='flex flex-row items-center space-x-4'>
                <Link href={"/"}>
                    <FaFacebook size={35} className='text-[#3C0508] hover:scale-125 duration-300 transition-all'/>
                </Link>
                <Link href={"/"}>
                    <AiFillInstagram size={35} className='text-[#3C0508] hover:scale-125 duration-300 transition-all'/>
                </Link>
                <Link href={"/"}>
                    <FaLinkedinIn size={35} className='text-[#3C0508] hover:scale-125 duration-300 transition-all'/>
                </Link>
                <Link href={"/"}>
                    <FaYoutube size={35} className='text-[#3C0508] hover:scale-125 duration-300 transition-all'/>
                </Link>
            </div>
            <Link href={"/"} className='text-[#981B1B] flex items-center '>
                See More <FaAnglesRight className='ml-1' size={15}/>
            </Link>
        </div>
        <div className='mt-5 flex flex-col '>
            <div className='flex flex-row items-center justify-between py-2'>
                <img
                    src={"https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExZTRrZjhrZXlsMXl6YTk4a2VnOTl1cmZiNThtM28ybTZmcHdqOXNqZyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/3o72F8t9TDi2xVnxOE/200.webp"}
                    className='w-[35%] h-[180px] object-cover  rounded-md'
                />
                <img
                    src={"https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExZTRrZjhrZXlsMXl6YTk4a2VnOTl1cmZiNThtM28ybTZmcHdqOXNqZyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/eCGTfFtjcp928/200.webp"}
                    className='w-[60%] h-[180px] object-cover  rounded-md'
                />
            </div>
            <div className='flex flex-row items-center justify-between py-2'>
                <img
                    src={"https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExZTRrZjhrZXlsMXl6YTk4a2VnOTl1cmZiNThtM28ybTZmcHdqOXNqZyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/3o72F8t9TDi2xVnxOE/200.webp"}
                    className='w-[60%] h-[150px] object-cover rounded-md'
                />
                <img
                    src={"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExb2t2Ync0ZmV5aWtwcG5yaWkzZTJka2hrZzE0c2YyM2NwcnJtZm9mMyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/26BoCVdjSJOWT0Fpu/200.webp"}
                    className='w-[35%] h-[150px] object-cover rounded-md'
                />
                
            </div>
            <div className='flex flex-row items-center justify-between py-2'>
                <img
                    src={"https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExZTRrZjhrZXlsMXl6YTk4a2VnOTl1cmZiNThtM28ybTZmcHdqOXNqZyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/3o72F8t9TDi2xVnxOE/200.webp"}
                    className='w-full h-[160px] object-cover rounded-md'
                />
                
            </div>
        </div>
    </div>
  )
}

export default JoinOurCommunitySectionSm