'use client'
import React from 'react'
import { useParams } from 'next/navigation'
import BillincludedPopup from '@/components/propertyListimgs/BillincludeedPopup';
import BusinessDetailPopup from '@/components/propertyListimgs/BusinessDetailPopup';
import PropertyAssociateType from '@/components/propertyListimgs/PropertyAssociateType';
import PropertyType from '@/components/propertyListimgs/PropertyType';
import PropertyDetails1 from '@/components/propertyListimgs/PropertyDetails1';
import PropertyDetails2 from '@/components/propertyListimgs/PropertyDetails2';
import PropertyAdditionalDetails from '@/components/propertyListimgs/PropertyAdditionalDetails';
import PropertyAddress from '@/components/propertyListimgs/PropertyAddress';
import PropertyAmenitiespopup from '@/components/propertyListimgs/PropertyAmenitiespopup';
import PropertypostType from '@/components/propertyListimgs/PropertypostType';
import { useUserStore } from '@/store/useUser Store';
import PropertyRentalType from '@/components/propertyListimgs/PropertyRentalType';
import { useRentalStore } from '@/store/useRentalStore';
import PropertyMultiRooom from '@/components/propertyListimgs/PropertyMultiRooom';
import PropertySeekOccupation from '@/components/propertyListimgs/PropertySeekOccupation';
import PropertySeekType from '@/components/propertyListimgs/PropertySeekType';
import PropertySeeksubType from '@/components/propertyListimgs/PropertySeeksubType';
import PropertySeekAdditionalDetails from '@/components/propertyListimgs/PropertySeekAdditionalDetails';
import Cookies from 'js-cookie';
import { Bounce, toast } from 'react-toastify';
import api from '@/lib/axios';  // Import the centralized API instance
import { useEffect } from 'react';

// Maximum file size: 6MB in bytes
const MAX_FILE_SIZE = 6 * 1024 * 1024;

const DetailedEditPage = () => {
    const { id } = useParams()
    const {
        postingstep,
        postingType,
        setPostingType,
        setpostingStep,
        businessDetailPopupstate,
        setBusinessDetailPopupState,
    } = useUserStore();

    const {
        postType,
        setPostType,
        propertypostType,
        propertyAssociateType,
        propertyType,
        postTitle,
        propertyrentalType,
        propertyDetails,
        propertyAdditionalDetails,
        propertyAddress,
        setPropertyPostType,
        setPropertyAssociateType,
        setPropertyType,
        setPostTitle,
        setPropertyRentalType,
        setPropertyDetails,
        setPropertyAdditionalDetails,
        setPropertyAddress,
        propertyMultiRooms,
        setPropertyMultiRooms,
        roomDetails,
        setRoomDetails,
        selectedAmenities,
        selectedBillsIncluded,
        propertyImage,
        propertyVideo,
        setSelectedAmenities,
        setSelectedBillsIncluded,
        setPropertyImage,
        setPropertyVideo,
        offerPropertyId,
        setOfferPropertyId,
        seekPropertyAssociateType,
        seekPropertyType,
        seekPostTitle,
        seekPropertyRentalType,
        seekPropertyAddetionalDetails,
        setSeekPropertyAssociateType,
        setSeekPropertyType,
        setSeekPostTitle,
        setSeekPropertyRentalType,
        setSeekPropertyAddetionalDetails,
        seeKPropertyId,
        setSeekPropertyId,
        setPreferences,
        preferences,
        preferredTenant,
        tenant_questions,
        setTenantQuestions,
    } = useRentalStore()



    // Fetch property details by id and set all state on mount
    useEffect(() => {
        if (!id) return;
        const fetchProperty = async () => {
            try {
                const response = await api.get(`/api/v1/property/${id}`);
                const data = response.data.data.property;
                setPostTitle(data.title || "");
                setPropertyAssociateType(data.user_role || "");
                setPropertyType(data.property_type || "");
                setPropertyRentalType(data.rental_type || "");
                setPropertyPostType("Offer Rental");
                setPropertyDetails({
                    overview: data.overview,
                    available_from_date: data.available_from_date,
                    property_size: data.property_size,
                    rent_price: data.rent_price,
                    rent_currency: data.rent_currency,
                    payment_frequency: data.payment_frequency,
                    sublease: data.sublease,
                    lease_duration: data.lease_duration,
                    bedrooms: data.total_bedrooms && data.total_bedrooms - 1,
                    bathrooms: data.total_bathrooms && data.total_bathrooms - 1,
                });
                setSelectedAmenities(data.top_amenities || []);
                setSelectedBillsIncluded(data.bills_included || []);
                setPropertyImage((data.property_photos || []).map(url => ({ file: null, url })));
                setPropertyVideo((data.property_videos || []).map(url => ({ file: null, url })));
                setPreferences({
                    smoking: data.preferences?.smoking || "",
                    drinking: data.preferences?.drinking || "",
                    furnished: data.preferences?.furnished || "",
                    pet_policy: data.preferences?.pet_policy || "",
                    preferred_tenant: data?.preferred_tenant || "",
                });
                setPropertyAddress({
                    house_no: data.address?.house_no || "",
                    address_details: data.address?.address_details || "",
                    city: data.address?.city || "",
                    state: data.address?.state || "",
                    zip_code: data.address?.zip_code || "",
                    country: data.address?.country || "",
                    latitude: data.latitude,
                    longitude: data.longitude,
                });
                setTenantQuestions(data.tenant_questions || []);
                if (data.rental_type === "multiple_rooms") {
                    setPropertyMultiRooms(data.room_details || [{}]);
                } else if ((data.rental_type === "single_room" || data.rental_type === "shared_room") && data.room_details?.length > 0) {
                    setRoomDetails(data.room_details[0]);
                    setPropertyMultiRooms([data.room_details[0]]);
                } else {
                    setPropertyMultiRooms([{}]);
                }

                setOfferPropertyId(data._id || data.id || id);
            } catch (error) {
                console.error("Failed to fetch property details", error);
            }
        };
        fetchProperty();
        // eslint-disable-next-line
    }, [id]);

    const updateOfferProperty = async (id, updatedata, imgData, vidData) => {
        var property_photos = []
        var property_videos = []
        if (imgData) {
            for (var i = 0; i < imgData.length; i++) {
                var url = await UploadImage(imgData[i].file)
                if (url) {
                    property_photos.push(url)
                }
            }
            updatedata = { ...updatedata, property_photos }
        }

        if (vidData) {
            for (var i = 0; i < vidData.length; i++) {
                var url = await UploadImage(vidData[i].file)
                if (url) {
                    property_videos.push(url)
                }
            }
            updatedata = { ...updatedata, property_videos }
        }
        if (!id) {
            toast.error(`Property missing`, {
                position: "bottom-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: false,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "dark",
                transition: Bounce,
            });
            return
        }
        try {
            const response = await api.put(`/api/v1/property/update/${id}`, updatedata, {
                maxBodyLength: Infinity,
            });
            if (response.status == 200) {
                var responseData = response.data
                setpostingStep(postingstep + 1)
                setPropertyDetails(responseData.data.property)
            }
        } catch (error) {
            console.log(error);
            toast.error(`${error}`, {
                position: "bottom-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: false,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "dark",
                transition: Bounce,
            });
        }
    }

    const CreateSeekProperty = async () => {
        try {
            const response = await api.post('/api/v1/property-seeking/add', {
                "propertySeeking_name": seekPostTitle,
                "user_type": seekPropertyAssociateType,
                "seeking_type": seekPropertyType,
                "property_type": seekPropertyRentalType,
            }, {
                maxBodyLength: Infinity,
            });
            if (response.status == 201) {
                var resData = response.data
                setSeekPropertyId(resData.data.propertySeeking_id)
                setpostingStep(postingstep + 1)
            }

        } catch (error) {
            console.log(error);
            toast.error(`${error}`, {
                position: "bottom-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: false,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "dark",
                transition: Bounce,
            });
        }
    }

    const updateSeekProperty = async (id, updatedata) => {
        if (!id) {
            toast.error(`Property missing`, {
                position: "bottom-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: false,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "dark",
                transition: Bounce,
            });
            return
        }
        try {
            let latestdata = {
                ...updatedata,
                required_amenities: selectedAmenities || [],
                property_type: seekPropertyRentalType,
                user_type: seekPropertyAssociateType,
                seeking_type: seekPropertyType,
            }

            const response = await api.put(`/api/v1/property-seeking/update/${id}`, latestdata, {
                maxBodyLength: Infinity,
            });
            if (response.status == 200) {
                var resData = response.data
                setSeekPropertyAddetionalDetails(resData.data.propertySeeking)
                setpostingStep(postingstep + 1)
            }

        } catch (error) {
            console.log(error);
            toast.error(`${error}`, {
                position: "bottom-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: false,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "dark",
                transition: Bounce,
            });
        }
    }

    const PublishSeekProperty = async (id) => {
        try {
            const response = await api.post('/api/v1/property-seeking/publish', {
                "propertySeeking_id": id,
                "boost": true,
                "use_loyalty_points_for_posting": true,
                "use_loyalty_points_for_boost": true
            }, {
                maxBodyLength: Infinity,
            });
            if (response.status == 200) {
                var resonsedata = response.data
                toast.success(`Property seek published sucessfully`, {
                    position: "bottom-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: false,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: "dark",
                    transition: Bounce,
                });
            }
            else {
                toast.error(`${response.message}`, {
                    position: "bottom-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: false,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: "dark",
                    transition: Bounce,
                });
            }

        } catch (error) {
            console.log(error);
            toast.error(`${error}`, {
                position: "bottom-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: false,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "dark",
                transition: Bounce,
            });
        }
    }

    const UploadImage = async (filedata) => {
        try {
            console.log("filedata", filedata)

            // Validate file size
            if (filedata && filedata.size > MAX_FILE_SIZE) {
                const fileSizeMB = (filedata.size / (1024 * 1024)).toFixed(2);
                toast.error(`File "${filedata.name}" is too large (${fileSizeMB} MB). Maximum allowed size is 6 MB.`, {
                    position: "bottom-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: false,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: "dark",
                    transition: Bounce,
                });
                return null;
            }

            const data = new FormData();
            data.append('file', filedata);

            const response = await api.post('/api/v1/uploaded', data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                maxBodyLength: Infinity,
            });
            if (response.status == 200) {
                var resdata = response.data
                var url = resdata.data.url
                return url
            }

        } catch (error) {
            console.log(error)
            toast.error(`File not uploaded`, {
                position: "bottom-right",
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: false,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "dark",
                transition: Bounce,
            });

            return null
        }
    }

    const onSelectRenetalType = (value) => {
        setPropertyRentalType(value)
        setPropertyMultiRooms([{}]);
    }

    return (
        <div className='w-full min-h-screen bg-gray-50'>
            <div className='w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
                <div className='w-full flex flex-col items-center py-8'>

                    {/* Header Section */}
                    <div className="w-full flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Edit Property Listing</h1>
                            <p className="text-gray-600 mt-1">Update your property details and preferences</p>
                        </div>
                        <button
                            onClick={(e) => {
                                console.log("submit")
                                e.preventDefault();
                                // Collect all data from the store and submit
                                // You may want to validate here as well
                                if (propertypostType === "Offer Rental") {
                                    // Construct the payload
                                    const payload = {
                                        property_name: postTitle,
                                        user_role: propertyAssociateType,
                                        property_type: propertyType,
                                        rental_type: propertyrentalType,
                                        overview: propertyDetails.overview, // Add this to your PropertyDetails1 if not present
                                        available_from_date: propertyDetails.available_from_date,
                                        property_size: propertyDetails.property_size,
                                        rent_price: propertyrentalType === "multiple_rooms" ? null : propertyDetails.rent_price,
                                        rent_currency: "USD", // Or from state if you have it
                                        payment_frequency: propertyrentalType === "multiple_rooms" ? null : propertyDetails.payment_frequency,
                                        sublease: propertyDetails.sublease,
                                        lease_duration: propertyrentalType === "multiple_rooms" ? null : propertyDetails.lease_duration,
                                        total_bedrooms: propertyrentalType === "entire_property" ? propertyDetails.bedrooms : null,
                                        total_bathrooms: propertyrentalType === "entire_property" ? propertyDetails.bathrooms : null,
                                        rent_starts_from: propertyrentalType === "multiple_rooms" ? Math.min(...propertyMultiRooms.filter(room => room.rent_price).map(room => room.rent_price)) : null,
                                        total_rooms: propertyrentalType === "multiple_rooms" ? propertyMultiRooms.length : null,
                                        total_shared_rooms: propertyrentalType === "multiple_rooms" ? propertyMultiRooms.filter(room => room.room_type === "Shared Room").length : null,
                                        total_single_rooms: propertyrentalType === "multiple_rooms" ? propertyMultiRooms.filter(room => room.room_type === "Single Room").length : null,
                                        top_amenities: selectedAmenities,
                                        amenities: selectedAmenities,
                                        bills_included: selectedBillsIncluded,
                                        preferences: preferences,
                                        preferred_tenant: preferences.preferred_tenant,
                                        room_details: propertyrentalType === "multiple_rooms" ? propertyMultiRooms.filter((obj) => obj && typeof obj === "object" && Object.keys(obj).length > 0) :
                                            propertyrentalType === "single_room" || propertyrentalType === "shared_room" ? [roomDetails] : [],
                                        tenant_questions: tenant_questions || [],
                                        address: {
                                            house_no: propertyAddress.house_no,
                                            address_details: propertyAddress.address_details,
                                            city: propertyAddress.city,
                                            state: propertyAddress.state,
                                            zip_code: propertyAddress.zip_code,
                                            country: propertyAddress.country,
                                        },
                                        latitude: propertyAddress.latitude,
                                        longitude: propertyAddress.longitude,
                                        // property_photos and property_videos will be handled in updateOfferProperty
                                    };
                                    updateOfferProperty(id, payload, propertyImage, propertyVideo);
                                } else if (propertypostType === "Find Rental") {
                                    updateSeekProperty(id, seekPropertyAddetionalDetails);
                                }

                            }}
                            type="submit"
                            className="px-8 py-3 bg-[#EE436B] text-white rounded-lg text-lg font-semibold shadow-lg hover:bg-[#d12d54] transition-all duration-200 hover:shadow-xl"
                        >
                            Save Changes
                        </button>
                    </div>
                    
                    {/* Main Content */}
                    <div className="w-full space-y-8">
                        <PropertypostType
                            value={propertypostType}
                            onSelect={setPropertyPostType}
                        />
                        {/* propertypostType conditional rendering start */}
                        {propertypostType === "Offer Rental" && (
                            <>
                                <PropertyAssociateType
                                    value={propertyAssociateType}
                                    onSelect={setPropertyAssociateType}
                                />
                                <PropertyType
                                    value={propertyType}
                                    onSelect={setPropertyType}
                                />
                                <PropertyRentalType
                                    value={propertyrentalType}
                                    onSelect={onSelectRenetalType}
                                />
                                {/* {propertyrentalType == "single_room" && <RoomModal isOpen={isModalOpen}
                                    onClose={handleCloseModal}
                                    roomIndex={0}
                                    isEdit={false} />} */}
                                {propertyrentalType == "multiple_rooms" || propertyrentalType == "single_room" || propertyrentalType == "shared_room" ?
                                    <PropertyMultiRooom
                                        propertyrentalType={propertyrentalType}
                                        value={propertyMultiRooms}
                                    /> : <PropertyDetails1
                                        value={propertyDetails}
                                        onSelect={setPropertyDetails}
                                    />
                                }
                                {propertyrentalType != "multiple_rooms" && <PropertyDetails2
                                    onNext={() => { }}
                                    onBack={() => { }}
                                />}

                                {propertyrentalType !== "multiple_rooms" &&
                                    <PropertyAdditionalDetails
                                        onNext={() => { }}
                                        onBack={() => { }}
                                    />
                                }

                                <PropertyAddress
                                    onNext={() => { }}
                                    onBack={() => { }}
                                />
                            </>
                        )}
                        {propertypostType === "Find Rental" && (
                            <>
                                <PropertySeekOccupation
                                    value={seekPropertyAssociateType}
                                    onSelect={setSeekPropertyAssociateType}
                                />
                                <PropertySeekType
                                    value={seekPropertyType}
                                    onSelect={setSeekPropertyType}
                                />
                                <PropertySeeksubType
                                    value={seekPropertyRentalType}
                                    propertyTitle={seekPostTitle}
                                    onSelect={setSeekPropertyRentalType}
                                />
                                <PropertySeekAdditionalDetails
                                    onNext={() => { }}
                                    onBack={() => { }}
                                />
                                {/* <PropertySeekPreview
                                    property={seekPropertyAddetionalDetails}
                                    onConfirm={() => {
                                        PublishSeekProperty(seeKPropertyId)
                                    }}
                                /> */}
                            </>
                        )}
                        {/* propertypostType conditional rendering end */}
                    </div>
                </div>
            </div>
            <BusinessDetailPopup />
            <PropertyAmenitiespopup />
            <BillincludedPopup />
        </div>
    )
}

export default DetailedEditPage;
