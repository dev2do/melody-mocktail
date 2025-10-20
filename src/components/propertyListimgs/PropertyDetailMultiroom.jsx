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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import SelectedAttributes from "../common/SelectedAttributes"
import { useRentalStore } from "@/store/useRentalStore"

const formSchema = z.object({

  amenities: z.array(z.string()).optional(),
  billsIncluded: z.array(z.string()).optional(),
  images: z.any(),
  videos: z.any(),
})


const PropertyDetailMultiroom = ({ onNext, onBack }) => {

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
    propertyImage,
    propertyVideo,
    setSelectedAmenities,
    setSelectedBillsIncluded,
    setPropertyImage,
    setPropertyVideo,
    propertyDetails,
    setPropertyDetails,
  } = useRentalStore()


  const {
    control,
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amenities: [],
      billsIncluded: [],
      images: null,
      videos: null,
    },
  })

  const onSubmit = (data) => {
    console.log("Form Submitted", data)
  }

  const handleRadioChange = (fieldName) => (value) => {
    console.log("valuefieldName", fieldName,value)
    setPropertyDetails({
      ...propertyDetails,
      [fieldName]: value,
    })
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-[95%] lg:max-w-[800px] mx-auto py-8 min-h-[250px]">
      <h2 className="text-2xl font-bold text-center py-5">Property Details</h2>


      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium  text-left text-[#1C252E]">Room Size</label>
        <div className="flex">
          <Input placeholder="Enter size" className="rounded-r-none h-12 max-w-[400px]" />
          <Select>
            <SelectTrigger className="rounded-l-none w-24 min-h-12">
              <SelectValue placeholder="Sqft" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sqft">Sqft</SelectItem>
              <SelectItem value="sqm">Sqm</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Amenities */}
      <div>
        <Label>Amenities</Label>
        <div onClick={() => {
          setpropertyammenitiesPopupState(true)
        }} type="button" variant="outline" className="w-full items-center justify-center mt-1 border-dotted border-[1px] flex flex-col py-4 h-[100px] cursor-pointer hover:bg-gray-200 opacity-90 duration-600 transition-all">
          <FaCirclePlus color={"#EE436B"} className="text-5xl" size="xl" />
          <a className="py-1 text-[#1C252E] font-medium">Click to add</a>
        </div>
        {/* Modal/Dropdown logic for amenities can go here */}
        <div className="w-full">
          <SelectedAttributes list={selectedAmenities} onRemove={(amenities) => {
            var newlist = selectedAmenities.filter((val) => val != amenities)
            setSelectedAmenities(newlist)
          }} />
        </div>
      </div>

      {/* Bills Included */}
      <div>
        <Label>Bills Included</Label>
        <div onClick={() => {
          setBillIncludedPopupState(true)
        }} type="button" variant="outline" className="w-full items-center justify-center mt-1 border-dotted border-[1px] flex flex-col py-4 h-[100px] cursor-pointer hover:bg-gray-200 opacity-90 duration-600 transition-all">
          <FaCirclePlus color={"#EE436B"} className="text-5xl" />
          <a className="py-1 text-[#1C252E] font-medium">Click to add</a>
        </div>
        {/* Modal/Dropdown logic for bills included */}
        <div className="w-full">
          <SelectedAttributes list={selectedBillsIncluded} onRemove={(amenities) => {
            var newlist = selectedBillsIncluded.filter((val) => val != amenities)
            setSelectedBillsIncluded(newlist)
          }} />
        </div>
      </div>

      {/* Image Upload */}
      <div>
        <Label>Upload property Images</Label>
        <input id="propertyImageinput"
          type="file"
          multiple
          accept="image/*"
          {...register("images", {
            onChange: (e) => {
              const files = Array.from(e.target.files);
              const previews = files.map(file => ({
                file,
                url: URL.createObjectURL(file),
              }));
              setPropertyImage(previews)
              setPropertyDetails({
                ...propertyDetails,
                images: previews,
              });
            }
          })}
          className="hidden" />
        <div onClick={() => {
          const input = document.getElementById("propertyImageinput")
          if (input) {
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
            propertyImage.map((item, idx) => {
              return (
                <div key={idx} className="relative group h-[50px] w-[50px] lg:h-[70px] lg:w-[70px] border rounded overflow-hidden">
                  <img src={item.url} alt={`img-${idx}`} className="w-full h-full object-cover" />

                  {/* Hover Delete Button */}
                  <button
                    onClick={() => {
                      var newimgList = propertyImage.filter((image) => image.url != item.url)
                      setPropertyImage(newimgList);
                    }}
                    className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 text-white flex items-center justify-center transition-opacity"
                  >
                    <X className="text-[#EE436B]" size={20} />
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
          onChange: (e) => {
            const files = Array.from(e.target.files);
            const previews = files.map(file => ({
              file,
              url: URL.createObjectURL(file),
            }));
            setPropertyVideo(previews)
            setPropertyDetails({
              ...propertyDetails,
              videos: previews,
            });
          }
        })} className="hidden" />
        <div onClick={() => {
          const input = document.getElementById("propertyVideoinput")
          if (input) {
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
                  var newvidList = propertyVideo.filter((item) => item.url != video.url)
                  setPropertyVideo(newvidList);
                }}
                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 text-white flex items-center justify-center transition-opacity"
              >
                <X className="text-[#EE436B]" size={20} />
              </div>
            </div>

          ))}
        </div>
        {errors.videos && <p className="text-red-500 text-sm">{errors.videos.message}</p>}
      </div>


      {/* Sublease */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-muted-foreground w-full text-left">Sublease</label>
        <RadioGroup
          value={propertyDetails.sublease || ""}
          onValueChange={handleRadioChange("sublease")}
          className="flex gap-6"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="yes" id="yes" />
            <label htmlFor="yes">Yes</label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="no" id="no" />
            <label htmlFor="no">No</label>
          </div>
        </RadioGroup>
      </div>

      <div>
        <Label>Furnished</Label>
        <RadioGroup
          value={propertyDetails.furnished || ""}
          onValueChange={handleRadioChange("furnished")}
          className="flex gap-4 mt-2"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="fully" id="fully" />
            <Label htmlFor="fully">Fully furnished</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="partly" id="partly" />
            <Label htmlFor="partly">Partly furnished</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="none" id="none" />
            <Label htmlFor="none">Not furnished</Label>
          </div>
        </RadioGroup>
      </div>

      {/* Policies */}
      {['Smoking', 'Alcohol', 'Pet Policy'].map((item) => (
        <div key={item}>
          <Label>{item}</Label>
          <RadioGroup
            value={propertyDetails[item]}
            onValueChange={handleRadioChange(item)}
            className="flex gap-4 mt-2"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="allowed" id={`${item}-allowed`} />
              <Label htmlFor={`${item}-allowed`}>Allowed</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="not_allowed" id={`${item}-not-allowed`} />
              <Label htmlFor={`${item}-not-allowed`}>Not allowed</Label>
            </div>
          </RadioGroup>
        </div>
      ))}

      {/* Navigation Buttons */}
      <div className="flex flex-row items-center justify-center">
        {/* Removed Next button */}
      </div>
    </form>
  )
}

export default PropertyDetailMultiroom