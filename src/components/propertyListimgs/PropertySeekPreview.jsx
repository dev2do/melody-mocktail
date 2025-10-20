import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { ChevronLeft, PencilLine } from "lucide-react";
import { SlLocationPin } from "react-icons/sl";

export default function PropertySeekPreview({ property, onConfirm }) {
  // Format the move-in date
  const formattedMoveInDate = property.preferred_move_in_date 
    ? format(new Date(property.preferred_move_in_date), "dd MMMM yyyy") 
    : "Flexible";

  return (
    <div className="p-6 flex flex-col gap-8 items-center text-center ">
      <div onClick={() => {}} href="/user/listings" className="top-8 w-[96%] flex flex-row items-center text-[#000] cursor-pointer">
        <ChevronLeft />
        <a className="ml-1">Back</a>
      </div>
      
      <Card className="w-full max-w-3xl mx-auto my-8 text-left relative">
        <CardHeader>
          <CardTitle className="text-4xl font-semibold mb-4 w-full flex items-center justify-center text-[#1C252E]">
            Review Property Details
          </CardTitle>
          
          <div className="flex items-center justify-between w-full">
            <h2 className="text-xl font-semibold">Looking For A House Close To {property.preferred_location}</h2>
            <div className="flex items-center px-3 py-1 font-bold text-[#fff] bg-[#EE436B] cursor-pointer rounded-md">
              <PencilLine size={20}/>
              <a className="ml-1">Edit</a>
            </div>
          </div>
          <div className="flex items-center">
            <SlLocationPin className="text-[#EE436B] text-[20px]"/>
          <p className="text-gray-600 ml-1">{property.preferred_location}</p>
          </div>
          
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Overview Section */}
          <section>
            <h3 className="font-semibold text-lg mb-2">Overview</h3>
            <p className="text-gray-700">
              Seeking a {property.seeking_type?.replace('_', ' ')} in {property.preferred_location} for {property.preferred_gender?.toLowerCase()}.
              Budget is up to ${property.rent_budget} {property.payment_frequency}.
              Prefer move-in date around {formattedMoveInDate}.
            </p>
          </section>

          {/* Details Table */}
          <section>
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium">Rental Type</th>
                  <th className="text-left py-2 font-medium">Move In Date</th>
                  <th className="text-left py-2 font-medium">Lease Type</th>
                  <th className="text-left py-2 font-medium">Preferred Tenant</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-2">{property.seeking_type?.replace('_', ' ') || 'Not specified'}</td>
                  <td className="py-2">{formattedMoveInDate}</td>
                  <td className="py-2">{property.lease_duration}</td>
                  <td className="py-2 capitalize">{property.user_type || 'Any'}</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section>
          <div className="flex items-center">
            <div className="flex flex-col">
              <h4 className="font-medium text-gray-500">Payment Frequency</h4>
              <p className="capitalize">{property.payment_frequency}</p>
            </div>

            {/* Budget Section */}
            <div className="flex flex-col ml-10">
              <h4 className="font-medium text-gray-500">Budget</h4>
              <p className="text-lg font-medium">
                $ {property.rent_budget}
              </p>
            </div>
          </div>
          </section>
          {/* Payment Frequency */}
          

          {/* Amenities Section */}
          <section>
            <h3 className="font-semibold text-lg mb-2">Amenities</h3>
            <div className="flex flex-wrap items-center gap-y-2 gap-x-3">
              {property.required_amenities?.map((amenity, index) => (
                <div key={index} className="flex items-center px-3 py-1 border-[1px] border-[#eee] rounded-full">
                  
                  <span className="text-gray-700 capitalize ml-2"> {amenity}</span>
                </div>
              ))}
            </div>
          </section>
        </CardContent>

        <CardFooter className="flex flex-col border-t pt-6">
          <div className="mb-4 text-sm">
            <p>By selecting confirm, you agree that this property post reflects your requirements, and agree it will be posted and applications will be processed following Melody mocktails Terms, cookie and privacy policies.</p>
          </div>
          <div className="flex flex-row items-center justify-center">
            <div onClick={()=>{}} className="mt-6 w-[50%] lg:w-[240px] px-12 py-3 text-[#EE436B] hover:text-white hover:bg-[#EE436B] border-[1px] border-[#EE436B] cursor-pointer rounded-md mr-6 hidden lg:flex items-center justify-center transition-all duration-300">
                Edit
            </div>
            <div onClick={()=>{onConfirm()}} className="mt-6 w-[200px] lg:w-[240px] px-12 py-3 text-white bg-[#EE436B] hover:bg-[#cd5974] rounded-md cursor-pointer flex items-center justify-center">
            Confirm
            </div>
        </div>
          {/* <Button className="w-full">Confirm</Button> */}
        </CardFooter>
      </Card>
    </div>
  );
}