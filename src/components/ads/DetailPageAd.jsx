export default function DetailPageAd() {
  return (
    <div className="">
      {/* Desktop Advertisement */}
      <div className="hidden lg:block w-full">
        <div className="rounded-lg  mb-4">
          <div className="relative rounded h-[200px] border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center text-gray-500 text-sm">
            Place your ads here
          </div>
        </div>

        <div className="rounded-lg  mb-4">
          <div className="relative rounded h-[200px] border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center text-gray-500 text-sm">
            Place your ads here
          </div>
        </div>
      </div>

      {/* Mobile Advertisement - will be hidden in desktop layout */}
      <div className="lg:hidden w-full my-4">
        <div className="relative h-[150px] rounded-lg p-2">
          <div className="relative rounded h-full border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center text-gray-500 text-sm">
            Place your ads here
          </div>
        </div>
      </div>
    </div>
  );
}
