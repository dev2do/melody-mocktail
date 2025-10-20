import React from "react";
import Header from "../landing/header";
import Footer from "@/components/common/Footer";

export default function AboutUs() {
  return (
    <>
    <Header/>

      <div className=" w-[100%] max-w-[1920px]   flex  py-8 flex-col ">
        <div className=" w-[100%] relative h-[60vh] max-h-[250px] xl:max-h-[400px] bg-[#232E38E5]">
          <div className=" absolute  top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[100%] bg-[#232E38E5] items-center justify-center h-full flex  flex-col  ">
            <p className="   text-2xl xl:text-5xl text-[#FFFFFF]">About Us</p>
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
                Welcome to Melody Mocktail — Connecting the Global NRI Community
              </h2>

              <div className="flex flex-col gap-4 xl:gap-6">
                <p className=" text-base xl:text-xl text-[#525252] leading-[30px] xl:leading-[40px] font-normal ">
                  Welcome to <strong>Melody Mocktail</strong> — a one-of-a-kind platform built by the community, for the community, connecting and empowering the global NRI (Non-Resident Indian) community.
                </p>

                <p className=" text-base xl:text-xl text-[#525252] leading-[30px] xl:leading-[40px] font-normal ">
                  What began in 2020 as a simple idea to bring people together has grown into a trusted ecosystem that connects lakhs of NRIs worldwide through meaningful content, opportunities, and experiences. Today, with <strong>350K+ followers on Instagram</strong> and <strong>800K+ subscribers on YouTube</strong>, we're proud to be one of the most loved community-driven platforms for Indians abroad.
                </p>

                <h3 className=" text-lg xl:text-2xl font-semibold text-[#525252] mt-2">
                  Our Mission
                </h3>

                <p className=" text-base xl:text-xl text-[#525252] leading-[30px] xl:leading-[40px] font-normal ">
                  Our mission is simple: to make NRI life easier, more connected, and more informed.
                </p>

                <h3 className=" text-lg xl:text-2xl font-semibold text-[#525252] mt-2">
                  What We Offer
                </h3>

                <p className=" text-base xl:text-xl text-[#525252] leading-[30px] xl:leading-[40px] font-normal ">
                  We focus on the real needs of NRIs through four key pillars:
                </p>

                <ul className="flex flex-col gap-3 xl:gap-4 ml-4 xl:ml-6">
                  <li className=" text-base xl:text-xl text-[#525252] leading-[30px] xl:leading-[40px] font-normal ">
                    <strong>Rentals</strong> – Helping NRIs find reliable homes and roommates they can trust.
                  </li>
                  <li className=" text-base xl:text-xl text-[#525252] leading-[30px] xl:leading-[40px] font-normal ">
                    <strong>Travel Companion</strong> – Making travel safer and more social by connecting people on the move.
                  </li>
                  <li className=" text-base xl:text-xl text-[#525252] leading-[30px] xl:leading-[40px] font-normal ">
                    <strong>Legal Assistance</strong> – Providing legal Q&A and connecting you with trusted lawyers for your needs.
                  </li>
                  <li className=" text-base xl:text-xl text-[#525252] leading-[30px] xl:leading-[40px] font-normal ">
                    <strong>Events & Community</strong> – Creating spaces to celebrate culture, connect with like-minded people, and build lasting networks.
                  </li>
                </ul>

                <p className=" text-base xl:text-xl text-[#525252] leading-[30px] xl:leading-[40px] font-normal mt-2">
                  At Melody Mocktail, we're not just a platform — we're a community. We help NRIs bridge the gap between home and abroad, making every step of the journey a little simpler, safer, and more connected.
                </p>

                <p className=" text-base xl:text-xl text-[#525252] leading-[30px] xl:leading-[40px] font-semibold mt-2">
                  Melody Mocktail — Connecting NRIs. Simplifying lives. Building community.
                </p>
              </div>

            </div>
          </div>
          <div className=" w-[35%] hidden xl:block  ">
            <div className="h-[40vh] bg-gray-800 w-[90%] mx-auto">
              <img
                className=" h-[100%] w-[100%] object-cover "
                src="svg/ads.png"
                alt=""
              />
            </div>
          </div>
        </div>
     
      </div>
           <Footer />

    </>
  );
}
