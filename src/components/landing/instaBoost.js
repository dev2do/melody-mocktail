import { Instagram } from 'lucide-react';
import Link from 'next/link';

const InstagramBoost = () => {
  return (
    <div className="w-full max-w-7xl mx-auto p-4">
      <div className="rounded-2xl p-1">
        <div className="rounded-xl flex flex-col md:flex-row h-auto overflow-hidden">
          {/* Left Side - Instagram Info */}
          <div className="md:w-2/5 w-full p-6 flex flex-col justify-center items-center bg-gradient-to-br from-purple-50 to-pink-50">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <Instagram className="w-12 h-12 text-pink-500" />
              </div>
              <div>
             
                  <p>
                                 <span className="font-bold text-lg bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent cursor-pointer">Melody Mocktail</span>
                </p>
                <p className="text-sm text-gray-600 mt-1 font-bold">
                 Get Seen by 356k+ People on Instagram!
                </p>
              </div>
              <div className="text-sm text-gray-700 space-y-1 mt-4">
              
              
              </div>
            </div>
          </div>

          {/* Right Side - Description */}
        <div className="md:w-3/5 w-full p-6 flex flex-col justify-center bg-gradient-to-br from-orange-50 to-yellow-50">
  <div className="space-y-3 text-center md:text-left">
    <h2 className="text-2xl font-bold text-gray-800">
      Boost Your Post
    </h2>
    <div className="text-gray-600 leading-relaxed space-y-3">
      <p><strong>Want your Post to stand out?</strong></p>
      <ul className="list-disc text-start ml-6 lg:ml-0 list-inside space-y-1">
        <li>Get More Views, More Inquiries, Faster</li>
        <li>24-Hour Instagram Story Shoutout</li>
        <li>7-Day Featured Post + Story</li>
      </ul>
    </div>
    <div className="flex justify-center md:justify-start">
      <Link href="/user/listings">
        <button className="text-sm cursor-pointer bg-[#ffffff] px-3 py-2 font-semibold rounded-md transition-all duration-300 border">
          Get Started
        </button>
      </Link>
    </div>
  </div>
</div>

        </div>
      </div>
    </div>
  );
};

export default InstagramBoost;
