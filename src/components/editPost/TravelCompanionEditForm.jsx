'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Save, Plane, MapPin, Users, Lightbulb, Eye, Zap, Clock, Send } from 'lucide-react';
import DatePicker from '@/components/ui/date-picker';
import TimePicker from '@/components/ui/time-picker';
import AirportSearch from '@/components/ui/airport-search';
import AirlineSearch from '@/components/ui/airline-search';
import Cookies from 'js-cookie';
import { toast } from 'react-toastify';
import UnsavedChangesDialog from './UnsavedChangesDialog';
import PostBuyMultiStep from '@/components/boostingUi/PostBuyMultiStep';
import api from '@/lib/axios';  // Import centralized API instance

const genderOptions = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'no_preference', label: 'Other' }
];

const ageGroupOptions = [
  { value: '18-25', label: '18-25 years' },
  { value: '25-35', label: '25-35 years' },
  { value: '26-35', label: '26-35 years' },
  { value: '35-45', label: '35-45 years' },
  { value: '45-55', label: '45-55 years' },
  { value: '55+', label: '55+ years' }
];

const preferredGenderOptions = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'no_preference', label: 'Other' }
];

export default function TravelCompanionEditForm({
  travelCompanionData,
  handlePublish,
  setActiveTab,
  onBoost,
  onExtend,
  stats = { views: 0, boosts: 0, extensions: 0 },
  isBoosting = false,
  isExtending = false
}) {
  const { id } = useParams();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [originalData, setOriginalData] = useState(null);
  const [showPostBuy, setShowPostBuy] = useState(false);
  const [startFromBoost, setStartFromBoost] = useState(false);
  const [initialType, setInitialType] = useState("post_credits");
  const [gender, setGender] = useState(travelCompanionData.gender || '');
  const [preferred_gender, setPreferredGender] = useState(travelCompanionData.companion_preferences?.preferred_gender || '');
  const [preferred_age_group, setPreferredAgeGroup] = useState(travelCompanionData.companion_preferences?.preferred_age_group || '');

  const [airportError, setAirportError] = useState({ from: '', to: '' });

  const [formData, setFormData] = useState({
    travelcompanion_name: '',
    passenger_name: '',
    age: '',
    gender: gender,
    is_ticket_booked: false,
    from: {
      city: '',
      airport_code: '',
      airport_name: '',
      date: '',
      time: '',
      flexible_date: false
    },
    to: {
      city: '',
      airport_code: '',
      airport_name: '',
      date: '',
      time: '',
      flexible_date: false
    },
    airline_name: '',
    flexible_airline: true,
    languages_known: [],
    companion_preferences: {
      share_luggage: false,
      elderly_assistance: false,
      general_companionship: false,
      checkin_transit_help: false,
      preferred_age_group: preferred_age_group,
      preferred_gender: preferred_gender,
      notes: ''
    }
  });

  const token = Cookies.get("userToken");

  // Load existing data if editing
  useEffect(() => {
    if (travelCompanionData && Object.keys(travelCompanionData).length > 0 && (travelCompanionData.gender || travelCompanionData.passenger_name)) {
      const newFormData = {
        travelcompanion_name: travelCompanionData.travelcompanion_name || '',
        passenger_name: travelCompanionData.passenger_name || '',
        age: travelCompanionData.age ? travelCompanionData.age.toString() : '',
        gender: travelCompanionData?.gender || '',
        is_ticket_booked: travelCompanionData.is_ticket_booked || false,
        from: {
          city: travelCompanionData.from?.city || '',
          airport_code: travelCompanionData.from?.airport_code || '',
          airport_name: travelCompanionData.from?.airport_name || '',
          date: travelCompanionData.from?.date ? new Date(travelCompanionData.from.date + (travelCompanionData.from.date.includes('T') ? '' : 'T00:00:00.000Z')) : null,
          time: travelCompanionData.from?.time || '',
          flexible_date: travelCompanionData.from?.flexible_date || false
        },
        to: {
          city: travelCompanionData.to?.city || '',
          airport_code: travelCompanionData.to?.airport_code || '',
          airport_name: travelCompanionData.to?.airport_name || '',
          date: travelCompanionData.to?.date ? new Date(travelCompanionData.to.date + (travelCompanionData.to.date.includes('T') ? '' : 'T00:00:00.000Z')) : null,
          time: travelCompanionData.to?.time || '',
          flexible_date: travelCompanionData.to?.flexible_date || false
        },
        airline_name: travelCompanionData.airline_name || '',
        flexible_airline: travelCompanionData.flexible_airline !== undefined ? travelCompanionData.flexible_airline : true,
        languages_known: travelCompanionData.languages_known || [],
        companion_preferences: {
          share_luggage: travelCompanionData.companion_preferences?.share_luggage || false,
          elderly_assistance: travelCompanionData.companion_preferences?.elderly_assistance || false,
          general_companionship: travelCompanionData.companion_preferences?.general_companionship || false,
          checkin_transit_help: travelCompanionData.companion_preferences?.checkin_transit_help || false,
          preferred_age_group: travelCompanionData.companion_preferences?.preferred_age_group || '',
          preferred_gender: travelCompanionData.companion_preferences?.preferred_gender || '',
          notes: travelCompanionData.companion_preferences?.notes || ''
        }
      };
      setGender(travelCompanionData.gender || '');
      setPreferredAgeGroup(travelCompanionData.companion_preferences?.preferred_age_group || '');
      setPreferredGender(travelCompanionData.companion_preferences?.preferred_gender || '');
      setFormData(newFormData);
      setOriginalData(JSON.stringify(newFormData));
    }
  }, [travelCompanionData]);

  // Detect unsaved changes
  useEffect(() => {
    if (originalData) {
      const currentData = JSON.stringify(formData);
      setHasUnsavedChanges(currentData !== originalData);
    }
  }, [formData, originalData]);

  // Handle unsaved changes dialog actions
  const handleDiscardAndLeave = () => {
    setHasUnsavedChanges(false);
    setShowUnsavedDialog(false);
    router.push('/user/listings/travel-companion?status=active');
  };

  const handlePostBuyProceed = async () => {
    setShowPostBuy(false);
  };

  const handlePostBuyBack = () => {
    setShowPostBuy(false);
    setStartFromBoost(false);
    setInitialType("post_credits");
  };

  const handlePostBuyClose = () => {
    setShowPostBuy(false);
    setStartFromBoost(false);
    setInitialType("post_credits");
  };

  const handleBoostClick = () => {
    setStartFromBoost(true);
    setInitialType("boost_credits");
    setShowPostBuy(true);
  };

  const handlePostClick = () => {
    setStartFromBoost(false);
    setInitialType("post_credits");
    setShowPostBuy(true);
  };

  const handleExtendClick = () => {
    setStartFromBoost(false);
    setInitialType("expiry_extension");
    setShowPostBuy(true);
  };

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleAirportChange = (type, airportCode, airportData) => {
    if (airportData) {
      const otherType = type === 'from' ? 'to' : 'from';
      const otherAirportCode = formData[otherType].airport_code;

      if (airportCode === otherAirportCode && otherAirportCode) {
        setAirportError(prev => ({
          ...prev,
          [type]: 'Cannot select the same airport for departure and arrival'
        }));
        return;
      }

      setAirportError(prev => ({
        ...prev,
        [type]: '',
        [otherType]: ''
      }));

      setFormData(prev => ({
        ...prev,
        [type]: {
          ...prev[type],
          city: airportData.city,
          airport_code: airportData.airport_code,
          airport_name: airportData.airport_name
        }
      }));
    }
  };

  const handlePreferenceChange = (preference, value) => {
    setFormData(prev => ({
      ...prev,
      companion_preferences: {
        ...prev.companion_preferences,
        [preference]: value
      }
    }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.passenger_name || !formData.age || !formData.gender) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSaving(true);
    try {
      const apiData = {
        age: parseInt(formData.age),
        gender: formData.gender,
        passenger_name: formData.passenger_name,
        is_ticket_booked: formData.is_ticket_booked,
        from: {
          airport_code: formData.from.airport_code,
          airport_name: formData.from.airport_name,
          city: formData.from.city,
          date: formData.from.date ? formData.from.date.toISOString() : null,
          time: formData.from.time,
          flexible_date: formData.is_ticket_booked ? false : formData.from.flexible_date
        },
        to: {
          airport_name: formData.to.airport_name,
          airport_code: formData.to.airport_code,
          city: formData.to.city,
          date: formData.to.date ? formData.to.date.toISOString() : null,
          time: formData.to.time,
          flexible_date: formData.is_ticket_booked ? false : formData.to.flexible_date
        },
        airline_name: formData.airline_name,
        flexible_airline: formData.flexible_airline,
        languages_known: formData.languages_known,
        companion_preferences: {
          share_luggage: formData.companion_preferences.share_luggage,
          elderly_assistance: formData.companion_preferences.elderly_assistance,
          general_companionship: formData.companion_preferences.general_companionship,
          checkin_transit_help: formData.companion_preferences.checkin_transit_help,
          preferred_age_group: formData.companion_preferences.preferred_age_group,
          preferred_gender: formData.companion_preferences.preferred_gender,
          notes: formData.companion_preferences.notes
        }
      };

      const updateResponse = await api.put(`/api/v1/travel-companion/update/${id}`, apiData);

      if (updateResponse.status === 200) {
        toast.success('Travel companion saved successfully!');
      }
    } catch (error) {
      console.error('Error updating travel companion:', error);
      toast.error('Failed to save travel companion');
    } finally {
      setSaving(false);
    }
  };

  

  return (
    <div className="min-h-screen bg-white">
      <div className="flex justify-between items-center mb-1 px-4 py-4 bg-white border-b border-gray-200 sticky top-0 z-40">
        <Button
          onClick={() => {
            if (hasUnsavedChanges) {
              setShowUnsavedDialog(true);
            } else {
              router.push('/user/listings/travel-companion?status=active');
            }
          }}
          variant="outline"
          className="flex items-center space-x-2 border-gray-300 text-gray-700 hover:bg-gray-50"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </Button>

        <div className="flex items-center space-x-4">

          <Button
            onClick={() => setActiveTab('preview')}
            className="bg-[#FF4F6E] text-white rounded-full px-6 py-2 font-medium hover:bg-[#ff3d5f] transition-colors"

          >
            <Eye className="w-4 h-4" />

            <span>
              Preview
              {/* {isPublishing ? 'Publishing...' : 'Publish'} */}
            </span>
          </Button>
          <Button
            onClick={handleSubmit}
            className="bg-[#FF4F6E] text-white rounded-full px-6 py-2 font-medium hover:bg-[#ff3d5f] transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>

          </Button>
        </div>
      </div>

      <div className="max-w-7xl">
        <div className="flex flex-col xl:flex-row">
          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white p-4 sm:p-6 space-y-8 sm:space-y-12">

              {/* Basic Information Section */}
              <div className="space-y-4 sm:space-y-6">
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-[#E94E77]/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Users className="w-4 h-4 sm:w-5 sm:h-5 text-[#E94E77]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg sm:text-xl font-semibold text-gray-900">Basic Information</h3>
                    <p className="text-sm text-gray-600 mt-0.5">Tell us about yourself and your travel request</p>
                  </div>
                </div>

                {/* Travel Request Title Field */}
                {/* <div className="space-y-2 ml-0 sm:ml-14">
                    <Label className="text-sm font-medium text-gray-700">
                      Travel Request Title <span className="text-[#E94E77]">*</span>
                    </Label>
                    <Input
                      value={formData.travelcompanion_name}
                      onChange={(e) => handleInputChange('travelcompanion_name', e.target.value)}
                      placeholder="e.g., Looking for travel companion from Delhi to NYC"
                      className="h-11 sm:h-12 border-gray-300 focus:border-[#E94E77] focus:ring-[#E94E77]"
                      required
                    />
                  </div> */}

                {/* Your Name Field */}
                <div className="space-y-2 ml-0 sm:ml-14">
                  <Label className="text-sm font-medium text-gray-700">
                    Your Name <span className="text-[#E94E77]">*</span>
                  </Label>
                  <Input
                    value={formData.passenger_name}
                    onChange={(e) => handleInputChange('passenger_name', e.target.value)}
                    placeholder="Your full name"
                    className="h-11 sm:h-12 border-gray-300 focus:border-[#E94E77] focus:ring-[#E94E77]"
                    required
                  />
                </div>

                {/* Age and Gender Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 ml-0 sm:ml-14">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">
                      Age <span className="text-[#E94E77]">*</span>
                    </Label>
                    <Input
                      type="number"
                      value={formData.age}
                      onChange={(e) => handleInputChange('age', e.target.value)}
                      placeholder="Your age"
                      min="18"
                      max="100"
                      className="h-11 sm:h-12 border-gray-300 focus:border-[#E94E77] focus:ring-[#E94E77]"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">
                      Gender <span className="text-[#E94E77]">*</span>
                    </Label>
                    <Select
                      value={formData.gender || undefined}
                      onValueChange={(value) => handleInputChange('gender', value)}
                    >
                      <SelectTrigger className="h-11 sm:h-12 border-gray-300 focus:border-[#E94E77] focus:ring-[#E94E77] bg-gray-50">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        {genderOptions.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Ticket Booked Checkbox */}
                <div className="flex items-center space-x-2 ml-0 sm:ml-14">
                  <Checkbox
                    id="is_ticket_booked"
                    checked={formData.is_ticket_booked}
                    onCheckedChange={(checked) => handleInputChange('is_ticket_booked', checked)}
                    className="border-gray-400 data-[state=checked]:bg-[#3A86FF] data-[state=checked]:border-[#3A86FF]"
                  />
                  <Label htmlFor="is_ticket_booked" className="text-sm font-medium text-[#3A86FF] cursor-pointer">
                    I have already booked my ticket
                  </Label>
                </div>
              </div>

              {/* Travel Details Section */}
              <div className="space-y-4 sm:space-y-6">
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Plane className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg sm:text-xl font-semibold text-gray-900">Travel Details</h3>
                    <p className="text-sm text-gray-600 mt-0.5">Specify your departure and arrival information</p>
                  </div>
                </div>

                {/* Airline Selection */}
                <div className="ml-0 sm:ml-14 space-y-4">
                  {/* <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 sm:w-6 sm:h-6 bg-[#3A86FF] rounded-full flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-3 h-3 text-white" />
                      </div>
                      <h4 className="text-sm sm:text-base font-medium text-gray-700">Airline Selection</h4>
                    </div> */}

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Preferred Airline</Label>
                      <AirlineSearch
                        value={formData.airline_name}
                        selectedAirlineData={{
                          airline_name: formData.airline_name
                        }}
                        onChange={(airlineName, airlineData) => handleInputChange('airline_name', airlineName)}
                        placeholder="Search for airlines"
                        className="focus-within:border-[#3A86FF]"
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="flexible_airline"
                      checked={formData.flexible_airline}
                      onCheckedChange={(checked) => handleInputChange('flexible_airline', checked)}
                      className="border-gray-400 data-[state=checked]:bg-[#8E44AD] data-[state=checked]:border-[#8E44AD]"
                    />
                    <Label htmlFor="flexible_airline" className="text-sm font-medium text-[#8E44AD] cursor-pointer">
                      I'm flexible with airline choice
                    </Label>
                  </div>
                </div>

                {/* Departure Details */}
                <div className="ml-0 sm:ml-14 space-y-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 sm:w-6 sm:h-6 bg-[#82C43C] rounded-full flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-3 h-3 text-white" />
                    </div>
                    <h4 className="text-sm sm:text-base font-medium text-gray-700">Departure Details</h4>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-1">
                        <Label className="text-sm font-medium text-gray-700">From Airport</Label>
                        <span className="text-[#E94E77] text-sm">*</span>
                      </div>
                      <AirportSearch
                        value={formData.from.airport_code}
                        selectedAirportData={{
                          airport_code: formData.from.airport_code,
                          airport_name: formData.from.airport_name,
                          city: formData.from.city
                        }}
                        onChange={(airportCode, airportData) => handleAirportChange('from', airportCode, airportData)}
                        placeholder="Search departure airport"
                        className="focus-within:border-[#82C43C]"
                        disabledAirports={formData.to.airport_code ? [formData.to.airport_code] : []}
                        errorMessage={airportError.from}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Departure Date</Label>
                      <DatePicker
                        value={formData.from.date}
                        onChange={(date) => handleInputChange('from.date', date)}
                        placeholder="Select departure date"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Departure Time</Label>
                      <TimePicker
                        value={formData.from.time}
                        onChange={(time) => handleInputChange('from.time', time)}
                        placeholder="Select departure time"
                        selectedDate={formData.from.date}
                      />
                    </div>
                  </div>

                  {!formData.is_ticket_booked && (
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="from_flexible_date"
                        checked={formData.from.flexible_date}
                        onCheckedChange={(checked) => handleInputChange('from.flexible_date', checked)}
                        className="border-gray-400 data-[state=checked]:bg-gray-600 data-[state=checked]:border-gray-600"
                      />
                      <Label htmlFor="from_flexible_date" className="text-sm font-medium text-gray-600 cursor-pointer">
                        Flexible dates
                      </Label>
                    </div>
                  )}
                </div>

                {/* Arrival Details */}
                <div className="ml-0 sm:ml-14 space-y-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 sm:w-6 sm:h-6 bg-[#E94E77] rounded-full flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-3 h-3 text-white" />
                    </div>
                    <h4 className="text-sm sm:text-base font-medium text-gray-700">Arrival Details</h4>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-1">
                        <Label className="text-sm font-medium text-gray-700">To Airport</Label>
                        <span className="text-[#E94E77] text-sm">*</span>
                      </div>
                      <AirportSearch
                        value={formData.to.airport_code}
                        selectedAirportData={{
                          airport_code: formData.to.airport_code,
                          airport_name: formData.to.airport_name,
                          city: formData.to.city
                        }}
                        onChange={(airportCode, airportData) => handleAirportChange('to', airportCode, airportData)}
                        placeholder="Search arrival airport"
                        className="focus-within:border-[#E94E77]"
                        disabledAirports={formData.from.airport_code ? [formData.from.airport_code] : []}
                        errorMessage={airportError.to}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Arrival Date</Label>
                      <DatePicker
                        value={formData.to.date}
                        onChange={(date) => handleInputChange('to.date', date)}
                        placeholder="Select arrival date"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Arrival Time</Label>
                      <TimePicker
                        value={formData.to.time}
                        onChange={(time) => handleInputChange('to.time', time)}
                        placeholder="Select arrival time"
                        selectedDate={formData.to.date}
                      />
                    </div>
                  </div>

                  {!formData.is_ticket_booked && (
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="to_flexible_date"
                        checked={formData.to.flexible_date}
                        onCheckedChange={(checked) => handleInputChange('to.flexible_date', checked)}
                        className="border-gray-400 data-[state=checked]:bg-gray-600 data-[state=checked]:border-gray-600"
                      />
                      <Label htmlFor="to_flexible_date" className="text-sm font-medium text-gray-600 cursor-pointer">
                        Flexible dates
                      </Label>
                    </div>
                  )}
                </div>
              </div>

              {/* Companion Preferences Section */}
              <div className="space-y-4 sm:space-y-6">
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Users className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg sm:text-xl font-semibold text-gray-900">Companion Preferences</h3>
                    <p className="text-sm text-gray-600 mt-0.5">Describe your ideal travel companion</p>
                  </div>
                </div>

                {/* Services Needed */}
                <div className="ml-0 sm:ml-14">
                  <div className="bg-purple-50 p-4 sm:p-5 rounded-lg space-y-4">
                    <Label className="text-sm sm:text-base font-medium text-purple-900">
                      What kind of travel companion are you looking for?
                    </Label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div className="flex items-center space-x-2 bg-white p-3 sm:p-4 rounded-lg border border-gray-200">
                        <Checkbox
                          id="share_luggage"
                          checked={formData.companion_preferences.share_luggage}
                          onCheckedChange={(checked) => handlePreferenceChange('share_luggage', checked)}
                          className="border-gray-400 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                        />
                        <Label htmlFor="share_luggage" className="text-sm font-medium text-gray-700 cursor-pointer">
                          Someone to share luggage space
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2 bg-white p-3 sm:p-4 rounded-lg border border-gray-200">
                        <Checkbox
                          id="elderly_assistance"
                          checked={formData.companion_preferences.elderly_assistance}
                          onCheckedChange={(checked) => handlePreferenceChange('elderly_assistance', checked)}
                          className="border-gray-400 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                        />
                        <Label htmlFor="elderly_assistance" className="text-sm font-medium text-gray-700 cursor-pointer">
                          Elderly assistance
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2 bg-white p-3 sm:p-4 rounded-lg border border-gray-200">
                        <Checkbox
                          id="general_companionship"
                          checked={formData.companion_preferences.general_companionship}
                          onCheckedChange={(checked) => handlePreferenceChange('general_companionship', checked)}
                          className="border-gray-400 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                        />
                        <Label htmlFor="general_companionship" className="text-sm font-medium text-gray-700 cursor-pointer">
                          General companionship
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2 bg-white p-3 sm:p-4 rounded-lg border border-gray-200">
                        <Checkbox
                          id="checkin_transit_help"
                          checked={formData.companion_preferences.checkin_transit_help}
                          onCheckedChange={(checked) => handlePreferenceChange('checkin_transit_help', checked)}
                          className="border-gray-400 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                        />
                        <Label htmlFor="checkin_transit_help" className="text-sm font-medium text-gray-700 cursor-pointer">
                          Help with check-in/transit
                        </Label>
                      </div>
                    </div>
                  </div>

                  {/* Age and Gender Preferences */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mt-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Preferred Age Group</Label>
                      <Select
                        value={formData.companion_preferences.preferred_age_group || undefined}
                        onValueChange={(value) => handlePreferenceChange('preferred_age_group', value)}
                      >
                        <SelectTrigger className="h-11 sm:h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 bg-gray-50">
                          <SelectValue placeholder="Select age group" />
                        </SelectTrigger>
                        <SelectContent>
                          {ageGroupOptions.map(option => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Preferred Gender</Label>
                      <Select
                        value={formData.companion_preferences.preferred_gender || undefined}
                        onValueChange={(value) => handlePreferenceChange('preferred_gender', value)}
                      >
                        <SelectTrigger className="h-11 sm:h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 bg-gray-50">
                          <SelectValue placeholder="Select preferred gender" />
                        </SelectTrigger>
                        <SelectContent>
                          {preferredGenderOptions.map(option => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Additional Notes */}
                  <div className="space-y-2 mt-4">
                    <Label className="text-sm font-medium text-gray-700">Additional Notes</Label>
                    <Textarea
                      value={formData.companion_preferences.notes}
                      onChange={(e) => handlePreferenceChange('notes', e.target.value)}
                      placeholder="Any additional information about your travel plans or companion preferences..."
                      rows={4}
                      className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop Button - Mobile and Desktop Responsive */}
          <div className="w-full xl:w-80 space-y-6 pt-1 block">
            {/* Action Buttons Section */}
            <div className="p-4 space-y-3">
              {/* Post Button - Only enabled for draft status */}
              <button
                onClick={handlePostClick}
                disabled={travelCompanionData?.status !== 'draft'}
                className={`flex items-center justify-between w-full px-4 py-3 rounded-lg transition-colors ${travelCompanionData?.status === 'draft'
                    ? 'bg-[#FF4F6E] text-white hover:bg-[#e8455f]'
                    : 'bg-gray-400 text-gray-200 cursor-not-allowed'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <Send className="w-5 h-5" />
                  <div className="text-left">
                    <span className="font-medium block">Post</span>
                    <span className="text-red-100 text-xs">Publish now</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-red-100 text-xs">Posts</span>
                  <p className="text-white font-bold">{stats.wallet_summary?.services?.companion?.post?.total}</p>
                </div>
              </button>

              {/* Boost Button */}
              <button
                onClick={handleBoostClick}
                disabled={isBoosting || travelCompanionData?.status !== 'active'}
                className={`flex items-center justify-between w-full px-4 py-3 rounded-lg transition-colors ${travelCompanionData?.status === 'active' && !isBoosting
                    ? 'bg-[#FFD700] text-gray-900 hover:bg-[#FFC700]'
                    : 'bg-gray-400 text-gray-200 cursor-not-allowed'
                  }`}
              >
                <div className="flex items-center gap-3">
                  {isBoosting ? (
                    <div className="w-5 h-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Zap className="w-5 h-5 text-gray-900" />
                  )}
                  <div className="text-left">
                    <span className="font-medium block text-gray-900">{isBoosting ? 'Boosting...' : 'Boost Post'}</span>
                    <span className="text-gray-700 text-xs">24h visibility</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-gray-700 text-xs">Boosts</span>
                  <p className="text-gray-900 font-bold">{stats.wallet_summary?.services?.companion?.boost?.total || 0}</p>
                </div>
              </button>

              {/* Extend Button */}
              <button
                onClick={handleExtendClick}
                disabled={isExtending || !['active', 'expired'].includes(travelCompanionData?.status)}
                className={`flex items-center justify-between w-full px-4 py-3 rounded-lg transition-colors ${['active', 'expired'].includes(travelCompanionData?.status) && !isExtending
                    ? 'bg-[#32CD32] text-white hover:bg-[#2BB82B]'
                    : 'bg-gray-400 text-gray-200 cursor-not-allowed'
                  }`}
              >
                <div className="flex items-center gap-3">
                  {isExtending ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Clock className="w-5 h-5" />
                  )}
                  <div className="text-left">
                    <span className="font-medium block">{isExtending ? 'Extending...' : 'Extend Post'}</span>
                    <span className="text-green-100 text-xs">30 more days</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-green-100 text-xs">Extensions</span>
                  <p className="text-white font-bold">{stats.wallet_summary?.services?.companion?.extension?.total || 0}</p>
                </div>
              </button>
            </div>

            {/* Tips Card */}
            <div className="bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-[#8E44AD] p-4 flex items-center space-x-2">
                <Lightbulb className="w-5 h-5 text-white" />
                <h4 className="text-white font-medium">Tips For Better Matches</h4>
              </div>
              <div className="p-4 space-y-3">
                <div className="flex items-start space-x-2">
                  <div className="w-1.5 h-3.5 bg-[#8E44AD] rounded-full mt-1 flex-shrink-0"></div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Complete all your profile details to increase trust
                  </p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-1.5 h-3.5 bg-[#8E44AD] rounded-full mt-1 flex-shrink-0"></div>
                  <p className="text-sm text-gray-600">
                    Add a clear description of your travel plans
                  </p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-1.5 h-3.5 bg-[#8E44AD] rounded-full mt-1 flex-shrink-0"></div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Respond quickly to messages for better engagement
                  </p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-1.5 h-3.5 bg-[#8E44AD] rounded-full mt-1 flex-shrink-0"></div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Be specific about your companion preferences
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <UnsavedChangesDialog
        open={showUnsavedDialog}
        onOpenChange={setShowUnsavedDialog}
        onDiscard={handleDiscardAndLeave}
      />

      {/* PostBuy Multi-Step Modal */}
      {showPostBuy && (
        <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm">
          <div className="w-full h-full bg-white overflow-hidden">
            <PostBuyMultiStep
              onProceed={handlePostBuyProceed}
              onClose={handlePostBuyClose}
              onBack={handlePostBuyBack}
              startFromBoost={startFromBoost}
              serviceType="companion"
              initialType={initialType}
              fullScreen={true}
              onTermsClick={() => router.push('/terms-and-conditions')}
              propertyId={id}
            />
          </div>
        </div>
      )}
    </div>
  );
}