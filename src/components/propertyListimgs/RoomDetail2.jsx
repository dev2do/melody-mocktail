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
import { useRentalStore } from "@/store/useRentalStore"
import { Checkbox } from "@/components/ui/checkbox";
import SelectedAttributes from "../common/SelectedAttributes"

const formSchema = z.object({

  amenities: z.array(z.string()).optional(),
  images: z.any(),
  videos: z.any(),
  preferences: z
    .array(z.string())
    .min(1, "Select atleast 1 options")
    .max(5, "Select exactly 5 options"),
})


const RoomDetail2 = ({ onNext, onBack, initialData, isModal = false }) => {
  const setRoomDetails = useRentalStore((state) => state.setRoomDetails);
  const roomDetails = useRentalStore((state) => state.roomDetails);
  const [roomTenantQuestions, setRoomTenantQuestions] = useState(initialData?.tenant_questions || []);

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

  // const {
  //   postType,
  //   setPostType,
  //   propertypostType,
  //     propertyAssociateType,
  //     propertyType,
  //     propertyrentalType,
  //     propertyDetails,
  //     propertyAdditionalDeatsils,
  //     propertyAddress,
  //     setPropertyPostType,
  //     setPropertyAssociateType ,
  //     setPropertyType ,
  //     setPropertyRentalType,
  //     setPropertyDetails,
  //     setPropertyAdditionalDeatsils,
  //     setPropertyAddress,
  //     propertyMultiRooms,
  //     setPropertyMultiRooms,
  //     roomDetails,
  //     setRoomDetails,
  // } = useRentalStore()

  const {
    selectedAmenities,
    selectedBillsIncluded,
    propertyImage,
    propertyVideo,
    setSelectedAmenities,
    setSelectedBillsIncluded,
    setPropertyImage,
    setPropertyVideo,
  } = useRentalStore()

  const checkboxOptions = [
    "Do you have a stable monthly income?",
    "When do you plan to move in?",
    "How long do you intend to stay?",
    "How many people will be living in the property?",
    "Are you a student or working professional?"
  ];


  const {
    control,
    register,
    handleSubmit,
    setValue,
    watch,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      bedrooms: 0,
      bathrooms: 0,
      amenities: initialData?.room_amenities || [],
      billsIncluded: [],
      images: initialData?.room_photos || null,
      videos: initialData?.room_videos || null,
      preferences: initialData?.preferences || [],
      tenant_questions: initialData?.tenant_questions || [],
    },
  })

  const selectedChecks = watch("preferences");

  const toggleCheckbox = (option) => {
    const current = getValues("preferences") || [];
    if (current.includes(option)) {
      setValue("preferences", current.filter((item) => item !== option));
    } else if (current.length < 5) {
      setValue("preferences", [...current, option]);
    }
  };

  const onSubmit = (data) => {
    const roomData = {
      room_amenities: selectedAmenities || [],
      room_photos: propertyImage || [],
      room_videos: propertyVideo || [],
      preferences: data.preferences || [],
      tenant_questions: roomTenantQuestions || [],
      ...initialData
    };

    if (isModal) {
      onNext(roomData);
    } else {
      console.log("Form Submitted", roomData);
      onNext(roomData);
    }
  }

  return (
    <form className="space-y-6 max-w-[95%] lg:max-w-[800px] mx-auto py-8 min-h-[250px]">
      <h2 className="text-2xl font-bold text-center py-5">Room Details</h2>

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
              setRoomDetails({
                ...roomDetails,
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
            setRoomDetails({
              ...roomDetails,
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
      <div className="flex flex-row items-center justify-center gap-4 py-5">
        <Button type="button" onClick={onBack} variant="outline" className="px-8">
          Back
        </Button>
        <Button onClick={onSubmit} className="px-8 bg-[#EE436B] hover:bg-[#cd5974]">
          Save
        </Button>
      </div>
    </form>
  )
}

export default RoomDetail2