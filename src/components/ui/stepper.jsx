"use client";

import React, { useRef, useEffect, useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const Stepper = ({
  steps = [],
  activeStep = "",
  onStepChange = () => {},
  themeColor = "#5B9BD5", // Default purple
  formValues = {},
  className = "",
  showConnector = true,
  stepCompletion = {},
}) => {
  const stepRefs = useRef({});
  const [showingLabel, setShowingLabel] = useState(null);

  // Register step refs for scrolling
  const registerStepRef = (stepId, ref) => {
    if (ref) {
      stepRefs.current[stepId] = ref;
    }
  };

  // Handle step click - scroll to section and notify parent
  const handleStepClick = (stepId) => {
    // On mobile, toggle label visibility
    if (window.innerWidth < 768) {
      setShowingLabel(showingLabel === stepId ? null : stepId);
    }

    // Scroll to the corresponding section
    const targetElement = stepRefs.current[stepId];
    if (targetElement) {
      targetElement.scrollIntoView({
        behavior: "smooth",
        block: "start",
        inline: "nearest",
      });
    }

    // Notify parent of step change
    onStepChange(stepId);
  };

  // Check if step is completed based on external validation or fallback to internal logic
  const isStepCompleted = (step) => {
    // Use external stepCompletion if provided
    if (stepCompletion && stepCompletion.hasOwnProperty(step.id)) {
      return stepCompletion[step.id];
    }

    // Fallback to internal validation
    if (!step.requiredKeys || step.requiredKeys.length === 0) {
      return false;
    }

    return step.requiredKeys.every((key) => {
      const value = getNestedValue(formValues, key);
      return value !== undefined && value !== null && value !== "";
    });
  };

  // Helper function to get nested object values (e.g., "user.name" from {user: {name: "John"}})
  const getNestedValue = (obj, path) => {
    return path.split(".").reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : undefined;
    }, obj);
  };

  // Get step status
  const getStepStatus = (step) => {
    const isActive = step.id === activeStep;
    const isCompleted = isStepCompleted(step);

    return { isActive, isCompleted };
  };

  // Generate dynamic styles based on theme color
  const getStepStyles = (step) => {
    const { isActive, isCompleted } = getStepStatus(step);

    if (isCompleted) {
      return {
        borderColor: "transparent",
      };
    } else if (isActive) {
      return {
        borderColor: "transparent",
        backgroundColor: "transparent",
        color: themeColor,
      };
    } else {
      return {
        borderColor: "#D1D5DB", // gray-300
        backgroundColor: "transparent",
        border: "transparent",
      };
    }
  };

  const getConnectorStyles = (stepIndex) => {
    if (stepIndex === 0) return {};

    const prevStep = steps[stepIndex - 1];
    const isPrevCompleted = isStepCompleted(prevStep);

    return {
      borderColor: isPrevCompleted ? themeColor : "#D1D5DB",
    };
  };

  return (
    <>
      {/* Stepper Component */}
      <div className={cn("w-full overflow-x-auto scrollbar-hide", className)}>
        {/* Mobile: Horizontal stepper with labels below */}
        <div className="md:hidden">
          <div className="flex w-full items-center overflow-hidden scrollbar-hide">
            {steps.map((step, index) => {
              const { isActive, isCompleted } = getStepStatus(step);
              const isLast = index === steps.length - 1;
              const stepStyles = getStepStyles(step);
              const connectorStyles = getConnectorStyles(index);

              return (
                <React.Fragment key={step.id}>
                  <div className="relative flex flex-1 flex-col items-center text-center min-w-0">
                    <div
                      onClick={() => handleStepClick(step.id)}
                      className="flex items-center justify-center w-full max-w-[120px] px-3 py-1.5 rounded-full border-1 transition-all duration-200 cursor-pointer select-none mx-auto"
                      style={stepStyles}
                      title={step.label}
                    >
                      {isCompleted ? (
                        <div className="bg-green-500 rounded-full p-1">
                          <Check className="w-4 h-4" color="white" />
                        </div>
                      ) : (
                        <span className="text-sm font-medium">{index + 1}</span>
                      )}
                    </div>
                    <span className="mt-1 text-sm font-sm leading-tight">
                      {step.label}
                    </span>
                  </div>

                  {!isLast && showConnector && (
                    <div
                      className="h-0.5 flex-1 max-w-[32px] border-t transition-all duration-200"
                      style={connectorStyles}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Desktop: Original horizontal stepper */}
        <div className="hidden md:flex items-center justify-center min-w-max  ">
          {steps.map((step, index) => {
            const { isActive, isCompleted } = getStepStatus(step);
            const isLast = index === steps.length - 1;
            const stepStyles = getStepStyles(step);

            return (
              <React.Fragment key={step.id}>
                <div className="relative">
                  <div
                    onClick={() => handleStepClick(step.id)}
                    className="flex items-center px-3 py-1.5 rounded-full border-1 transition-all duration-200 cursor-pointer select-none hover:shadow-md group"
                    style={stepStyles}
                    title={step.label}
                  >
                    {isCompleted ? (
                      <div className="bg-green-500 rounded-full p-1 mr-2">
                        <Check className="w-4 h-4" color="white" />
                      </div>
                    ) : (
                      <span className="mr-2 text-sm font-medium">
                        {index + 1}
                      </span>
                    )}
                    <span className="text-sm font-sm whitespace-nowrap">
                      {step.label}
                    </span>
                  </div>

                  {/* Desktop Hover Tooltip */}
                  <div className="absolute top-full mt-1 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
                    <div className="bg-gray-800 text-white text-xs px-1.5 py-0.5 rounded whitespace-nowrap">
                      {step.label}
                    </div>
                    <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </div>

                {/* Desktop Connector Line */}
                {!isLast && showConnector && (
                  <div
                    className="h-0.5 w-6 md:w-8 mx-0.5 md:mx-1 border-t transition-all duration-200"
                    style={{
                      borderColor: isStepCompleted(step)
                        ? themeColor
                        : "#D1D5DB",
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Step Section Registration Helper */}
      <StepSectionProvider steps={steps} registerStepRef={registerStepRef} />
    </>
  );
};

// Helper component to provide step section registration to child components
const StepSectionProvider = ({ steps, registerStepRef }) => {
  useEffect(() => {
    // Expose registerStepRef to global scope for child components to use
    window.registerStepRef = registerStepRef;

    return () => {
      // Cleanup
      delete window.registerStepRef;
    };
  }, [registerStepRef]);

  return null;
};

// Helper component for step sections
const StepSection = ({
  stepId,
  children,
  className = "scroll-mt-32",
  ...props
}) => {
  const sectionRef = useRef(null);

  useEffect(() => {
    // Register this section with the stepper
    if (window.registerStepRef && sectionRef.current) {
      window.registerStepRef(stepId, sectionRef.current);
    }
  }, [stepId]);

  return (
    <div
      ref={sectionRef}
      className={className}
      data-step-id={stepId}
      {...props}
    >
      {children}
    </div>
  );
};

export { Stepper, StepSection };
export default Stepper;
