import React from "react";

export default function UserAddPost() {
  return (
    <>
      <div className="relative w-[100%] h-[509px] xl:w-[65%] xl:h-[100%] rounded-[20px] overflow-hidden">
        {/* Image */}
        <img
          className="w-[100%] h-[100%] object-cover"
          src="../images/useradd.png"
          alt=""
        />

        {/* Content Container */}
        <div className="absolute top-0 left-0 w-[100%] h-[100%] flex  flex-col xl:flex-row z-10  text-white">
          <div className=" w-[90%] mx-auto xl:mx-0 xl:w-[60%] text-center xl:text-start  px-8 py-8 h-[100%] ">
            <div className="w-[100%] h-[100%] flex flex-col justify-between gap-6 xl:gap-4">
              <h2 className=" w-[100%] xl:w-[70%] text-2xl">
                Welcome back 👋 Hudson Alvarez
              </h2>

              <p className=" text-sm  text-[#ffffffbc] ">
                If you are going to use a passage of Lorem Ipsum, you need to be
                sure there isn't anything
              </p>

              <button className=" px-3 py-2 bg-[#EE436B] cursor-pointer w-[40%] rounded-[10px] mx-auto xl:mx-0 text-base mt-4 ">
                Add a Post 
              </button>
            </div>
          </div>
          <div className=" w-[70%] mx-auto xl:w-[40%] h-[100%] pb-10 xl:py-8 ">

            <img src="../svg/addapost.svg" alt="" className="w-[100%] h-[100%] " />

            {/* Optional right-side content */}
          </div>
        </div>

        {/* Gradient Overlay */}
        <div className="absolute top-0 left-0 w-[100%] h-[100%] bg-[linear-gradient(to_top,_#141A21,_#141A21E0)] z-0 rounded-[10px]" />
      </div>
    </>
  );
}
