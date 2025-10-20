import React from 'react'
import RentalPostCard from '../common/RentalPostCard'

const ListView = ({propertiesList}) => {
  return (
    <div className='flex space-x-3 xl:space-x-4 px-[4%] lg:px-1 flex-col lg:flex-row pb-5 py-2 lg:py-6 lg:flex-wrap w-full lg:justify-center lg:items-center lg:gap-[20px] xl:gap-[30px] lg:bg-[#fff] bg-[#f7fffb]'>
        {
            propertiesList.map((item, idx)=>{
                return(
                    // <div className='w-[29%] ml-[1%]' key={idx}>
                      <RentalPostCard key={idx} data={item}/>
                    // </div>
                )
            })
        }
    </div>
  )
}

export default ListView