import Image from 'next/image';

export default function Ads3layout() {
  return (
    <>
      {/* Desktop / XL screens */}
      <div className="w-full h-[25vh] max-h-[270px] xl:flex hidden justify-center items-center bg-[#FFE8AB]">
        <div className="w-[90%] h-[80%] flex gap-10">
          <div className="flex-1 h-full relative bg-white">
            <Image
              src="/svg/ads.png"
              alt="Advertisement 1"
              layout="fill"
              objectFit="cover"
              priority={true}
            />
          </div>
          <div className="flex-1 relative bg-white">
            <Image
              src="/svg/ads.png"
              alt="Advertisement 2"
              layout="fill"
              objectFit="cover"
              priority={true}
            />
          </div>
          <div className="flex-1 relative bg-white">
            <Image
              src="/svg/ads.png"
              alt="Advertisement 3"
              layout="fill"
              objectFit="cover"
              priority={true}
            />
          </div>
        </div>
      </div>

      {/* Mobile / Small screens */}
      <div className="flex lg:hidden relative h-[220px] my-4 w-full">
        <Image
          src="/svg/ads.png"
          alt="Advertisement mobile"
          layout="fill"
          objectFit="cover"
          priority={true}
        />
      </div>
    </>
  );
}
