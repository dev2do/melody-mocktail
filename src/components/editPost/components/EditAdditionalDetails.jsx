'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

const options = [
  { value: 'allowed', label: 'Allowed' },
  { value: 'not_allowed', label: 'Not Allowed' },
];

const furnishedOptions = [
  { value: 'fully_furnished', label: 'Fully' },
  { value: 'partly_furnished', label: 'Partly' },
  { value: 'not_furnished', label: 'No' }
];

const SCREENING_QUESTIONS = [
  'Do you have a stable monthly income?',
  'How long do you intend to stay?',
  'Are you a student or working professional?',
  'Do you smoke?',
  'Are you comfortable with background checks?',
  'When do you plan to move in?',
  'How many people will be living in the property?',
  'Do you have any pets?',
  'Do you have references from previous landlords?',
  'Do you have any special requirements?'
];

export default function EditAdditionalDetails({ formData, updateFormData }) {
  const [petAllowed, setPetAllowed] = useState(formData?.preferences?.pet_policy || '');
  const [smokingAllowed, setSmokingAllowed] = useState(formData?.preferences?.smoking || '');
  const [drinkingAllowed, setDrinkingAllowed] = useState(formData?.preferences?.drinking || '');
  const [furnished, setFurnished] = useState(formData?.preferences?.furnished || '');
  const [selectedQuestions, setSelectedQuestions] = useState(formData?.tenant_questions || []);

  useEffect(() => {
    setPetAllowed(formData?.preferences?.pet_policy || '');
    setSmokingAllowed(formData?.preferences?.smoking || '');
    setDrinkingAllowed(formData?.preferences?.drinking || '');
    setFurnished(formData?.preferences?.furnished || '');
    setSelectedQuestions(formData?.tenant_questions || []);
  }, [formData]);

  const handlePetAllowedChange = (value) => {
    const displayValue = value === 'allowed' ? 'allowed' : 'not_allowed';
    setPetAllowed(displayValue);
    updateFormData({
      preferences: {
        ...formData?.preferences,
        pet_policy: displayValue
      }
    });
  };

  const handleSmokingAllowedChange = (value) => {
    const displayValue = value === 'allowed' ? 'allowed' : 'not_allowed';
    setSmokingAllowed(displayValue);
    updateFormData({
      preferences: {
        ...formData?.preferences,
        smoking: displayValue
      }
    });
  };

  const handleDrinkingAllowedChange = (value) => {
    const displayValue = value === 'allowed' ? 'allowed' : 'not_allowed';
    setDrinkingAllowed(displayValue);
    updateFormData({
      preferences: {
        ...formData?.preferences,
        drinking: displayValue
      }
    });
  };
  const handleFurnishedChange = (value) => {
    setFurnished(value);
    updateFormData({
      preferences: {
        ...formData?.preferences,
        furnished: value
      }
    });
  };

  const handleQuestionToggle = (question) => {
    if (selectedQuestions.length >= 5 && !selectedQuestions.includes(question)) {
      return; // Don't allow more than 5 selections
    }

    const updated = selectedQuestions.includes(question)
      ? selectedQuestions.filter(q => q !== question)
      : [...selectedQuestions, question];

    setSelectedQuestions(updated);
    updateFormData({ tenant_questions: updated });
  };

  const SelectionCard = ({ title, options, selectedValue, onChange, required = false }) => (
    <div className=" flex flex-col" style={{ gap: '14px', }}>
      <div className="flex items-center" style={{ minHeight: '20px' }}>
        <span className="text-black text-base font-medium" style={{ fontSize: '16px', lineHeight: '24px' }}>
          {title}
        </span>
        {required && <span className="text-red-500 ml-1">*</span>}
      </div>
      <div className="flex" style={{ gap: '8px' }}>
        {options.map((option) => (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex-1 border rounded-lg text-center text-sm transition-all flex items-center justify-center',
              selectedValue === option.value
                ? 'bg-[#FFF5F7] border-[#FF6B85] text-black'
                : 'bg-white border-gray-300 text-black hover:border-gray-400'
            )}
            style={{
              padding: selectedValue === option.value ? '11.5px 4px 10.5px' : '13px 4px',
              minHeight: '42px',
              lineHeight: '20px',
              color: selectedValue === option.value ? '#FF6B85' : '#000'
            }}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <div>
      {/* Header */}
      <div>
        <h1 className="text-lg font-semibold text-gray-900 mb-6">Property Policies</h1>
      </div>

      {/* Policy Cards */}
      <div className="space-y-4">
        {/* First Row - Pet and Smoking */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectionCard
            title="Pet Allowed"
            options={options}
            selectedValue={petAllowed}
            onChange={handlePetAllowedChange}
          />
          <SelectionCard
            title="Smoking Allowed"
            options={options}
            selectedValue={smokingAllowed}
            onChange={handleSmokingAllowedChange}
          />
        </div>

        {/* Second Row - Drinking */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectionCard
            title="Drinking Allowed"
            options={options}
            selectedValue={drinkingAllowed}
            onChange={handleDrinkingAllowedChange}
          />
          <div >
            <SelectionCard
              title="Furnished status"
              options={furnishedOptions}
              selectedValue={furnished}
              onChange={handleFurnishedChange}
            />
          </div> {/* Spacer for alignment */}
        </div>
      </div>

      {/* Tenant Screening Questions Section */}
      <div className="space-y-4 pt-6">
        <h2 className="text-base font-medium text-black">Questions for Potential Renters</h2>
        <p className="text-sm text-gray-500">
          Select up to 5 questions ({selectedQuestions.length}/5 selected)
        </p>

        {/* Two Column Layout for Questions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - First 5 questions */}
          <div className="space-y-4">
            {SCREENING_QUESTIONS.slice(0, 5).map((question, index) => {
              const questionKey = `question_${index}`;
              return (
                <div
                  key={questionKey}
                  className="flex items-center space-x-3 group cursor-pointer"
                  onClick={() => handleQuestionToggle(question)}
                >
                  <Checkbox
                    id={questionKey}
                    checked={selectedQuestions.includes(question) || false}
                    onCheckedChange={(checked) => handleQuestionToggle(question)}
                    className={cn(
                      "w-5 h-5 rounded-md border-2 transition-all duration-200",
                      selectedQuestions.includes(question)
                        ? "border-[#FF6B85] bg-[#FF6B85] data-[state=checked]:bg-[#FF6B85] data-[state=checked]:border-[#FF6B85]"
                        : "border-gray-300 bg-white hover:border-[#FF6B85]/50"
                    )}
                  />
                  <Label
                    htmlFor={questionKey}
                    className="cursor-pointer transition-colors duration-200 flex-1"
                    style={{
                      color: '#374151',
                      fontSize: '14px',
                      fontStyle: 'normal',
                      fontWeight: 400,
                      lineHeight: '21px'
                    }}
                  >
                    {question}
                  </Label>
                </div>
              );
            })}
          </div>

          {/* Right Column - Last 5 questions */}
          <div className="space-y-4">
            {SCREENING_QUESTIONS.slice(5, 10).map((question, index) => {
              const questionKey = `question_${index + 5}`;
              return (
                <div
                  key={questionKey}
                  className="flex items-center space-x-3 group cursor-pointer"
                  onClick={() => handleQuestionToggle(question)}
                >
                  <Checkbox
                    id={questionKey}
                    checked={selectedQuestions.includes(question) || false}
                    onCheckedChange={(checked) => handleQuestionToggle(question)}
                    className={cn(
                      "w-5 h-5 rounded-md border-2 transition-all duration-200",
                      selectedQuestions.includes(question)
                        ? "border-[#FF6B85] bg-[#FF6B85] data-[state=checked]:bg-[#FF6B85] data-[state=checked]:border-[#FF6B85]"
                        : "border-gray-300 bg-white hover:border-[#FF6B85]/50"
                    )}
                  />
                  <Label
                    htmlFor={questionKey}
                    className="cursor-pointer transition-colors duration-200 flex-1"
                    style={{
                      color: '#374151',
                      fontSize: '14px',
                      fontStyle: 'normal',
                      fontWeight: 400,
                      lineHeight: '21px'
                    }}
                  >
                    {question}
                  </Label>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}