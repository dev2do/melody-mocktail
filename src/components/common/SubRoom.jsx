import { useState } from "react";
import { FaBed, FaHeart } from "react-icons/fa";
import { FaAngleLeft, FaAngleRight } from "react-icons/fa6";

const MulitipleRooms = ({ room }) => {
  const images = [
    "../images/image1.png",
    "../images/image2.png",
    "../images/image3.png",
    "../images/image4.png",
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (

    <>

    <div className="flex flex-col xl:flex-row  my-3 max-h-[601px] xl:max-h-[280px]  bg-white rounded-xl max-w-[95%] xl:max-w-[1034px]  overflow-hidden shadow-md   relative  ">
      {/* Image section */}
      <div className="relative w-full xl:w-[33%] rounded-t-[10px] xl:rounded-[0px] overflow-hidden">
        <img
          src={images[currentIndex]}
          alt="Rental"
          className="w-full h-[269px] md:h-[25vh] lg:h-[20vh] xl:h-[280px] object-cover transition-all duration-500"
        />

        {/* Slider dots */}
        <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex gap-1">
          {images.map((_, idx) => (
            <span
              key={idx}
              className={`w-2 h-2 rounded-full ${
                idx === currentIndex ? "bg-white" : "bg-gray-300"
              }`}
            />
          ))}
        </div>

        {/* Slider arrows */}
        <button
          onClick={goToPrevious}
          className="absolute left-4 h-10 w-10 cursor-pointer hover:scale-105 transition-transform duration-300 top-1/2 -translate-y-1/2 bg-black/30 text-white flex items-center justify-center rounded-full"
        >
          <FaAngleLeft />
        </button>
        <button
          onClick={goToNext}
          className="absolute right-4 h-10 w-10 cursor-pointer hover:scale-105 transition-transform duration-300 top-1/2 -translate-y-1/2 bg-black/30 text-white flex items-center justify-center rounded-full"
        >
          <FaAngleRight />
        </button>
      </div>

      {/* Content */}
      <div className="w-[100%] xl:w-[689px] flex flex-col justify-normal  relative">
        {room.promoted && (
          <div className="absolute top-0 right-0 hidden xl:block bg-gradient-to-r from-yellow-400 to-orange-400 text-black text-xs  px-4 py-2 rounded-bl-xl">
            Promoted
          </div>
        )}

        <h2 className="text-[1.12rem] font-semibold flex justify-between mt-5 my-4 mx-4 lg:mx-6  text-gray-800 ">
          {room.room_number}<span className=" block text-[3vh] text-[#F2222B] xl:hidden"><FaHeart/></span>
        </h2>

        <div className="my-2">
          <span className="inline-flex  items-center  border px-3 py-1  mx-4 lg:ml-6  my-2 mb-4 rounded-full text-[0.75rem]   border-gray-400">
            <FaBed className="text-[0.75rem] text-[#EE436B] mr-2" />
            {room.total_beds} 
          </span>
            <span className="inline-flex  items-center  border px-3 py-1  mx-4 lg:ml-3  my-2 mb-5 rounded-full text-[0.75rem]   border-gray-400">
            <FaBed className="text-[0.75rem] text-[#EE436B] mr-2" />
            {room.bath_type} 
          </span>
            <span className="inline-flex  items-center  border px-3 py-1  mx-4 lg:ml-3  my-2 mb-5 rounded-full text-[0.75rem]   border-gray-400">
            <FaBed className="text-[0.75rem] text-[#EE436B] mr-2" />
            {room.preferred_gender} 
          </span>
          
        </div>

        <div className="text-[1rem] my-2 w-[93%]   text-gray-700 flex  mx-4  gap-y-5 lg:gap-y-0 lg:border-b pb-2">
          <span className="pr-2" >
            <strong>Room Size :</strong> {room.room_size}
          </span>
          <span className="border-l px-2">
            <strong>Preferred Tenant :</strong> {room.preferred_tenant}
          </span>
          <span className="border-l  xl:px-2">
            <strong>Furnished :</strong> {room.furnished}
          </span>
        </div>

        <div className="text-[1rem] w-[93%]  mx-4 mb-6 xl:mb-0 my-2 xl:my-0 text-gray-700 flex  gap-x-3 gap-y-1 items-center justify-between">
          <span>
            <strong>Lease Duration</strong>
            <br />
            {room.lease_duration}
          </span>
          <span className="border-l pl-3">
            <strong>Available From</strong>
            <br />
            {room.available_from_date}
          </span>
          <span className="border-l pl-3">
            <strong>{room.rent_price}</strong>
            <br />
            {room.payment_frequency}
          </span>

        

          <button className=" ml-2 px-2 py-2 w-[26%] hidden xl:block bg-[#EE436B] text-white font-semibold text-[1rem] rounded-full hover:bg-[#e5386b] cursor-pointer hover:scale-104 transition-transform duration-300">
            Check Availability
          </button>
        </div>
       
      </div>
        <button className=" w-[100%] py-3 md:py-2 text-[1rem] flex rounded-b-[20px] bg-[#f94680] xl:hidden justify-center items-center text-white font-semibold text-sm  hover:bg-[#e5386b] transition">
            Check Availability
          </button>
    </div>
    </>
  );
};

export default MulitipleRooms;
