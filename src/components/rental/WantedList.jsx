import React from 'react'
import RentalRequirement from '../common/RentalRequirement'
import RentalPost from '../common/RentalSeekingCards'

const WantedList = ({ propertiesList, onWishlistToggle }) => {
  return (
    <div className='flex space-x-3 xl:space-x-4 px-[4%] lg:px-[2%] flex-col lg:flex-row pb-5 justify-between py-2 lg:py-6 lg:flex-wrap w-full  lg:bg-[#fff] bg-[#f7fffb]'>
      {propertiesList.map((item, id) => (
        <div key={id} className="w-full lg:w-[23%]">
          <RentalPost data={item} onWishlistToggle={onWishlistToggle} /> {/* ✅ pass it */}
        </div>
      ))}
    </div>
  );
};


export default WantedList

//  <div className='flex space-x-3 xl:space-x-4 px-[4%] lg:px-[2%] flex-col lg:flex-row pb-5 justify-between py-2 lg:py-6 lg:flex-wrap w-full  lg:bg-[#fff] bg-[#f7fffb]'>
//         {
//             propertiesList.map((item, id)=>{
//                 return(
//                     <div className='w-full lg:w-[23%] ' key={id}>
//                       <RentalPost key={id} data={item}/>
//                     </div>
//                 )
//             })
//         }
//     </div>