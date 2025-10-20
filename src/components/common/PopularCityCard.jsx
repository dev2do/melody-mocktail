

import React from 'react'
import { useRouter } from 'next/navigation';

// Hard coded array of city images
const CITY_IMAGES = [

  "https://media.istockphoto.com/id/816645584/photo/phaung-daw-paya-travel.jpg?s=612x612&w=0&k=20&c=roJn1qdkKDPadiKzq9jnrwMl3io54bYsp5kqxdDgcO0=",
  
  "https://media.istockphoto.com/id/1150011489/photo/ruins-of-athena-and-apollo-temple-in-side-turkey-one-is-famous-touristic-places.jpg?s=612x612&w=0&k=20&c=VnmfBPMDm9YFTpD666rHbgcw-yCDz0WkGo2c9-sIe6o=",
  
  "https://media.istockphoto.com/id/2214234878/photo/old-beautiful-building-with-a-dome.webp?a=1&b=1&s=612x612&w=0&k=20&c=AMGXcn3EYzECaKqCpx-fLi5iAca99WHWGISsHw8ElEo="
  
]

const PopularCityCard = ({ data }) => {
  const router = useRouter();
  
  // Get image based on city name or index
  const getImage = () => {
    if (!data.name) return CITY_IMAGES[0];
    
    // Simple hash function based on city name
    const hash = data.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return CITY_IMAGES[hash % CITY_IMAGES.length];
  };
  
  const handleClick = () => {
    router.push(`/rentals/posting?view=list&city=${encodeURIComponent(data.name)}`);
  };
  
  return (
    <div 
      className='group relative w-[105px] h-[105px] sm:w-[160px] sm:h-[160px] rounded-lg overflow-hidden cursor-pointer'
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      {/* Background Image - Using standard HTML img tag */}
      <img
        src={getImage()}
        alt={`${data.name} City`}
        className='absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105'
      />

      {/* Gradient overlay - lighter at top, darker at bottom */}
      <div className='absolute inset-0 bg-gradient-to-b from-black/10 via-black/30 to-black/70'></div>

      {/* Text content */}
      <div className='absolute inset-0 my-2 sm:my-3 flex flex-col items-center justify-end text-center text-white px-1 sm:px-2'>
        <h3 className='text-xs sm:text-sm font-bold truncate w-full'>{data.name}</h3>
        {data.starting_rent ? (
          <p className='text-[10px] sm:text-xs mt-0.5 sm:mt-1 font-bold'>From ${data.starting_rent}</p>
        ) : (
          <p className='text-[10px] sm:text-xs mt-0.5 sm:mt-1 font-bold'>{data.state}, {data.country}</p>
        )}
      </div>
    </div>
  )
}

export default PopularCityCard
