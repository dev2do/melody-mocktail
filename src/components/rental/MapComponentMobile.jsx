"use client";
import React, { useState } from 'react'
import MapComponent from './MapComponents'

const MapComponentMobile = ({propertiesList}) => {
    const [activeMarker, setActiveMarker] = useState(null);
  const [hoverId, setHoverId] = useState(null);


  return (
    <div className="slide-down-container w-full h-[60vh] " >
        <MapComponent
            markers={propertiesList}
            hoverId={hoverId}
            setHoverId={setHoverId}
            setActiveMarker={setActiveMarker}
            activeMarker={activeMarker}
        />
    </div>
  )
}

export default MapComponentMobile