"use client"

import { useForm, Controller } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Minus, X } from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { FaCirclePlus } from "react-icons/fa6";
import { useUserStore } from "@/store/useUserStore"
import SelectedAttributes from "../common/SelectedAttributes"
import { useRentalStore } from "@/store/useRentalStore"

const formSchema = z.object({
  bedrooms: z
    .number({ invalid_type_error: "Bedrooms is required" })
    .min(1, "At least 1 bedroom is required"),
  bathrooms: z
    .number({ invalid_type_error: "Bathrooms is required" })
    .min(1, "At least 1 bathroom is required"),
  // amenities: z
  //   .array(z.string())
  //   .min(1, "Please select at least one amenity"),
  // billsIncluded: z
  //   .array(z.string())
  //   .min(1, "Please select at least one bill included"),
});


const PropertyDetails2 = ({onNext, onBack, uploadImageandVideo}) => {

  const {
    postingType, 
    postingstep, 
    setPostingType, 
    setpostingStep, 
    businessDetailPopupstate, 
    setBusinessDetailPopupState,
    propertyAmmenitiespopupState,
    billIncludedpopupState,
    setpropertyammenitiesPopupState,
    setBillIncludedPopupState,
    
  } = useUserStore();

  const {
    selectedAmenities,
    selectedBillsIncluded,
    propertyDetails,
    propertyImage,
    propertyVideo,
    setSelectedAmenities,
    setSelectedBillsIncluded,
    setPropertyImage,
    setPropertyVideo,
    setPropertyDetails,
  } = useRentalStore()


  const {
    control,
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      bedrooms: propertyDetails?.bedrooms || 0,
      bathrooms: propertyDetails?.bathrooms || 0,
      // amenities: [],
      // billsIncluded: [],
      images: null,
      videos: null,
    },
  })
    
      return (
        <>
          <h2 className="text-2xl font-bold text-center py-5">Property Details</h2>
    
          {/* Bedrooms & Bathrooms */}
          <div className="grid grid-cols-1 ml-[20px] lg:ml-0 lg:grid-cols-2 gap-4">
            {["bedrooms", "bathrooms"].map((field) => (
              <>
              <div key={field} className="flex flex-col justify-between">
                <Label className="capitalize text-left py-3 w-full -ml-5">{field.replace("rooms", " rooms")}</Label>
                <div className="flex ">
                  <Button
                    type="button"
                    variant="outline"
                    className={"w-[40px] rounded-none rounded-l-sm h-12"}
                    onClick={() => {
                      const val = watch(field)
                      if (val > 0) {
                        setValue(field, val - 1)
                        setPropertyDetails({ ...propertyDetails, [field]: val - 1 });
                      }
                    }}
                  >
                    <Minus size={16} />
                  </Button>
                  <Input
                    type="number"
                    {...register(field)}
                    readOnly
                    className="w-[250] text-center rounded-none h-12"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className={"w-[40px] rounded-none rounded-r-sm h-12"}
                    onClick={() => {
                      setValue(field, watch(field) + 1)
                      setPropertyDetails({ ...propertyDetails, [field]: watch(field) + 1 });
                    } }
                  >
                    <Plus size={16} />
                  </Button>
                  
                </div>
                {errors[field] && (
                  <p className="text-red-500 text-sm mt-1">{errors[field]?.message}</p>
                )}
              </div>
              
              </>
            ))}
            
          </div>
    
          {/* Amenities */}
          <div>
            <Label>Amenities</Label>
            <div onClick={()=>{
              setpropertyammenitiesPopupState(true)
            }} type="button" variant="outline" className="w-full items-center justify-center mt-1 border-dotted border-[1px] flex flex-col py-4 h-[100px] cursor-pointer hover:bg-gray-200 opacity-90 duration-600 transition-all">
              <FaCirclePlus color={"#EE436B"} className="text-5xl" size="xl"/>
              <a className="py-1 text-[#1C252E] font-medium">Click to add</a>
            </div>
            {/* Modal/Dropdown logic for amenities can go here */}
            <div className="w-full">
              <SelectedAttributes list={selectedAmenities} onRemove={(amenities)=>{
                var newlist = selectedAmenities.filter((val)=> val!=amenities)
                setSelectedAmenities(newlist)
              }}/>
            </div>
            {errors.amenities && (
              <p className="text-red-500 text-sm mt-2">{errors.amenities.message}</p>
            )}
          </div>
          
    
          {/* Bills Included */}
          <div>
            <Label>Bills Included</Label>
            <div onClick={()=>{
              setBillIncludedPopupState(true)
            }} type="button" variant="outline" className="w-full items-center justify-center mt-1 border-dotted border-[1px] flex flex-col py-4 h-[100px] cursor-pointer hover:bg-gray-200 opacity-90 duration-600 transition-all">
              <FaCirclePlus color={"#EE436B"} className="text-5xl"/>
              <a className="py-1 text-[#1C252E] font-medium">Click to add</a>
            </div>
            {/* Modal/Dropdown logic for bills included */}
            <div className="w-full">
              <SelectedAttributes list={selectedBillsIncluded} onRemove={(amenities)=>{
                var newlist = selectedBillsIncluded.filter((val)=> val!=amenities)
                setSelectedBillsIncluded(newlist)
              }}/>
            </div>
            {errors.billsIncluded && (
              <p className="text-red-500 text-sm mt-2">{errors.billsIncluded.message}</p>
            )}
          </div>
    
          {/* Image Upload */}
          <div>
            <Label>Upload property Images</Label>
            <input id="propertyImageinput" 
              type="file" 
              multiple 
              accept="image/*" 
              {...register("images", {
                onChange : (e) => {
                  const files = Array.from(e.target.files);
                  const previews = files.map(file => ({
                    file,
                    url: URL.createObjectURL(file),
                  }));
                  setPropertyImage(previews)
                }
              })}  
              className="hidden"/>
            <div onClick={()=>{
              const input = document.getElementById("propertyImageinput")
              if(input){
                input.click()
              }
            }} className="w-full bg-[#919EAB14] h-[250px] md:h-[280px] flex flex-col items-center justify-center mt-3">
                <img
                 src={"/svg/attachfile.svg"}
                 className="w-[200px object-contain"
                />
                <a className="text-[#1C252E] font-semibold">Drop or select file</a>
                <a className="text-sm text-[#637381]">Drop files here or click to browse through your machine.</a>
            </div>
            <div className="w-full flex flex-row gap-x-2 gap-y-2 flex-wrap mt-3">
              {
               propertyImage.map((item, idx)=>{
                return(
                  <div key={idx} className="relative group h-[50px] w-[50px] lg:h-[70px] lg:w-[70px] border rounded overflow-hidden">
                    <img src={item.url} alt={`img-${idx}`} className="w-full h-full object-cover" />
                    
                    {/* Hover Delete Button */}
                    <button
                      onClick={() => {
                        var newimgList = propertyImage.filter((image)=> image.url != item.url)
                        setPropertyImage(newimgList);
                      }}
                      className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 text-white flex items-center justify-center transition-opacity"
                    >
                      <X className="text-[#EE436B]" size={20}/>
                    </button>
                  </div>
                  // <div className=" bg-">
                  //   <img
                  //     key={index}
                  //     src={item.url}
                  //     className="w-full h-full object-cover hover:opacity-60"
                  //   />
                  // </div>
                )
               }) 
              }
            </div>
            {errors.images && <p className="text-red-500 text-sm">{errors.images.message}</p>}
          </div>

    
          {/* Video Upload */}
          <div>
            <Label>Upload property Videos</Label>
            <input id="propertyVideoinput" type="file" accept="video/*" {...register("videos", {
                onChange : (e) => {
                  const files = Array.from(e.target.files);
                  const previews = files.map(file => ({
                    file,
                    url: URL.createObjectURL(file),
                  }));
                  setPropertyVideo(previews)
                }
              })}className="hidden" />
            <div onClick={()=>{
              const input = document.getElementById("propertyVideoinput")
              if(input){
                input.click()
              }
            }} className="w-full bg-[#919EAB14] h-[250px] md:h-[280px] flex flex-col items-center justify-center mt-3">
                <img
                 src={"/svg/attachfile.svg"}
                 className="w-[200px object-contain"
                />
                <a className="text-[#1C252E] font-semibold">Drop or select file</a>
                <a className="text-sm text-[#637381]">Drop files here or click to browse through your machine.</a>
            </div>
            <div className="w-full flex flex-wrap gap-2 mt-3">
            {propertyVideo.map((video, idx) => (
              <div key={idx} className="relative group h-[50px] w-[50px] lg:h-[70px] lg:w-[70px] border rounded overflow-hidden">
                <video
                  src={video.url}
                  controls
                  className="w-full h-full object-cover"
                />
                
                {/* Hover Delete Button */}
                <div
                  onClick={() => {
                    var newvidList = propertyVideo.filter((item)=> item.url != video.url)
                     setPropertyVideo(newvidList);
                  }}
                  className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 text-white flex items-center justify-center transition-opacity"
                >
                  <X className="text-[#EE436B]" size={20}/>
                </div>
              </div>
              // <video
              //   key={idx}
              //   src={video.url}
              //   // controls = {true}
              //   className=" rounded border object-cover"
              // />
            ))}
            </div>
            {errors.videos && <p className="text-red-500 text-sm">{errors.videos.message}</p>}
          </div>
    
          {/* Navigation Buttons */}
          {/* <div className="flex flex-row items-center justify-center">
            <div onClick={handleSubmit(onSubmit)} className="mt-6 w-[200px] lg:w-[240px] px-12 py-3 text-white bg-[#EE436B] hover:bg-[#cd5974] rounded-md cursor-pointer flex items-center justify-center">
                Next
            </div>
        </div> */}
        </>
      )
}

export default PropertyDetails2