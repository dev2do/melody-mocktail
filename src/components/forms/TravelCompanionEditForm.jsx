import React, { useState, useEffect } from 'react';
import { Stepper } from '@/components/ui/stepper';
import ConfigurableFormRenderer from './ConfigurableFormRenderer';
import { travelCompanionFormConfig, formSections } from '@/utils/configs/travelCompanionFormConfig';

const TravelCompanionEditForm = ({ 
  initialData = {}, 
  onFormDataChange,
  onSubmit,
  showStepper = true,
  stepperProps = {},
  className = ''
}) => {
  const [formData, setFormData] = useState({
    travelcompanion_name: '',
    age: '',
    gender: '',
    passenger_name: '',
    is_ticket_booked: false,
    from: {
      airport_code: '',
      airport_name: '',
      city: '',
      date: null,
      time: '',
      flexible_date: false
    },
    to: {
      airport_code: '',
      airport_name: '',
      city: '',
      date: null,
      time: '',
      flexible_date: false
    },
    airline_name: '',
    flexible_airline: false,
    languages_known: '',
    companion_preferences: {
      share_luggage: false,
      elderly_assistance: false,
      general_companionship: false,
      checkin_transit_help: false,
      preferred_age_group: '',
      preferred_gender: '',
      notes: ''
    }
  });

  const [activeStep, setActiveStep] = useState('basic-info');

  // Update form data when initialData changes
  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      setFormData(prevData => ({ ...prevData, ...initialData }));
    }
  }, [initialData]);

  // Notify parent component of form data changes
  useEffect(() => {
    if (onFormDataChange) {
      onFormDataChange(formData);
    }
  }, [formData, onFormDataChange]);

  const handleFormDataChange = (newFormData) => {
    setFormData(newFormData);
  };

  const handleStepChange = (stepId) => {
    setActiveStep(stepId);
  };

  // Create steps for stepper from sections
  const steps = formSections.map(section => ({
    id: section.key,
    label: section.title,
    requiredKeys: getRequiredFieldsForSection(section.key)
  }));

  function getRequiredFieldsForSection(sectionKey) {
    return travelCompanionFormConfig
      .filter(field => field.section === sectionKey && field.required)
      .map(field => field.name);
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      // Transform data to API format
      const apiData = {
        travelcompanion_name: formData.travelcompanion_name,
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
      onSubmit(apiData);
    }
  };

  return (
    <div className={className}>
      {showStepper && (
        <div className="sticky top-15 z-40 bg-white py-3 mb-6">
          <Stepper
            steps={steps}
            activeStep={activeStep}
            onStepChange={handleStepChange}
            themeColor='#ff4f6e'
            formValues={formData}
            showConnector={true}
            {...stepperProps}
          />
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <ConfigurableFormRenderer
          config={travelCompanionFormConfig}
          sections={formSections}
          formData={formData}
          onFormDataChange={handleFormDataChange}
          layout={showStepper ? "stepper" : "single"}
          columnLayout="two-column"
          showSectionTitles={!showStepper}
        />
      </form>
    </div>
  );
};

export default TravelCompanionEditForm;