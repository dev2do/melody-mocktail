import Image from 'next/image';

export default function Ads2layout() {
  return (
    <>
    <div className="w-full max-h-[270px] h-[25vh] xl:flex hidden justify-center items-center my-4 bg-[#FFE8AB]">
     <div className="w-[95%]  h-[85%] my-5 lg:flex hidden gap-5">
      <div className=" w-[60%] h-[100%] relative bg-white">
        <Image
            src="/svg/ads.png"
            alt=""
            layout="fill"
            objectFit="cover"
            priority={true}
          />
      </div>
      <div className="w-[40%] relative h-[100%] bg-white">
       <Image
            src="/svg/ads.png"
            alt=""
            layout="fill"
            objectFit="cover"
            priority={true}
          />
      </div>
      
    </div>
    
    
    
    </div>
    <div className="flex lg:hidden relative h-[220px] my-4 w-full">
          <Image
            src="/svg/ads.png"
            alt=""
            layout="fill"
            objectFit="cover"
            priority={true}
          />
        </div>
    </>
  );
}
