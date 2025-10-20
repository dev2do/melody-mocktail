// GoogleMapBox.jsx
import React, { useEffect } from "react";
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map,
  useMap,
} from "@vis.gl/react-google-maps";
import { House } from "lucide-react";

const mapStyling = [
  // ... same styling array ...
];

const GoogleMapBox = ({
  setActiveMarker,
  activeMarker,
  markers = [],
  hoverId,
  setHoverId,
}) => {
  const MapBoundsHandler = ({ markers }) => {
    const map = useMap();

    useEffect(() => {
      if (map && markers.length > 0) {
        const bounds = new window.google.maps.LatLngBounds();
        markers.forEach(({ latitude, longitude }) => {
          bounds.extend(new window.google.maps.LatLng(latitude, longitude));
        });
        map.fitBounds(bounds);
      }
    }, [map, markers]);

    return null;
  };

  return (
    <APIProvider apiKey={"AIzaSyDSEingQRSq2mdMmAuMAil-Qr-uQRlWAIM"}>
      <Map
        id="gmap"
        mapId="8c732c82e4ec29d9"
        gestureHandling="greedy"
        disableDefaultUI={true}
        zoomControl={true}
        fullscreenControl={false}
        styles={mapStyling}
      >
        <MapBoundsHandler markers={markers} />

        {markers.map((item) => (
          <React.Fragment key={item.id}>
            <AdvancedMarker
              position={{ lat: item.latitude, lng: item.longitude }}
              onClick={() => setActiveMarker(item.id)}
            >
              <div className="bg-white text-black shadow-md px-3 py-1 rounded-md text-sm font-semibold text-center flex flex-col items-center border-[1px] border-gray-300">
                <House size={15} /> ${item.rent_price || "--"}
              </div>
            </AdvancedMarker>

            {activeMarker === item.id && (
              <InfoWindow
                position={{ lat: item.latitude, lng: item.longitude }}
                onCloseClick={() => setActiveMarker(null)}
              >
                <div className="w-[270px] p-1 flex flex-row items-center rounded-lg">
                  <img
                    src={
                      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fGhvdXNlfGVufDB8fDB8fHww"
                    }
                    alt={item.title}
                    className="w-[100px] h-[100px] object-cover rounded"
                  />
                  <div className="flex flex-col ml-2 min-w-[150px]">
                    <div className="font-semibold text-sm mt-1">{item.title}</div>
                    <div className="text-gray-500 text-xs">
                      {item.address.street + "," + item.address.city}
                    </div>
                    <div className="font-bold text-sm mt-1">
                      ${item.rent_price || "--"}/Month
                    </div>
                    <button className="text-blue-500 text-sm mt-1">
                      View Details →
                    </button>
                  </div>
                </div>
              </InfoWindow>
            )}
          </React.Fragment>
        ))}
      </Map>
    </APIProvider>
  );
};

export default GoogleMapBox;
