import React from "react";
import HelpfullLinksSection from "../rental/HelpfullLinksSection";

export default function AboutUs() {
  return (
    <>
      <div className=" w-[100%] max-w-[1920px] flex  flex-col ">
        <div className=" w-[100%] relative mt-[15vh] h-[60vh] max-h-[250px] xl:max-h-[400px] bg-[#232E38E5]">
          <div className=" absolute  top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[100%] bg-[#232E38E5] items-center justify-center h-full flex  flex-col  ">
            <p className="   text-2xl xl:text-5xl text-[#FFFFFF]">Privacy Policy</p>
          </div>
          <img
            className="h-[100%] w-[100%] object-cover "
            src="images/aboutus.png"
            alt=""
          />
        </div>
        <div className=" w-[100%] flex gap-4 mt-15 ">
          <div className=" w-[100%] xl:w-[65%] flex flex-col   ">
            <div className=" w-[90%] mx-auto  flex flex-col gap-4 xl:gap-8">
              <h2 className=" text-xl xl:text-3xl font-semibold text-[#525252] ">
                Borders are the worst thing to happen to humanity after natural
                calamities
              </h2>
              <p className=" text-base xl:text-xl text-[#525252] leading-[30px] xl:leading-[40px] font-normal ">
                Imagine a world without borders. The world looks a lot more
                unified on old maps. Maps of today look more like mosaics, like
                the fragile Earth fell off a shelf and had to have its broken
                bits pieced back together.
              </p>
              <div className=" w-[100%] block xl:hidden  ">
                <div className="h-[50vh] max-h-[395px] bg-gray-800 w-[100%] mx-auto">
                  <img
                    className=" h-[100%] w-[100%] object-cover "
                    src="svg/ads.png"
                    alt=""
                  />
                </div>
              </div>
              <p className="  text-base xl:text-xl text-[#525252] leading-[30px] xl:leading-[40px] font-normal ">
                Imagine a world without borders. The world looks a lot more
                unified on old maps. Maps of today look more like mosaics, like
                the fragile Earth fell off a shelf and had to have its broken
                bits pieced back together.
              </p>
              <p className="  text-base xl:text-xl text-[#525252] leading-[30px] xl:leading-[40px] font-normal ">
                Imagine a world without borders. The world looks a lot more
                unified on old maps. Maps of today look more like mosaics, like
                the fragile Earth fell off a shelf and had to have its broken
                bits pieced back together. Imagine a world without borders. The
                world looks a lot more unified on old maps. Maps of today look
                more like mosaics, like the fragile Earth fell off a shelf and
                had to have its broken bits pieced back together.
              </p>
            </div>
          </div>
          <div className=" w-[35%] hidden xl:block  ">
            <div className="h-[50vh] bg-gray-800 w-[90%] mx-auto">
              <img
                className=" h-[100%] w-[100%] object-cover "
                src="svg/ads.png"
                alt=""
              />
            </div>
          </div>
        </div>
        <div className=" w-[100%] flex gap-4 my-8 ">
          <div className=" w-[100%] xl:w-[65%] flex flex-col  just ">
            <div className=" w-[90%] mx-auto  flex flex-col gap-8">
              <h2 className=" text-3xl font-semibold text-[#525252] ">
                Our Approach
              </h2>
              <div className=" w-[100%] xl:hidden block  ">
                <div className="h-[50vh] max-h-[395px] bg-gray-800 w-[100%] mx-auto">
                  <img
                    className=" h-[100%] w-[100%] object-cover "
                    src="svg/ads.png"
                    alt=""
                  />
                </div>
              </div>

              <p className=" text-xl text-[#525252] leading-[40px] font-normal ">
                Imagine a world without borders. The world looks a lot more
                unified on old maps. Maps of today look more like mosaics, like
                the fragile Earth fell off a shelf and had to have its broken
                bits pieced back together. Imagine a world without borders. The
                world looks a lot more unified on old maps. Maps of today look
                more like mosaics, like the fragile Earth fell off a shelf and
                had to have its broken bits pieced back together.
              </p>
            </div>
          </div>
          <div className=" w-[35%]  hidden xl:block ">
            <div className="h-[50vh] bg-gray-800 w-[90%] mx-auto">
              <img
                className=" h-[100%] w-[100%] object-cover "
                src="svg/ads.png"
                alt=""
              />
            </div>
          </div>
        </div>
      </div>

        <HelpfullLinksSection />
    </>
  );
}
