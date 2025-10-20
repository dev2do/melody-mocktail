"use client";
// import HouseCard from "@/shared/HouseCard";
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map,
  MapCameraChangedEvent,
  MapCameraProps,
  Marker,
  Pin,
  useMap,
} from "@vis.gl/react-google-maps";
import { House } from "lucide-react";

import React, { useCallback, useEffect, useState } from "react";
// import { AdvancedMarkerInfoWindow } from "../googlecomponents/AdvancedMarkerInfoWindow";
// import { formatted } from "@/data";

const MapTypeId = {
  HYBRID: "hybrid",
  ROADMAP: "roadmap",
  SATELLITE: "satellite",
  TERRAIN: "terrain",
};

// const mapStyling = [
//   { elementType: "geometry", stylers: [{ color: "#ebe3cd" }] },
//   { elementType: "labels.text.fill", stylers: [{ color: "#523735" }] },
//   {
//     elementType: "labels.text.stroke",
//     stylers: [{ color: "#f5f1e6" }],
//   },
//   {
//     featureType: "administrative",
//     elementType: "geometry.stroke",
//     stylers: [{ color: "#c9b2a6" }],
//   },
//   {
//     featureType: "administrative.land_parcel",
//     elementType: "geometry.stroke",
//     stylers: [{ color: "#dcd2be" }],
//   },
//   {
//     featureType: "administrative.land_parcel",
//     elementType: "labels.text.fill",
//     stylers: [{ color: "#ae9e90" }],
//   },
//   {
//     featureType: "landscape.natural",
//     elementType: "geometry",
//     stylers: [{ color: "#dfd2ae" }],
//   },
//   {
//     featureType: "poi",
//     elementType: "geometry",
//     stylers: [{ color: "#dfd2ae" }],
//   },
//   {
//     featureType: "poi",
//     elementType: "labels.text.fill",
//     stylers: [{ color: "#93817c" }],
//   },
//   {
//     featureType: "poi.park",
//     elementType: "geometry.fill",
//     stylers: [{ color: "#a5b076" }],
//   },
//   {
//     featureType: "poi.park",
//     elementType: "labels.text.fill",
//     stylers: [{ color: "#447530" }],
//   },
//   {
//     featureType: "road",
//     elementType: "geometry",
//     stylers: [{ color: "#f5f1e6" }],
//   },
//   {
//     featureType: "road.arterial",
//     elementType: "geometry",
//     stylers: [{ color: "#fdfcf8" }],
//   },
//   {
//     featureType: "road.highway",
//     elementType: "geometry",
//     stylers: [{ color: "#f8c967" }],
//   },
//   {
//     featureType: "road.highway",
//     elementType: "geometry.stroke",
//     stylers: [{ color: "#e9bc62" }],
//   },
//   {
//     featureType: "road.highway.controlled_access",
//     elementType: "geometry",
//     stylers: [{ color: "#e98d58" }],
//   },
//   {
//     featureType: "road.highway.controlled_access",
//     elementType: "geometry.stroke",
//     stylers: [{ color: "#db8555" }],
//   },
//   {
//     featureType: "road.local",
//     elementType: "labels.text.fill",
//     stylers: [{ color: "#806b63" }],
//   },
//   {
//     featureType: "transit.line",
//     elementType: "geometry",
//     stylers: [{ color: "#dfd2ae" }],
//   },
//   {
//     featureType: "transit.line",
//     elementType: "labels.text.fill",
//     stylers: [{ color: "#8f7d77" }],
//   },
//   {
//     featureType: "transit.line",
//     elementType: "labels.text.stroke",
//     stylers: [{ color: "#ebe3cd" }],
//   },
//   {
//     featureType: "transit.station",
//     elementType: "geometry",
//     stylers: [{ color: "#dfd2ae" }],
//   },
//   {
//     featureType: "water",
//     elementType: "geometry.fill",
//     stylers: [{ color: "#b9d3c2" }],
//   },
//   {
//     featureType: "water",
//     elementType: "labels.text.fill",
//     stylers: [{ color: "#92998d" }],
//   },
// ];

const mapStyling = [
  {
    featureType: "all",
    elementType: "labels",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "landscape",
    elementType: "geometry",
    stylers: [{ color: "#e0e0e0" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#aadd77" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#aadaff" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ visibility: "off" }],
  },
];



const MapComponent = ({
  setActiveMarker,
  activeMarker,
  markers,
  hoverId,
  setHoverId,
}) => {
  const mar = markers.filter((ite) => ite.id === hoverId)[0];

  var latitude = 40.58//markers[0].latitude ? markers[0].latitude : 40.58
  var longitude = -74.0//markers[0].longitude ? markers[0].longitude : -76.48

  const INITIAL_CAMERA = {
    center: { lat: latitude, lng:  longitude},
    zoom: 12,
  };
  return (
    // <APIProvider apiKey={"AIzaSyDSEingQRSq2mdMmAuMAil-Qr-uQRlWAIM"}>
    //   <Map
    //     id="gmap"
    //     mapId="8c732c82e4ec29d9"
    //     gestureHandling=""
    //     disableDefaultUI
    //     fullscreenControl={false}
    //     styles={mapStyling}
    //     defaultCenter={INITIAL_CAMERA.center}
    //     defaultZoom={INITIAL_CAMERA.zoom}
    //   >
    //     {/* <AdvancedMarkerInfoWindow
    //       activeMarker={activeMarker}
    //       setActiveMarker={setActiveMarker}
    //       housemarkers={markers}
    //       hoverId={hoverId}
    //       setHoverId={setHoverId}
    //       points={formatted}
    //     /> */}
    //   </Map>
    // </APIProvider>

    <APIProvider apiKey={"AIzaSyDSEingQRSq2mdMmAuMAil-Qr-uQRlWAIM"}>
      <Map
        id="gmap"
        mapId="8c732c82e4ec29d9"
        gestureHandling="greedy"
        disableDefaultUI={true}
        zoomControl={true}
        fullscreenControl={false}
        styles={mapStyling}
        defaultCenter={INITIAL_CAMERA.center}
        defaultZoom={INITIAL_CAMERA.zoom}
      >
        {markers.map((item) => {
          // Ensure latitude and longitude are valid numbers
          const lat = Number(item.latitude);
          const lng = Number(item.longitude);
          if (isNaN(lat) || isNaN(lng)) return null;
          return (
            <React.Fragment key={item.id}>
              <AdvancedMarker
                position={{ lat, lng }}
                onClick={() => setActiveMarker(item.id)}
              >
                <div className="bg-white text-black shadow-md px-3 py-1 rounded-md text-sm font-semibold text-center flex flex-col items-center border-[1px] border-gray-300">
                  <House size={15}/> ${item.rent_price || "--"}
                </div>
              </AdvancedMarker>

              {activeMarker === item.id && (
                <InfoWindow
                  position={{ lat, lng }}
                  onCloseClick={() => setActiveMarker(null)}
                >
                  <div className="w-[270px] p-1 flex flex-row items-center rounded-lg">
                    <img
                      src={"https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fGhvdXNlfGVufDB8fDB8fHww"}
                      alt={item.title}
                      className="w-[100px] h-[100px] object-cover rounded"
                    />
                    <div className="flex flex-col ml-2 min-w-[150px]">
                      <div className="font-semibold text-sm mt-1">{item.title}</div>
                      <div className="text-gray-500 text-xs">{item.address.street +","+ item.address.city}</div>
                      <div className="font-bold text-sm mt-1">${item.rent_price || "--"}/Month</div>
                      <button className="text-blue-500 text-sm mt-1">
                        View Details →
                      </button>
                    </div>
                  </div>
                </InfoWindow>
              )}
            </React.Fragment>
          );
        })}
      </Map>
    </APIProvider>
  );
};

export default MapComponent;
