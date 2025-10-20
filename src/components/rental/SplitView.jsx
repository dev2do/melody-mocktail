import React, { useState } from 'react'
import MulitipleRooms from '../common/MultipleRooms'
import MapComponent from './MapComponents'


const SplitView = ({propertiesList}) => {
    const [activeMarker, setActiveMarker] = useState(null);
  const [hoverId, setHoverId] = useState(null);
  return (
    <div className='w-full flex-row hidden lg:flex '>
        <div className='w-[53%] flex flex-col'>
            {
                propertiesList.map((data, idx)=>{
                    return(
                        <div key={idx} className='w-full'>
                            <MulitipleRooms room={data}/>
                        </div>
                    )
                })
            }
        </div>
        <div className='w-[45%] bg-gray-200 h-auto'>
        <MapComponent
            markers={propertiesList}
            hoverId={hoverId}
            setHoverId={setHoverId}
            setActiveMarker={setActiveMarker}
            activeMarker={activeMarker}
          />
        </div>
    </div>
  )
}

export default SplitView