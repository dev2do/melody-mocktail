import Footer from "@/components/common/Footer";
import ContactUsBanner from "@/components/contactusPage/ContactBanner";
import ContactusMain from "@/components/contactusPage/ContactusMain";
import Header from "@/components/landing/header";
// import HelpfullLinksSection from '@/components/rental/HelpfullLinksSection'
import React from "react";

export default function page() {
  return (
    <>
      <Header />
      <div className=" max-w-[1920px] mt-5 mx-auto ">
        <ContactUsBanner />

        <ContactusMain />
        {/* <HelpfullLinksSection/> */}
      </div>
      <Footer />
    </>
  );
}
