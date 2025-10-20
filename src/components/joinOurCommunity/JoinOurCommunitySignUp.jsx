import Image from "next/image";

const src = null;
export default function JoinOurCommunity() {
  return (
    <section className="w-full h-[35vh] xl:h-[40vh] flex justify-center sign-up   gap-2  ">
      {/* Left Section (Text) */}
 
      <div className="flex flex-col w-[100%] relative  my-3 rounded-[10px] bg-[#DBFAE066] xl:bg-[#ee436b22] ">
        {/* <Image
          className="  h-[100%] w-[100%] object-fill mix-blend-multiply "
           src={src}
          alt="image"
        /> */}
        <div className=" absolute w-full h-[100%] flex items-center justify-center  xl:py-0 flex-col">
          <div className="  w-full flex justify-center items-center">
            <div className="pl-0 xl:pl-6   flex w-[100%] xl:w-[80%] sign-text-p flex-col justify-center items-center text-center xl:text-start ">
              <h1 className=" text-[1.25rem] md:text-[1.62rem] font-semibold xl:font-bold sign-text-one  text-gray-900">
                Join The Conversation Follow Us Today
              </h1>
            </div>
          </div>
          <div className=" w-full mt-2 xl:mt-6 flex justify-center   items-center ">
            <div className="flex h-[100%]  w-[90%] xl:w-[70%] justify-center items-center gap-2">
              <div className="text-center w-full">
                <h2 className=" text-[0.87rem] md:text-[1.12rem] mb-5 xl:w-[821px] mx-auto xl:mb-6 text-gray-900 line-clamp-2">
                  Sign Up For The Dealsmocktail Money Newsletter For The Latest
                  News, Tips And Bonus Offers.
                </h2>

                <div className="flex flex-col xl:w-[873px] mx-auto xl:flex-row items-center justify-center  gap-5">
                  <input
                    type="email"
                    placeholder="Enter your Email here"
                    className="border border-[#EE436B] bg-[#ffffff] enter-mail-i text-[1.5vh] text-[#2b2b2b] rounded-[3px] px-2 py-3 xl:py-3  w-[100%] xl:w-[80%]  focus:outline-none"
                  />
                  <button className="bg-[#EE436B] text-white px-15 xl:px-5 py-3 mt-5 xl:mt-0 xl:py-2 xl:w-[117px] h-[100%] sign-btn text-[1.12rem] rounded-[3px] cursor-pointer ">
                    Sign Up
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Section (Image) */}
      {/* <SignUpRight/> */}
    </section>
  );
}



