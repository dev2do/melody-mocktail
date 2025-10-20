import Image from 'next/image'
import React from 'react'
import { FaHeart } from "react-icons/fa";
import { IoCarOutline } from "react-icons/io5";
import { IoIosBicycle } from "react-icons/io";
import { IoIosWalk } from "react-icons/io";
import { TbBed } from "react-icons/tb";
import { FiWifi } from "react-icons/fi";
import { IoShirtOutline } from "react-icons/io5";
import { RiGroupLine } from "react-icons/ri";
import { CiCircleCheck } from "react-icons/ci";
import { CgTrees } from "react-icons/cg";
import { BsFillPatchCheckFill } from "react-icons/bs";
import { Button } from '../ui/button';

const ammenities = [
  {
    name:"2 Beds",
    Icon: <TbBed color='#EE436B' className=' mr-1' size={18}/>
  },
  {
    name:"Wifi Internet ",
    Icon: <FiWifi color='#EE436B' className=' mr-1' size={18}/>
  },
  {
    name:"Laundry Facilities",
    Icon: <IoShirtOutline color='#EE436B' className=' mr-1' size={18}/>
  },
  {
    name:"Dual Occupancy ",
    Icon: <RiGroupLine color='#EE436B' className=' mr-1' size={18}/>
  },
  {
    name:"Communal Areas",
    Icon: <CiCircleCheck color='#EE436B' className=' mr-1' size={18}/>
  },
  {
    name:"Garden",
    Icon: <CgTrees color='#EE436B' className=' mr-1' size={18}/>
  },
]

const RentalPostCard = () => {
  return (
    <div className='w-[90%] lg:max-w-[450px] bg-white shadow-xl flex flex-col items-center rounded-md my-2'>
        
        <div className="relative w-full max-w-[450px] max-h-[300px] lg:max-h-[260px] aspect-[5/4]">
          <Image
            src="https://melodymocktail.blob.core.windows.net/website%2FmmAwsImagesBucket/3f1d8c0d017193ab9030af2bf43675a3a118c604-1747296660774.png"
            fill
            className="object-cover object-center rounded-t-md"
            alt="Rental Image"
          />
        </div>

        <div className='flex w-11/12 flex-row items-center justify-between py-2 mt-2'>
          <h2 className='line-clamp-1 max-w-[85%] text-lg font-semibold text-[#232E38]'>
          Rental home in Brandon, Florida
          </h2>
          <div className=' cursor-pointer'>
            <FaHeart color={'#F2222B'} size={22}/>
          </div>
        </div>

        <a className='text-[#333333] w-11/12 text-sm py-1'>
        Home for Rent Close Access to Citi Bank JPMC / Chase, Brandon
        </a>

        <div className='text-[#333333] w-11/12 text-[12px] py-2 flex flex-row'>
          <a className='mr-1'>1.4 Min from City Center</a>  {"("} <IoCarOutline size={18} className='ml-1'/>13m.<IoIosBicycle size={18} className='ml-1'/>22m.  <IoIosWalk size={18} className='ml-1'/>30m{")"}
        </div>

        <div className='flex flex-row items-center space-y-2 space-x-2 flex-wrap w-11/12 py-2'>
          {
            ammenities.map((item , idx)=>{
              return(
                <div key={idx} className='flex flex-row items-center space-x-2 px-2 py-1 rounded-full border-[1px] border-[#807F7F80] text-[#000000] text-[12px] hover:scale-110 duration-300 transition-all'>
                  {item.Icon} {item.name}
                </div>
              )
            })
          }
        </div>

        <div className=' w-11/12 flex flex-row justify-between items-center text-[#232E38] pt-3 pb-6'>
          <div className='flex flex-row items-center'>
            <div className='flex items-end'>
              <div className='w-10 h-10 rounded-full bg-gray-400'></div>
              <BsFillPatchCheckFill color='#0DA918' className='-ml-3'/>
            </div>
            <div className='flex flex-col ml-3'>
              <span className='text-[8px]'>Posted By:</span>
              <span className='text-[12px] line-clamp-1 max-w-[80px]'>William Ben</span>
            </div>
          </div>
          <div className='w-[1px] h-[30px] bg-[#232E38] mx-3'></div>
          <span className=' line-clamp-1 '><strong>$350</strong>/month</span>
          <div className='w-[1px] h-[30px] bg-[#232E38] mx-3'></div>
          <Button className={`bg-[#EE436B] hover:bg-[#EE436B] text-[#fff] px-5 py-2 rounded-md hover:animate-pulse cursor-pointer`}>

          View Details

          </Button>
        </div>
    </div>
  )
}

export default RentalPostCard