import React from "react";
import Link from "next/link";
import Image from "next/image";

const Logo = () => {
  return (
    <Link href="/">
      {/* Desktop only */}
      {/* <div className="hidden md:block relative md:h-[40px] md:w-[100px]">
        <Image
          src="/logos/logo-lg.svg"
          fill
          className="object-fill mt-[-0.1rem]"
          alt="logo"
        />
      </div> */}
      {/* Mobile only */}
      <div className=" relative h-[40px] w-[40px] lg:h-[50px] lg:w-[50px]">
        <Image
          src="https://melodymocktail.blob.core.windows.net/website%2FmmAwsImagesBucket/9b7b449214b6ca4a2c6b0704618f6cf02d6ad670-1747302860018.jpg"
          fill
          className="object-fill"
          alt="logo"
        />
      </div>
    </Link>
  );
};

export default Logo;
