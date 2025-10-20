import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import SearchableSelect from '@/components/ui/searchable-select';
import AirportSearch from '@/components/ui/airport-search';
import AirlineSearch from '@/components/ui/airline-search';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import DatePicker from '@/components/ui/date-picker';
import TimePicker from '@/components/ui/time-picker';
import { StepSection } from '@/components/ui/stepper';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CalendarDateTime } from '@/components/ui/calendar-date-time';
import { ShadcnDatePicker } from '@/components/ui/shadcn-date-picker';
import { ShadcnTimePicker } from '@/components/ui/shadcn-time-picker';
import { DateTimePicker } from '@/components/ui/date-time-picker';
import { MultiSelect } from '@/components/ui/multi-select';

const ConfigurableFormRenderer = ({ 
  config, 
  sections, 
  formData, 
  onFormDataChange, 
  layout = 'single', // 'single' | 'two-column' | 'stepper'
  showSectionTitles = true,
  className = ''
}) => {
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const getNestedValue = (obj, path) => {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  };

  const setNestedValue = (obj, path, value) => {
    const keys = path.split('.');
    const lastKey = keys.pop();
    
    // Create a deep copy of the object
    const newObj = JSON.parse(JSON.stringify(obj));
    
    const target = keys.reduce((current, key) => {
      if (!current[key]) current[key] = {};
      return current[key];
    }, newObj);
    
    target[lastKey] = value;
    
    return newObj;
  };

  const validateField = (field, value) => {
    const { validation, required } = field;
    
    if (required && (!value || value === '')) {
      return `${field.label} is required`;
    }

    if (validation) {
      if (validation.min !== undefined && value < validation.min) {
        return validation.message || `${field.label} must be at least ${validation.min}`;
      }
      if (validation.max !== undefined && value > validation.max) {
        return validation.message || `${field.label} must be at most ${validation.max}`;
      }
      if (validation.pattern && value && !new RegExp(validation.pattern).test(value)) {
        return validation.message || `${field.label} format is invalid`;
      }
      if (validation.minDate === 'today' && value && new Date(value) < new Date().setHours(0, 0, 0, 0)) {
        return validation.message || `${field.label} cannot be in the past`;
      }
    }

    return null;
  };

  const handleFieldChange = (field, value) => {
    // Handle number input validation
    if (field.type === 'number') {
      // Convert to number and validate
      const numValue = parseFloat(value);
      
      // Prevent negative values and zero based on field validation
      if (field.validation?.min !== undefined && numValue < field.validation.min) {
        if (value === '' || value === null) {
          // Allow empty string for clearing the field
        } else {
          return; // Don't update if below minimum
        }
      }
      
      // Prevent negative values for number inputs without specific validation
      if (!field.validation?.min && numValue < 0) {
        if (value === '' || value === null) {
          // Allow empty string for clearing the field
        } else {
          return; // Don't update if negative
        }
      }
    }
    
    const updatedFormData = setNestedValue(formData, field.name, value);

    // Special handling for is_ticket_booked checkbox
    if (field.name === 'is_ticket_booked' && value === true) {
      // When ticket is booked, automatically set all flexible options to false
      let finalFormData = updatedFormData;

      // Set flexible_airline to false
      if (finalFormData.flexible_airline) {
        finalFormData = setNestedValue(finalFormData, 'flexible_airline', false);
      }

      // Set from.flexible_date to false
      if (finalFormData.from?.flexible_date) {
        finalFormData = setNestedValue(finalFormData, 'from.flexible_date', false);
      }

      // Set to.flexible_date to false
      if (finalFormData.to?.flexible_date) {
        finalFormData = setNestedValue(finalFormData, 'to.flexible_date', false);
      }

      onFormDataChange(finalFormData);
    } else {
      onFormDataChange(updatedFormData);
    }

    // Mark field as touched
    setTouched(prev => ({ ...prev, [field.name]: true }));

    // Validate field
    const error = validateField(field, value);
    setErrors(prev => ({
      ...prev,
      [field.name]: error
    }));
  };

  const shouldShowField = (field) => {
    if (!field.dependsOn) return true;

    const dependentValue = getNestedValue(formData, field.dependsOn);

    // If depends on is_ticket_booked, show flexible_date and flexible_airline only when ticket is NOT booked
    if (field.dependsOn === 'is_ticket_booked' && (field.name.includes('flexible_date') || field.name.includes('flexible_airline'))) {
      return !dependentValue;
    }

    return true;
  };

  const renderField = (field) => {
    const value = getNestedValue(formData, field.name);
    const error = errors[field.name];
    const isTouched = touched[field.name];

    if (!shouldShowField(field)) return null;

    const fieldId = field.name.replace(/\./g, '_');

    switch (field.component) {
      case 'input':
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={fieldId} className={`block text-sm font-medium ${field.required ? "after:content-['*'] after:text-red-500" : ""}`}>
              {field.label}
            </Label>
            <Input
              id={fieldId}
              type={field.type || 'text'}
              value={value || ''}
              onChange={(e) => handleFieldChange(field, e.target.value)}
              onWheel={field.type === 'number' ? (e) => e.target.blur() : undefined} // Prevent scroll wheel changes for number inputs
              onKeyDown={field.type === 'number' ? (e) => {
                // Prevent minus key and certain special keys for number inputs
                if (e.key === '-' || e.key === 'e' || e.key === 'E' || e.key === '+') {
                  e.preventDefault();
                }
              } : undefined}
              placeholder={field.placeholder}
              className={`h-9 ${error && isTouched ? 'border-red-500' : ''}`}
              min={field.type === 'number' && field.validation?.min !== undefined ? field.validation.min : (field.type === 'number' ? '0' : undefined)}
            />
            {error && isTouched && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );


      case 'searchable-select':
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={fieldId} className={`block text-sm font-medium ${field.required ? "after:content-['*'] after:text-red-500" : ""}`}>
              {field.label}
            </Label>
            <SearchableSelect
              id={fieldId}
              value={value || ''}
              onChange={(newValue) => handleFieldChange(field, newValue)}
              placeholder={field.placeholder}
              staticOptions={field.options || []}
              apiEndpoint={field.apiEndpoint}
              searchKey={field.searchKey || 'name'}
              valueKey={field.valueKey || 'value'}
              labelKey={field.labelKey || 'label'}
              onSearch={field.onSearch}
              className={error && isTouched ? 'border-red-500' : ''}
            />
            {error && isTouched && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );

      case 'airport-search':
        // Calculate disabled airports based on other field selections
        const getDisabledAirports = () => {
          const disabledAirports = [];
          
          // For travel companion form, prevent selecting same airport for from/to
          if (field.name === 'from') {
            const toAirport = getNestedValue(formData, 'to.airport_code');
            if (toAirport) {
              disabledAirports.push(toAirport);
            }
          } else if (field.name === 'to') {
            const fromAirport = getNestedValue(formData, 'from.airport_code');
            if (fromAirport) {
              disabledAirports.push(fromAirport);
            }
          }
          
          return disabledAirports;
        };

        return (
          <div key={field.name} className="space-y-2">
            <div className="flex items-center space-x-1">
              <Label htmlFor={fieldId} className={`text-sm font-medium text-gray-700 ${field.required ? "after:content-['*'] after:text-red-500" : ""}`}>
                {field.label}
              </Label>
              {/* {field.required && <span className="text-[#E94E77] text-sm">*</span>} */}
            </div>
            <AirportSearch
              value={value?.airport_code || ''}
              selectedAirportData={{
                airport_code: value?.airport_code || '',
                airport_name: value?.airport_name || '',
                city: value?.city || ''
              }}
              onChange={(_, airportData) => {
                if (airportData) {
                  handleFieldChange(field, {
                    city: airportData.city,
                    airport_code: airportData.airport_code,
                    airport_name: airportData.airport_name
                  });
                }
              }}
              placeholder={field.placeholder}
              className={`h-9 ${error && isTouched ? 'border-red-500' : ''}`}
              disabledAirports={getDisabledAirports()}
              errorMessage={error && isTouched ? error : ''}
            />
            {error && isTouched && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );

      case 'airline-search':
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={fieldId} className={`text-sm font-medium text-gray-700 ${field.required ? "after:content-['*'] after:text-red-500" : ""}`}>
              {field.label}
            </Label>
            <AirlineSearch
              value={value || ''}
              selectedAirlineData={{
                airline_name: value || ''
              }}
              onChange={(airlineName) => handleFieldChange(field, airlineName)}
              placeholder={field.placeholder}
              className={`h-9 ${error && isTouched ? 'border-red-500' : ''}`}
            />
            {error && isTouched && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );

      case 'shadcn-select':
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={fieldId} className={`block text-sm font-medium ${field.required ? "after:content-['*'] after:text-red-500" : ""}`}>
              {field.label}
            </Label>
            <Select value={value || ''} onValueChange={(newValue) => handleFieldChange(field, newValue)}>
              <SelectTrigger className={`h-9 w-full ${error && isTouched ? 'border-red-500' : ''}`}>
                <SelectValue placeholder={field.placeholder || `Select ${field.label.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                {field.options?.map((option) => (
                  <SelectItem key={option.value} value={option.value.toString()}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {error && isTouched && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );

      case 'multi-select':
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={fieldId} className={`block text-sm font-medium ${field.required ? "after:content-['*'] after:text-red-500" : ""}`}>
              {field.label}
            </Label>
            <MultiSelect
              id={fieldId}
              value={value || []}
              onChange={(newValue) => handleFieldChange(field, newValue)}
              options={field.options || []}
              placeholder={field.placeholder || `Select ${field.label.toLowerCase()}`}
              error={error && isTouched}
            />
            {error && isTouched && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );

      case 'checkbox':
        // Get the actual value from form data
        const actualValue = getNestedValue(formData, field.name);
        const isChecked = actualValue === true || actualValue === 'true';
        
        return (
          <div key={field.name} className="flex items-center space-x-2">
            <Checkbox
              id={fieldId}
              checked={isChecked}
              onCheckedChange={(checked) => handleFieldChange(field, checked === true)}
            />
            <Label htmlFor={fieldId} className="text-sm font-medium cursor-pointer">
              {field.label}
            </Label>
          </div>
        );

      case 'textarea':
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={fieldId} className={`block text-sm font-medium ${field.required ? "after:content-['*'] after:text-red-500" : ""}`}>
              {field.label}
            </Label>
            <Textarea
              id={fieldId}
              value={value || ''}
              onChange={(e) => handleFieldChange(field, e.target.value)}
              placeholder={field.placeholder}
              className={`resize-none min-h-[88px] ${error && isTouched ? 'border-red-500' : ''}`}
              rows={field.rows || 4}
            />
            {error && isTouched && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );

      case 'datepicker':
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={fieldId} className={`block text-sm font-medium ${field.required ? "after:content-['*'] after:text-red-500" : ""}`}>
              {field.label}
            </Label>
            <DatePicker
              value={value ? new Date(value) : null}
              onChange={(date) => handleFieldChange(field, date)}
              placeholder={`Select ${field.label.toLowerCase()}`}
              className={error && isTouched ? 'border-red-500' : ''}
            />
            {error && isTouched && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );

      case 'shadcn-datepicker':
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={fieldId} className={`block text-sm font-medium ${field.required ? "after:content-['*'] after:text-red-500" : ""}`}>
              {field.label}
            </Label>
            <ShadcnDatePicker
              value={value ? new Date(value) : null}
              onChange={(date) => handleFieldChange(field, date ? date.toISOString().split('T')[0] : '')}
              placeholder={field.placeholder || `Select ${field.label.toLowerCase()}`}
              error={error && isTouched}
            />
            {error && isTouched && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );

      case 'timepicker':
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={fieldId} className={`block text-sm font-medium ${field.required ? "after:content-['*'] after:text-red-500" : ""}`}>
              {field.label}
            </Label>
            <TimePicker
              value={value || ''}
              onChange={(time) => handleFieldChange(field, time)}
              placeholder={`Select ${field.label.toLowerCase()}`}
              className={error && isTouched ? 'border-red-500' : ''}
            />
            {error && isTouched && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );

      case 'shadcn-timepicker':
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={fieldId} className={`block text-sm font-medium ${field.required ? "after:content-['*'] after:text-red-500" : ""}`}>
              {field.label}
            </Label>
            <ShadcnTimePicker
              value={value || ''}
              onChange={(time) => handleFieldChange(field, time)}
              placeholder={field.placeholder || `Select ${field.label.toLowerCase()}`}
              error={error && isTouched}
            />
            {error && isTouched && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );

      case 'calendar-datetime':
        const dateValue = value?.date ? new Date(value.date) : null;
        const timeValue = value?.time || '';
        
        return (
          <div key={field.name} className="space-y-2">
            <CalendarDateTime
              dateValue={dateValue}
              timeValue={timeValue}
              onDateChange={(date) => {
                const updatedValue = { ...value, date: date?.toISOString().split('T')[0] };
                handleFieldChange(field, updatedValue);
              }}
              onTimeChange={(time) => {
                const updatedValue = { ...value, time };
                handleFieldChange(field, updatedValue);
              }}
              dateLabel={field.label}
              timeLabel=""
              placeholder={field.placeholder || `Select ${field.label.toLowerCase()}`}
              error={error && isTouched}
            />
            {error && isTouched && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );

      case 'datetime-picker':
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={fieldId} className={`block text-sm font-medium ${field.required ? "after:content-['*'] after:text-red-500" : ""}`}>
              {field.label}
            </Label>
            <DateTimePicker
              value={value ? new Date(value) : null}
              onChange={(date) => handleFieldChange(field, date ? date.toISOString() : '')}
              placeholder={field.placeholder || `Select ${field.label.toLowerCase()}`}
              error={error && isTouched}
            />
            {error && isTouched && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );

      case 'datetime-picker-separate':
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={fieldId} className={`block text-sm font-medium ${field.required ? "after:content-['*'] after:text-red-500" : ""}`}>
              {field.label}
            </Label>
            <DateTimePickerSeparate
              value={value || { date: '', time: '' }}
              onChange={(dateTimeValue) => handleFieldChange(field, dateTimeValue)}
              placeholder={field.placeholder || `Select ${field.label.toLowerCase()}`}
              error={error && isTouched}
            />
            {error && isTouched && <p className="text-sm text-red-500">{error}</p>}
          </div>
        );

      default:
        return null;
    }
  };

  const renderSectionFields = (section) => {
    const sectionFields = config.filter(field => field.section === section.key);
    
    // Group fields into rows based on their individual rowConfig
    const fieldRows = [];
    let currentRow = [];
    
    sectionFields.forEach((field, index) => {
      const fieldConfig = field.rowConfig || {};
      const fieldsPerRow = fieldConfig.fieldsPerRow || 2; // Default to 2 columns
      
      // Check if we should start a new row
      if (fieldConfig.startNewRow || currentRow.length === 0) {
        if (currentRow.length > 0) {
          fieldRows.push([...currentRow]);
          currentRow = [];
        }
      }
      
      // Add field to current row
      currentRow.push(field);
      
      // Check if we should end the row
      if (fieldConfig.endRow || 
          fieldsPerRow === 1 || 
          currentRow.length >= fieldsPerRow ||
          index === sectionFields.length - 1) {
        fieldRows.push([...currentRow]);
        currentRow = [];
      }
    });
    
    // Render each row
    return (
      <div className="space-y-4">
        {fieldRows.map((rowFields, rowIndex) => {
          // Determine the grid layout for this row
          const maxFieldsInRow = Math.max(...rowFields.map(f => f.rowConfig?.fieldsPerRow || 2));
          const hasFullWidthField = rowFields.some(f => (f.rowConfig?.fieldsPerRow || 2) === 1);
          
          if (hasFullWidthField || maxFieldsInRow === 1) {
            // Full width layout
            return (
              <div key={`row-${rowIndex}`} className="space-y-4">
                {rowFields.map(field => (
                  <div key={field.name} className="w-full min-w-0">
                    {renderField(field)}
                  </div>
                ))}
              </div>
            );
          } else if (maxFieldsInRow === 2) {
            // Two column layout
            return (
              <div key={`row-${rowIndex}`} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {rowFields.map(field => (
                  <div key={field.name} className="min-w-0">
                    {renderField(field)}
                  </div>
                ))}
                {/* Fill remaining columns if needed */}
                {rowFields.length === 1 && <div></div>}
              </div>
            );
          } else {
            // Dynamic grid layout for 3+ columns
            return (
              <div key={`row-${rowIndex}`} className={`grid grid-cols-1 md:grid-cols-${maxFieldsInRow} gap-6`}>
                {rowFields.map(field => (
                  <div key={field.name} className="min-w-0">
                    {renderField(field)}
                  </div>
                ))}
              </div>
            );
          }
        })}
      </div>
    );
  };

  const renderSection = (section) => {
    const content = (
      <div className="pb-4">
        {showSectionTitles && (
          <div className="mb-4">
            <div className="flex items-start space-x-3">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{section.title}</h3>
                {section.description && (
                  <p className="text-sm text-gray-600">{section.description}</p>
                )}
              </div>
            </div>
          </div>
        )}
        <div>
          {renderSectionFields(section)}
        </div>
      </div>
    );

    if (layout === 'stepper') {
      return (
        <StepSection key={section.key} stepId={section.key}>
          {content}
        </StepSection>
      );
    }

    return (
      <div key={section.key}>
        {content}
      </div>
    );
  };

  // Add defensive check for sections prop
  if (!sections || !Array.isArray(sections)) {
    console.warn('ConfigurableFormRenderer: sections prop is missing or not an array');
    return <div className={`space-y-4 ${className}`}>No sections provided</div>;
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {sections.map(section => renderSection(section))}
    </div>
  );
};

export default ConfigurableFormRenderer;