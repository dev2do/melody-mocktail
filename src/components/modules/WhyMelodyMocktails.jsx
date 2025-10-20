import Image from "next/image";
const WhyMelodyMocktails = () => {
  return (
    <>
      <div className=" w-[100%]  lg:h-[500px]  flex items-center justify-center bg-[#FFFFFF] lg:bg-[#ECC4C433]">
        <div className=" max-w-[1240px] relative flex-col lg:flex-row w-[85%]  lg:w-[100%] h-[84%] flex justify-between my-10">

          <div className=" flex flex-col w-[100%] lg:w-[659px] gap-5 md:px-6 xl:p-0 justify-center">
            <div className="flex gap- justify-between  ">
              <div>
                <h3 className=" text-[1rem] lg:text-[1.5rem] text-[#000000] ">
                WHY MELODY MOCKTAIL
              </h3>
              <p className=" text-[1.25rem] lg:text-[2.5rem] text-[#000000 font-semibold">
                The best way to hustle-free
              </p>
              </div>
              <div className="lg:hidden items-end gap-3 mb-2 flex ">
                <p className="w-[10px] h-[10px] rounded-full border-1 border-black" ></p>
              <p className="w-[10px] h-[10px]  rounded-full border-1 border-black" ></p>
              <p className="w-[10px] h-[10px]  rounded-full border-1 border-black" ></p>
              </div>
                 <div className=" absolute hidden bottom-0 left-[46%] gap-3 mb-2 lg:flex ">
                <p className="w-[10px] h-[10px]  rounded-full border-1 border-black" ></p>
              <p className="w-[10px] h-[10px]  rounded-full border-1 border-black" ></p>
              <p className="w-[10px] h-[10px]  rounded-full border-1 border-black" ></p>
              </div>
            </div>

            <div className="lg:flex flex-col hidden">
              <p className=" text-[2rem] text-[#EE436B] font-semibold mb-3">
                Browse and Search
              </p>
              <p className="text-[1.8rem] text-[#EE436B] font-light ">
                You can browse listings or search for
              </p>
              <p className="text-[1.8rem] text-[#EE436B] font-light">
                specific services based on your preferences.
              </p>
            </div>
          </div>
         
          <div className=" h-[299px] lg:h-[420px] w-[299px] lg:w-[420px] rounded-full border-1 mx-auto my-4">
             <Image
                        src="/svg/whymelody.svg" // Correct path to your image
                        alt="Your SVG"
                        width={420} // Width in pixels
                        height={420} // Height in pixels
                        // Tailwind for responsive sizing
                      />

          </div>
            <div className="flex flex-col gap-1 w-[90%] lg:hidden mx-auto text-center">
              <p className=" text-[1.2rem] text-[#EE436B] font-bold ">
                Browse and Search
              </p>
              <p className="text-[1rem] text-[#EE436B] font-light ">
                You can browse listings or search for
              </p>
              <p className="text-[1rem] text-[#EE436B] font-light">
                specific services based on your preferences.
              </p>
            </div>
        </div>
      </div>

    </>
  );
};

export default WhyMelodyMocktails;
