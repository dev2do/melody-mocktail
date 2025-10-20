import React from 'react'
import { HiXCircle } from "react-icons/hi2";


const SelectedAttributes = ({list, onRemove}) => {
  return (
    <div className='w-full flex flex-row items-center flex-wrap gap-x-2 gap-y-2 py-3'>
        {
            list?.map((item, index)=>{
                return(
                    <div key={index} className='px-2 py-1 w-fit rounded-md flex flex-row items-center bg-[#A2111829]'>
                        <p className='text-[#EE436B]'>{item}</p>
                        <HiXCircle onClick={()=>{
                            onRemove(item)
                        }} size={20} className='text-[#EE436B] ml-2 cursor-pointer hover:animate-pulse'/>
                    </div>
                )
            })
        }
    </div>
  )
}

export default SelectedAttributes