export default function ContactUsBanner() {
  return (
    <>
      <section className="w-full bg-white ">
        {/* Image & Content Section */}
        <div className=" w-[100%] relative  h-[60vh] max-h-[250px] xl:max-h-[400px] bg-[#232E38E5]">
          <div className=" absolute  top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[100%] bg-[#232E38E5] h-full flex  items-center justify-center flex-col  ">
            <p className="   text-2xl xl:text-5xl text-[#FFFFFF]">
              Contact & Feedback
            </p>
          </div>
          <img
            className="h-[100%] w-[100%] object-cover "
            src="images/contact.png"
            alt=""
          />
        </div>

        {/* Button Section */}
      </section>
    </>
  );
}
