import React from 'react';
import ConfigurableFormRenderer from './ConfigurableFormRenderer';

const StepperFormRenderer = ({ 
  config, 
  sections, 
  formData, 
  onFormDataChange,
  columnLayout = 'two-column',
  className = ''
}) => {
  return (
    <ConfigurableFormRenderer
      config={config}
      sections={sections}
      formData={formData}
      onFormDataChange={onFormDataChange}
      layout="stepper"
      columnLayout={columnLayout}
      showSectionTitles={true}
      className={className}
    />
  );
};

export default StepperFormRenderer;