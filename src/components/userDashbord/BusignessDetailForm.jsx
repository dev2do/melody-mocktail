
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card } from "@/components/ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { useState, useEffect, useRef } from "react";
import PhoneInput from "react-phone-input-2"; // Added for country code logic
import "react-phone-input-2/lib/style.css"; // Added CSS
import { validatePhoneNumber } from "@/lib/validations/auth"; // Added for phone validation (adjust path if needed)
import Uppy from "@uppy/core";
import { Dashboard } from "@uppy/react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "@uppy/core/dist/style.css";
import "@uppy/dashboard/dist/style.css";
import LocationMap from "../../components/editPost/components/LocationMap"; // Adjust path as needed (e.g., "@/components/LocationMap")
import api from "@/lib/axios"; // Import the centralized API instance

// Maximum file size: 6MB in bytes
const MAX_FILE_SIZE = 6 * 1024 * 1024;

// Simplified Zod schema: Required fields show "required" on empty; accept any entered text without strict checks
const formSchema = z.object({
  companyName: z.string().min(1, "Company Name is required"), // Just required; accept any text if entered
  companyEmail: z
    .string()
    .min(1, "Company We need your email address to complete this step.")
    .email("Invalid email format"), // Keep email check, but simple
  companyPhone: z
    .string()
    .min(1, "Company We need your phone number to complete this step.")
    .refine(
      (val) => {
        const validation = validatePhoneNumber(val);
        return validation.isValid;
      },
      {
        message: (val) => {
          const validation = validatePhoneNumber(val);
          return (
            validation.error ||
            "Invalid phone number format. Please include country code."
          );
        },
      }
    ), // Keep phone-specific validation
  licenseNumber: z.string().min(1, "License number is required"), // Just required; accept any text if entered
  licenseExpiry: z.string().optional(), // Optional, no checks
  addressLine1: z.string().min(1, "Address Line 1 is required"), // Required; accept mixed text/numbers/symbols if entered
  addressLine2: z.string().optional(), // Optional; accept anything if entered
  city: z
    .string()
    .min(1, "City is required") // Required; accept any text if entered (no length/regex)
    .refine((val) => !/\d/.test(val), {
      message: "City name cannot contain numbers.",
    }),
  state: z
    .string()
    .min(1, "State is required") // Required; accept any text if entered (no length/regex)
    .refine((val) => !/\d/.test(val), {
      message: "State name cannot contain numbers.",
    }),
  country: z
    .string()
    .min(1, "Country is required") // Required; accept any text if entered (no length/regex)
    .refine((val) => !/\d/.test(val), {
      message: "Country name cannot contain numbers.",
    }),
  postalCode: z
    .string()
    .min(1, "Postal Code is required") // Required now
    .refine((val) => /^[0-9\s\-]+$/.test(val), {
      // Only numbers/hyphens/spaces if entered
      message: "Postal Code can only contain numbers.",
    }),
  latitude: z.number().nullable().optional(), // Optional, no checks
  longitude: z.number().nullable().optional(), // Optional, no checks
  website: z
    .string()
    .optional()
    .refine(
      (val) =>
        !val ||
        /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/.test(
          val
        ),
      {
        message: "Invalid website URL. Must start with http:// or https://",
      }
    ), // Optional; check only if entered
  file: z.any().optional(), // Optional, no checks
  services: z
    .array(
      z
        .string()
        .min(1)
        .refine((val) => !/\d/.test(val), {
          message: "Service name cannot contain numbers.",
        })
    ) // At least one service; accept any text per service, but no numbers
    .min(1, "At least one service is required"),
});

// Deep equality check
const deepEqual = (a, b) => {
  return JSON.stringify(a) === JSON.stringify(b);
};

export default function BusinessDetails({
  onSuccess,
  defaultValues,
  show = true,
}) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
    clearErrors,
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      companyName: "",
      companyEmail: "",
      companyPhone: "",
      licenseNumber: "",
      licenseExpiry: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      country: "",
      postalCode: "",
      latitude: null,
      longitude: null,
      website: "",
      file: [],
      services: [],
    },
  });

  // Watch latitude/longitude for map initial centering
  const watchedLatitude = useWatch({ control, name: "latitude" });
  const watchedLongitude = useWatch({ control, name: "longitude" });

  // Initialize to false to ensure we always start with the intro UI
  const [showBusinessForm, setShowBusinessForm] = useState(show);

  const [newService, setNewService] = useState("");
  const [existingDocs, setExistingDocs] = useState([]);
  const uppyRef = useRef();
  const [uppy, setUppy] = useState();
  const [initialFormValues, setInitialFormValues] = useState(null);

  // Handle location selection from map (auto-fills state, country, zip code, city; sets addressLine1 partially)
  const handleLocationSelect = (locationData) => {
    const { latitude, longitude, address: addressData } = locationData;
    setValue("latitude", latitude);
    setValue("longitude", longitude);

    // Auto-fill non-address fields from reverse geocoding
    setValue("city", addressData.city || "");
    setValue("state", addressData.state || "");
    setValue("country", addressData.country || "");
    setValue("postalCode", addressData.postal_code || "");

    // Updated logic for address lines: Separate house_no into Line 2 (optional), and address_details into Line 1
    // Fallback: If no structured details, split formatted_address by first comma (house number to Line 2, rest to Line 1)
    let line1 = "";
    let line2 = "";

    if (addressData.house_no && addressData.address_details) {
      // Use structured data: house_no (e.g., "8-Regex") to Line 2, address_details (e.g., "near CANEDY SCHOOL, Ashok Nagar") to Line 1
      line2 = addressData.house_no.trim();
      line1 = addressData.address_details.trim();
    } else if (addressData.formatted_address) {
      // Fallback: Split formatted_address by first comma to simulate house_no vs. rest
      // e.g., "8-495, near CANEDY SCHOOL, Ashok Nagar, Kamareddy, Telangana 503111, India"
      // -> line2: "8-495", line1: "near CANEDY SCHOOL, Ashok Nagar" (but note: city/state are already set separately, so user can edit line1 if needed)
      const parts = addressData.formatted_address.split(",");
      if (parts.length > 1) {
        line2 = parts[0].trim(); // First part (e.g., "8-495") to Line 2
        line1 = parts
          .slice(1)
          .map((p) => p.trim())
          .join(", "); // Rest to Line 1 (may include partial city; user can edit)
        // Optional: Limit line1 to first 1-2 parts if too long (based on "1 or 2 based on length")
        if (parts.length > 3) {
          line1 = parts
            .slice(1, 3)
            .map((p) => p.trim())
            .join(", "); // Take only next 1-2 parts for street details
        }
      } else {
        line1 = addressData.formatted_address.trim();
      }
    }

    setValue("addressLine1", line1 || "");
    setValue("addressLine2", line2 || "");

    toast.success(
      "Location selected! Address details auto-filled where possible. Edit as needed."
    );
  };


  useEffect(() => {
    if (defaultValues && typeof defaultValues === "object") {

      const businessData =
        defaultValues.businessDetails ||
        defaultValues.business ||
        defaultValues;

      if (typeof businessData !== "object") {
        console.warn("businessData is not an object:", businessData);
        return;
      }

      // Handle address as object (new API structure) with fallback to string (old structure) or direct fields
      let addressObj = {};
      if (
        typeof businessData.address === "object" &&
        businessData.address !== null
      ) {
        addressObj = businessData.address;
      } else if (typeof businessData.address === "string") {
        addressObj = { formatted: businessData.address }; // For fallback
      }

      // Defensive extraction for each field to prevent objects from being set as values
      const initial = {
        companyName: String(businessData.companyName || ""),
        companyEmail: String(businessData.companyEmail || ""),
        companyPhone: String(businessData.companyPhone || ""), // Preserves + if already in E.164 format
        licenseNumber: String(businessData.licenseNumber || ""),
        licenseExpiry: businessData.licenseExpiryDate
          ? String(businessData.licenseExpiryDate.split("T")[0])
          : "",
        // Extract address fields defensively - restructure to avoid || chain issues
        addressLine1: (() => {
          let val = addressObj.addressLine1 || businessData.addressLine1 || "";
          if (typeof businessData.address === "string") {
            val = businessData.address;
          }
          return String(val || "");
        })(),
        addressLine2: (() => {
          let val = addressObj.addressLine2 || businessData.addressLine2 || "";
          return String(val || "");
        })(),
        city: (() => {
          let val = addressObj.city || businessData.city || "";
          return String(val || "");
        })(),
        state: (() => {
          let val = addressObj.state || businessData.state || "";
          return String(val || "");
        })(),
        country: (() => {
          let val = addressObj.country || businessData.country || "";
          return String(val || "");
        })(),
        postalCode: (() => {
          let val =
            addressObj.postalCode ||
            addressObj.zipCode ||
            businessData.postalCode ||
            businessData.zipCode ||
            "";
          return String(val || "");
        })(),
        latitude: businessData.latitude ? Number(businessData.latitude) : null,
        longitude: businessData.longitude
          ? Number(businessData.longitude)
          : null,
        website: String(businessData.websiteLink || businessData.website || ""),
        // Ensure file is always an array of strings (URLs)
        file: (() => {
          if (Array.isArray(businessData.documents)) {
            return businessData.documents.map((doc) =>
              String(doc.url || (typeof doc === "string" ? doc : ""))
            );
          }
          if (Array.isArray(businessData.file)) {
            return businessData.file.map(String);
          }
          return [];
        })(),
        // Ensure services is always an array of strings
        services: (() => {
          if (Array.isArray(businessData.services)) {
            return businessData.services.map((s) => String(s)).filter(Boolean);
          }
          return [];
        })(),
      };

      reset(initial);
      setInitialFormValues(initial);
      // Ensure existingDocs is array of objects (defensive)
      setExistingDocs(
        (() => {
          if (Array.isArray(businessData.documents)) {
            return businessData.documents
              .map((doc) => ({
                name: String(doc.name || `Document`),
                url: String(doc.url || ""),
                type: String(doc.type || "pdf"),
              }))
              .filter((doc) => doc.url);
          }
          return [];
        })()
      );

      // Only show the form directly if the user has completed business details
      const hasCompletedBusinessInfo =
        businessData.companyName &&
        businessData.companyEmail &&
        businessData.companyPhone &&
        businessData.licenseNumber;

      if (hasCompletedBusinessInfo) {
        setShowBusinessForm(true);
      } else {
        setShowBusinessForm(false);
      }
    }
  }, [defaultValues, reset]);

  // Custom upload function using axios (similar to DetailedEditPage.jsx)
  const uploadFileToServer = async (file) => {
    try {
      console.log("Uploading file:", file.name);

      // Validate file size
      if (file.data && file.data.size > MAX_FILE_SIZE) {
        const fileSizeMB = (file.data.size / (1024 * 1024)).toFixed(2);
        toast.error(`File "${file.name}" is too large (${fileSizeMB} MB). Maximum allowed size is 6 MB.`, {
          position: "bottom-right",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: false,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          theme: "dark",
        });
        return null;
      }

      const data = new FormData();
      data.append('file', file.data);

      const response = await api.post('/api/v1/uploaded', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        maxBodyLength: Infinity,
      });

      if (response.status === 200) {
        const resdata = response.data;
        const url = resdata.data.url;
        console.log('Upload successful:', url);
        return url;
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(`File not uploaded: ${file.name}`, {
        position: "bottom-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: false,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "dark",
      });
      return null;
    }
  };

  // Uppy setup - Using custom axios uploader
  useEffect(() => {
    const instance = new Uppy({
      restrictions: { maxNumberOfFiles: 10 },
      autoProceed: false, // Don't auto-upload, we'll handle it manually
      debug: true,
    });

    // Handle file added event
    instance.on('file-added', async (file) => {
      // Set upload started
      instance.setFileState(file.id, {
        progress: { uploadStarted: Date.now() }
      });

      // Upload using axios
      const url = await uploadFileToServer(file);

      if (url) {
        // Mark as complete with response
        instance.setFileState(file.id, {
          progress: { uploadComplete: true, percentage: 100 },
          uploadURL: url,
          response: {
            status: 200,
            body: { data: { url } }
          }
        });
        instance.emit('upload-success', file, { status: 200, body: { data: { url } } });
      } else {
        // Mark as failed
        instance.setFileState(file.id, {
          error: 'Upload failed'
        });
        instance.emit('upload-error', file, new Error('Upload failed'));
      }
    });

    uppyRef.current = instance;
    setUppy(instance);

    return () => instance.destroy();
  }, []);

  // Handle successful uploads
  useEffect(() => {
    if (!uppy) return;

    const handleUploadSuccess = (file, response) => {
      console.log('Upload success for file:', file.name, response);

      // Extract URL from response
      const url = response?.body?.data?.url || response?.data?.url || "";

      if (!url) {
        console.warn('No URL in response for file:', file.name);
        return;
      }

      // Infer type from URL extension
      const extension = url.split('.').pop().split(/[#?]/)[0].toLowerCase();
      const newDoc = {
        name: file.name || 'Document',
        url,
        type: extension || 'file',
      };

      // Update state
      setExistingDocs((prev) => [...prev, newDoc]);
      setValue("file", [...(watch("file") || []), url]);
      toast.success(`File uploaded successfully: ${file.name}`);
    };

    uppy.on("upload-success", handleUploadSuccess);
    return () => uppy.off("upload-success", handleUploadSuccess);
  }, [uppy, setValue, watch]);

  const onSubmit = async (data) => {
    // Compare form data to initial values (updated for detailed address)
    const currentValues = {
      companyName: data.companyName,
      companyEmail: data.companyEmail,
      companyPhone: data.companyPhone,
      licenseNumber: data.licenseNumber,
      licenseExpiry: data.licenseExpiry,
      addressLine1: data.addressLine1,
      addressLine2: data.addressLine2,
      city: data.city,
      state: data.state,
      country: data.country,
      postalCode: data.postalCode,
      latitude: data.latitude,
      longitude: data.longitude,
      website: data.website,
      file: data.file || [],
      services: data.services || [],
    };

    if (initialFormValues && deepEqual(currentValues, initialFormValues)) {
      toast.warn(
        "No changes detected. Please modify at least one field before submitting."
      );
      return;
    }

    const body = {
      companyName: data.companyName,
      companyEmail: data.companyEmail,
      companyPhone: data.companyPhone, // Sends full E.164 (e.g., '+15551234567')
      licenseNumber: data.licenseNumber,
      licenseExpiryDate: data.licenseExpiry
        ? new Date(data.licenseExpiry).toISOString().split("T")[0]
        : null,
      // Nest address fields as an object (new API structure); map postalCode to zipCode
      address: {
        addressLine1: data.addressLine1,
        addressLine2: data.addressLine2 || null,
        city: data.city,
        state: data.state,
        country: data.country,
        zipCode: data.postalCode || null,
      },
      websiteLink: data.website,
      services: data.services,
      documents: (data.file || []).map((url, idx) => {
        const extension = url.split(".").pop().split(/\#|\?/)[0];
        return {
          name: `Document ${idx + 1}`,
          url,
          type: extension.toLowerCase(),
        };
      }),
    };

    try {
      const res = await api.put("/api/v1/user/business-details", body, {
        maxBodyLength: Infinity,
      });

      if (res.status === 200) {
        toast.success("Business details updated successfully!");

        if (onSuccess) {
          onSuccess();
        }
      } else {
        toast.error(res.data.message || "Update failed.");
      }
    } catch (err) {
      console.error("Error:", err);
      toast.error(
        err.response?.data?.message || "Something went wrong. Please try again."
      );
    }
  };

  // Helper to check if phone has error (for styling)
  const hasPhoneError = errors.companyPhone;

  // Defensive rendering for coordinates: Ensure numbers before calling toFixed
  const renderCoordinates = () => {
    if (
      typeof watchedLatitude !== "number" ||
      typeof watchedLongitude !== "number" ||
      isNaN(watchedLatitude) ||
      isNaN(watchedLongitude)
    ) {
      return null;
    }
    return (
      <p className="text-xs text-gray-500 mt-1">
        Selected Coordinates: {watchedLatitude.toFixed(4)},{" "}
        {watchedLongitude.toFixed(4)}
      </p>
    );
  };

  return (
    <>
      {!showBusinessForm ? (
        <Card className="w-full mx-auto p-4 rounded-lg shadow-sm border border-gray-100 transform transition-all duration-500 hover:scale-[1.01]">
          <div className="text-center flex flex-col items-center justify-center space-y-2">
            <div className="w-12 h-12 bg-[#EE436B]/10 rounded-full flex items-center justify-center animate-pulse mb-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#EE436B"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 7h-9"></path>
                <path d="M14 17H5"></path>
                <circle cx="17" cy="17" r="3"></circle>
                <circle cx="17" cy="17" r="3"></circle>
                <circle cx="7" cy="7" r="3"></circle>
              </svg>
            </div>
            <h2 className="text-sm font-semibold text-[#1C252E] animate__animated animate__fadeIn">
              Become a Business User
            </h2>
            <p className="text-gray-600 text-xs max-w-md mx-auto">
              grow your presence on our platform
            </p>
            <Button
              onClick={() => setShowBusinessForm(true)}
              className="cursor-pointer bg-[#EE436B] hover:bg-[#d63960] text-white rounded-md transition-all  text-xs font-medium"
            >
              Get Started
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="w-full mx-auto p-4 rounded-lg shadow-sm border border-gray-100 space-y-3">
          <h2 className="text-sm font-semibold mb-2">Business Details</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            {/* Company Name & Email - Added Company Name input */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label className="py-1 text-xs font-medium text-gray-500">
                  Company Name *
                </Label>
                <Input
                  {...register("companyName")}
                  className="py-2 h-10 text-sm"
                />
                {errors.companyName && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.companyName.message}
                  </p>
                )}
              </div>
              <div>
                <Label className="py-1 text-xs font-medium text-gray-500">
                  Company Email *
                </Label>
                <Input
                  {...register("companyEmail")}
                  className="py-2 h-10 text-sm"
                />
                {errors.companyEmail && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.companyEmail.message}
                  </p>
                )}
              </div>
            </div>

            {/* Company Phone & License Number - Updated Phone with PhoneInput */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label className="py-1 text-xs font-medium text-gray-500">
                  Company Phone Number *
                </Label>
                <Controller
                  name="companyPhone"
                  control={control}
                  render={({ field: { onChange, value } }) => (
                    <PhoneInput
                      country={"us"} // Default to US; can be dynamic
                      value={value ? value.replace("+", "") : ""} // Strip + for display
                      onChange={(phoneValue) => {
                        const formattedPhone = "+" + phoneValue; // Add + for E.164 storage
                        onChange(formattedPhone); // Update form value
                        // Clear error on valid change (optional: trigger validation)
                        if (validatePhoneNumber(formattedPhone).isValid) {
                          clearErrors("companyPhone");
                        }
                      }}
                      inputProps={{
                        name: "companyPhone",
                        required: true,
                        className: `
                    w-full h-10 px-12 py-2 text-base border rounded-md 
                    transition-colors outline-none
                    ${
                      hasPhoneError
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500/20 focus:ring-[3px]"
                        : "border-gray-300 focus:border-[#EE436B] focus:ring-[#EE436B]/20 focus:ring-[3px]"
                    }
                  `,
                      }}
                      buttonClass={`
                  border-gray-300 bg-gray-50 hover:bg-gray-100 
                  ${hasPhoneError ? "!border-red-500" : ""}
                `}
                      containerClass="w-full"
                      dropdownClass="z-50"
                      searchClass="px-3 py-2 border-b border-gray-200"
                      enableAreaCodes={true}
                      enableSearch={true}
                      disableSearchIcon={false}
                      searchPlaceholder="Search countries..."
                      specialLabel=""
                      placeholder="Enter phone number with country code"
                    />
                  )}
                />
                {errors.companyPhone && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.companyPhone.message}
                  </p>
                )}
              </div>
              <div>
                <Label className="py-1 text-xs font-medium text-gray-500">
                  License Number *
                </Label>
                <Input
                  {...register("licenseNumber")}
                  className="py-2 h-10 text-sm"
                />
                {errors.licenseNumber && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.licenseNumber.message}
                  </p>
                )}
              </div>
            </div>

            {/* Website Link & Services You Offer */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label className="py-1 text-xs font-medium text-gray-500">
                  Website Link (Optional)
                </Label>
                <Input {...register("website")} className="py-2 h-10 text-sm" />
                {errors.website && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.website.message}
                  </p>
                )}
              </div>
              <div>
                <Label className="py-1 text-xs font-medium text-gray-500">
                  Services You Offer *
                </Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={newService}
                    onChange={(e) => {
                      setNewService(e.target.value);
                      // Clear services error as soon as user starts typing (first letter/character)
                      // This mimics the behavior of other inputs where error disappears on first input
                      if (e.target.value.trim().length > 0) {
                        clearErrors("services");
                      }
                    }}
                    className="py-2 h-10 text-xs flex-1"
                  />
                  <Button
                    type="button"
                    onClick={() => {
                      if (newService.trim()) {
                        // Add the service and trigger validation (ensures no per-service errors)
                        setValue(
                          "services",
                          [...watch("services"), newService.trim()],
                          { shouldValidate: true }
                        );
                        setNewService("");
                        // Optionally clear any remaining errors after successful add
                        clearErrors("services");
                      } else {
                        // If empty, show a quick toast or prevent add
                        toast.warn("Please enter a valid service name.");
                      }
                    }}
                    className="bg-[#EE436B] cursor-pointer text-white py-2 h-10 text-xs px-3"
                    disabled={!newService.trim()} // Disable if empty
                  >
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {watch("services").map((service, index) => (
                    <div
                      key={index}
                      className="bg-primary/10 text-primary px-2 py-1 rounded-full flex items-center gap-1 text-xs"
                    >
                      <span>{service}</span>
                      <button
                        type="button"
                        onClick={() => {
                          // Remove and trigger validation (error may reappear if last one removed)
                          const newServices = watch("services").filter(
                            (_, i) => i !== index
                          );
                          setValue("services", newServices, {
                            shouldValidate: true,
                          });
                          // If array becomes empty after remove, error will show via validation
                        }}
                        className="text-xs text-red-500 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
                {/* Show error only if array is invalid (e.g., empty after submit attempt or remove) */}
                {errors.services && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.services.message}
                  </p>
                )}
              </div>
            </div>

            {/* License Expiry Date */}
            <div>
              <Label className="py-1 text-xs font-medium text-gray-500">
                License Expiry Date (Optional)
              </Label>
              <Controller
                name="licenseExpiry"
                control={control}
                render={({ field }) => (
                  <Input
                    type="date"
                    {...field}
                    className="py-2 h-10 text-sm"
                    min={new Date().toISOString().split("T")[0]} // Prevent past dates
                  />
                )}
              />
              {errors.licenseExpiry && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.licenseExpiry.message}
                </p>
              )}
            </div>

            {/* Location Map Integration (Search/Auto-fill for city, state, country, zip; partial for address lines) */}
            <div>
              <Label className="py-1 text-xs font-medium text-gray-500">
                Select Location on Map (Optional - Auto-fills City, State,
                Country, Zip Code)
              </Label>
              <div className="border rounded-lg p-4 bg-gray-50 mt-2">
                <LocationMap
                  initialLat={watchedLatitude || null}
                  initialLng={watchedLongitude || null}
                  onLocationSelect={handleLocationSelect}
                  className="h-[300px]" // Compact height for form integration
                />
              </div>
              {/* Optional: Display current lat/lng for reference - Defensive rendering */}
              {renderCoordinates()}
            </div>

            {/* Detailed Address Fields - Side by Side (Address Line 1 manual; others auto-fill from map) */}
            <div className="space-y-3">
              {/* Address Line 1 & Address Line 2 - Removed placeholders */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <Label className="py-1 text-xs font-medium text-gray-500">
                    Address Line 1 *
                  </Label>
                  <Input
                    {...register("addressLine1")}
                    className="py-2 h-10 text-sm"
                  />
                  {errors.addressLine1 && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.addressLine1.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label className="py-1 text-xs font-medium text-gray-500">
                    Address Line 2 (Optional)
                  </Label>
                  <Input
                    {...register("addressLine2")}
                    className="py-2 h-10 text-sm"
                  />
                  {errors.addressLine2 && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.addressLine2.message}
                    </p>
                  )}
                </div>
              </div>

              {/* City & State */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <Label className="py-1 text-xs font-medium text-gray-500">
                    City *
                  </Label>
                  <Input {...register("city")} className="py-2 h-10 text-sm" />
                  {errors.city && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.city.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label className="py-1 text-xs font-medium text-gray-500">
                    State/Province *
                  </Label>
                  <Input {...register("state")} className="py-2 h-10 text-sm" />
                  {errors.state && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.state.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Country & Postal Code - Postal Code now required */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <Label className="py-1 text-xs font-medium text-gray-500">
                    Country *
                  </Label>
                  <Input
                    {...register("country")}
                    className="py-2 h-10 text-sm"
                  />
                  {errors.country && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.country.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label className="py-1 text-xs font-medium text-gray-500">
                    Postal/Zip Code *
                  </Label>
                  <Input
                    {...register("postalCode")}
                    className="py-2 h-10 text-sm"
                  />
                  {errors.postalCode && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.postalCode.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

      {/* Uploaded Files */}
      <div>
        <Label className="py-1 text-xs font-medium text-gray-500">Existing Documents</Label>
        <div className="flex flex-wrap gap-2">
          {existingDocs.map((doc, index) => (
            <a
              key={index}
              href={String(doc.url || '')}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 underline"
            >
              {String(doc.name || `Document ${index + 1}`)}
            </a>
          ))}
        </div>
      </div>

            {/* File Upload */}
            <div>
              <Label className="py-1 text-xs font-medium text-gray-500">
                Upload More Documents (Optional)
              </Label>
              <p className="text-xs text-gray-500 mb-2">Maximum file size: 6MB</p>
              <div className="border border-dashed p-2 rounded-md text-center text-sm">
                {uppy && (
                  <Dashboard
                    uppy={uppy}
                    proudlyDisplayPoweredByUppy={false}
                    height={200}
                    width="100%"
                    showRemoveButtonAfterComplete
                    hideUploadButton
                    hidePauseResumeButton
                    hideCancelButton
                  />
                )}
              </div>
            </div>

            <div className="w-full flex items-center justify-center py-2">
              <Button
                type="submit"
                className="w-[200px] h-10 bg-[#EE436B] cursor-pointer hover:opacity-80 transition duration-200 text-sm"
              >
                Submit
              </Button>
            </div>
          </form>
        </Card>
      )}
      <ToastContainer position="bottom-right" />
    </>
  );
}

