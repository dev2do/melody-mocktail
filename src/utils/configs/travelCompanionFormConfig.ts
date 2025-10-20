export interface FormFieldConfig {
  label: string;
  name: string;
  component: 'input' | 'select' | 'searchable-select' | 'airport-search' | 'airline-search' | 'checkbox' | 'textarea' | 'datepicker' | 'timepicker' | 'shadcn-select' | 'calendar-datetime' | 'shadcn-datepicker' | 'shadcn-timepicker' | 'datetime-picker' | 'multi-select';
  type?: string;
  required: boolean;
  validation?: {
    min?: number;
    max?: number;
    minDate?: string;
    pattern?: string;
    message?: string;
  };
  options?: Array<{ value: string | number; label: string }>;
  placeholder?: string;
  dependsOn?: string;
  section?: string;
  rows?: number;
  columnSpan?: 'full' | 'half';
  // API configuration for searchable selects
  apiEndpoint?: string;
  searchKey?: string;
  valueKey?: string;
  labelKey?: string;
  // Row configuration
  rowConfig?: {
    fieldsPerRow?: number; // 1 = full width, 2 = two fields per row, etc.
    startNewRow?: boolean; // Force this field to start a new row
    endRow?: boolean; // Force this field to end the current row
  };
  // Visual styling
  icon?: string; // Lucide icon name for section headers
  iconColor?: string; // Color for section icons
  focusColor?: string; // Custom focus color
  // Validation dependencies
  disabledWhen?: string; // Field name that disables this field
  errorMessage?: string; // Custom error message
}

export interface FormSectionConfig {
  key: string;
  title: string;
  description?: string;
  icon?: string; // Lucide icon name
  iconColor?: string; // Icon color
  iconBgColor?: string; // Icon background color
  rowConfig?: {
    fieldsPerRow?: number; // Default fields per row for this section
  };
}

export const travelCompanionFormConfig: FormFieldConfig[] = [
  {
    label: "Passenger Name",
    name: "passenger_name",
    component: "input",
    type: "text",
    required: true,
    placeholder: "Enter your full name",
    section: "basic-info",
    rowConfig: {
      fieldsPerRow: 1 // Full width
    }
  },
  {
    label: "Age",
    name: "age",
    component: "input",
    type: "number",
    required: true,
    validation: {
      min: 1,
      max: 100,
      message: "Age must be between 18 and 100"
    },
    placeholder: "Enter your age",
    section: "basic-info",
    rowConfig: {
      fieldsPerRow: 2, // Two fields per row
      startNewRow: true // Start a new row with this field
    }
  },
  {
    label: "Gender",
    name: "gender",
    component: "shadcn-select",
    required: true,
    options: [
      { value: "male", label: "Male" },
      { value: "female", label: "Female" },
      { value: "no_preference", label: "No Preference" },
    ],
    section: "basic-info",
    rowConfig: {
      fieldsPerRow: 2 // Continue in the same row
    }
  },
  {
    label: "I have already booked my ticket",
    name: "is_ticket_booked",
    component: "checkbox",
    required: false,
    section: "basic-info",
    rowConfig: {
      fieldsPerRow: 1 // Full width
    }
  },

  // Flight Information
  {
    label: "Preferred Airline",
    name: "airline_name",
    component: "airline-search",
    required: false,
    placeholder: "Search for airlines",
    section: "travel-details",
    rowConfig: {
      fieldsPerRow: 2 // Full width
    }
  },
  {
    label: "I'm flexible with airline choice",
    name: "flexible_airline",
    component: "checkbox",
    required: false,
    dependsOn: "is_ticket_booked",
    section: "travel-details",
    rowConfig: {
      fieldsPerRow: 1, // Full width
      startNewRow: true
    }
  },
  // From Location
  {
    label: "From Airport",
    name: "from",
    component: "airport-search",
    required: true,
    placeholder: "Search departure airport",
    section: "travel-details",
    disabledWhen: "to",
    rowConfig: {
      fieldsPerRow: 2, // Full width
      startNewRow: true // Start new row for location fields
    }
  },
  {
    label: "From - Date & Time",
    name: "from.datetime",
    component: "datetime-picker",
    required: true,
    validation: {
      minDate: "today",
      message: "Date cannot be in the past"
    },
    placeholder: "Select departure date & time",
    section: "travel-details",
    rowConfig: {
      fieldsPerRow: 2,
      // startNewRow: true
    }
  },
  {
    label: "Flexible Dates",
    name: "from.flexible_date",
    component: "checkbox",
    required: false,
    dependsOn: "is_ticket_booked",
    section: "travel-details"
  },

  // To Location
  {
    label: "To Airport",
    name: "to",
    component: "airport-search",
    required: true,
    placeholder: "Search arrival airport",
    section: "travel-details",
    disabledWhen: "from",
    rowConfig: {
      fieldsPerRow: 2, // Full width
      startNewRow: true // Start new row for location fields
    }
  },
  {
    label: "To - Date & Time",
    name: "to.datetime",
    component: "datetime-picker",
    required: true,
    validation: {
      minDate: "today",
      message: "Date cannot be in the past"
    },
    placeholder: "Select arrival date & time",
    section: "travel-details",
    rowConfig: {
      fieldsPerRow: 2,
      // startNewRow: true
    }
  },
  {
    label: "Flexible Dates",
    name: "to.flexible_date",
    component: "checkbox",
    required: false,
    dependsOn: "is_ticket_booked",
    section: "travel-details"
  },
  // Companion Preferences
  {
    label: "Share Luggage",
    name: "companion_preferences.share_luggage",
    component: "checkbox",
    required: false,
    section: "preferences",
    rowConfig: {
      fieldsPerRow: 2,
      startNewRow: true
    }
  },
  {
    label: "Elderly Assistance",
    name: "companion_preferences.elderly_assistance",
    component: "checkbox",
    required: false,
    section: "preferences",
    rowConfig: {
      fieldsPerRow: 2
    }
  },
  {
    label: "General Companionship",
    name: "companion_preferences.general_companionship",
    component: "checkbox",
    required: false,
    section: "preferences",
    rowConfig: {
      fieldsPerRow: 2,
      startNewRow: true
    }
  },
  {
    label: "Check-in & Transit Help",
    name: "companion_preferences.checkin_transit_help",
    component: "checkbox",
    required: false,
    section: "preferences",
    rowConfig: {
      fieldsPerRow: 2
    }
  },
  {
    label: "Preferred Age Group",
    name: "companion_preferences.preferred_age_group",
    component: "shadcn-select",
    required: false,
    options: [
      { value: '18-25', label: '18-25 years' },
      { value: '25-35', label: '25-35 years' },
      { value: '26-35', label: '26-35 years' },
      { value: '35-45', label: '35-45 years' },
      { value: '45-55', label: '45-55 years' },
      { value: '55+', label: '55+ years' }
    ],
    section: "preferences",
    rowConfig: {
      fieldsPerRow: 2,
      startNewRow: true
    }
  },
  {
    label: "Preferred Gender",
    name: "companion_preferences.preferred_gender",
    component: "shadcn-select",
    required: false,
    options: [
      { value: 'male', label: 'Male' },
      { value: 'female', label: 'Female' },
      { value: 'no_preference', label: 'No Preference' }
    ],
    section: "preferences",
    rowConfig: {
      fieldsPerRow: 2
    }
  },
   {
    label: "Preferred Languages",
    name: "languages_known",
    component: "multi-select",
    required: false,
    placeholder: "Select preferred languages...",
    options: [
      { value: 'English', label: 'English' },
      { value: 'Hindi', label: 'Hindi' },
      { value: 'Telugu', label: 'Telugu' },
      { value: 'Tamil', label: 'Tamil' },
      { value: 'Bengali', label: 'Bengali' },
      { value: 'Marathi', label: 'Marathi' },
      { value: 'Gujarati', label: 'Gujarati' },
      { value: 'Kannada', label: 'Kannada' },
      { value: 'Malayalam', label: 'Malayalam' },
      { value: 'Punjabi', label: 'Punjabi' },
      { value: 'other', label: 'Other' },
      { value: 'no_preference', label: 'No Preference' }

    ],
    section: "preferences",
    rowConfig: {
      fieldsPerRow: 2
    }
  },
  {
    label: "Additional Notes",
    name: "companion_preferences.notes",
    component: "textarea",
    required: false,
    placeholder: "Any additional preferences or notes...",
    section: "preferences",
    rows: 4,
    columnSpan: "full",
    rowConfig: {
      fieldsPerRow: 1 // Full width
    }
  }
];

export const formSections: FormSectionConfig[] = [
  {
    key: "basic-info",
    title: "Basic Information",
    description: "Tell us about yourself and your travel request",
    icon: "Users",
    iconColor: "#E94E77",
    iconBgColor: "#E94E77/10",
    rowConfig: { fieldsPerRow: 2 }
  },
  {
    key: "travel-details",
    title: "Travel Details",
    description: "Specify your departure and arrival information",
    icon: "Plane",
    iconColor: "#22C55E",
    iconBgColor: "green-100",
    rowConfig: { fieldsPerRow: 2 }
  },
  {
    key: "preferences",
    title: "Companion Preferences",
    description: "Describe your ideal travel companion",
    icon: "Users",
    iconColor: "#8B5CF6",
    iconBgColor: "purple-100",
    rowConfig: { fieldsPerRow: 2 }
  }
];
export const steps = [
  {
    id: 'basic-info',
    label: 'Basic Information',
    requiredKeys: ['travelcompanion_name', 'passenger_name', 'age', 'gender']
  },
  {
    id: 'travel-details',
    label: 'Travel Details',
    requiredKeys: ['from.city', 'from.airport_code', 'from.datetime', 'to.city', 'to.airport_code', 'to.datetime']
  },
  {
    id: 'preferences',
    label: 'Companion Preferences',
    requiredKeys: ['companion_preferences.preferred_age_group', 'companion_preferences.preferred_gender']
  }
]