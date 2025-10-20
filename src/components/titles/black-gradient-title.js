"use client";
import React from "react";

const BlackGradientTitle = ({ 
  variant = "service", 
  children, 
  className = "",
  size = "fixed"
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case "hero":
        return {
          gradient: "bg-gradient-to-b from-primary to-gray-500/90",
          weight: "font-semibold",
          textSize: size === "responsive" 
            ? "text-3xl sm:text-4xl md:text-4xl lg:text-5xl xl:text-6xl"
            : "text-4xl",
          padding: size === "responsive" ? "px-2 sm:px-0" : "",
          alignment: "text-center",
          width: "",
          margin: "",
          useGradient: true
        };
      case "service":
        return {
          gradient: "bg-gradient-to-b from-gray-800 to-gray-500/70 dark:from-gray-300 dark:to-slate-600/80",
          weight: "font-medium",
          textSize: "text-2xl",
          padding: "",
          alignment: "text-center",
          width: "",
          margin: "",
          useGradient: true
        };
      case "section-header":
        return {
          gradient: "bg-gradient-to-b from-gray-800 to-gray-500/70 dark:from-gray-300 dark:to-slate-600/80",
          weight: "font-medium",
          textSize: "text-[1.2rem] xl:text-[2rem]",
          padding: "",
          alignment: "text-center",
          width: "w-full",
          margin: "mb-4",
          useGradient: true
        };
      default:
        return {
          gradient: "bg-gradient-to-b from-gray-800 to-gray-500/70 dark:from-gray-300 dark:to-slate-600/80",
          weight: "font-medium",
          textSize: "text-2xl",
          padding: "",
          alignment: "text-center",
          width: "",
          margin: "",
          useGradient: true
        };
    }
  };

  const variantClasses = getVariantClasses();
  
  const baseClasses = variantClasses.useGradient 
    ? "pointer-events-none whitespace-pre-wrap bg-clip-text leading-none text-transparent"
    : "pointer-events-none whitespace-pre-wrap leading-none";
  
  const combinedClasses = [
    baseClasses,
    variantClasses.useGradient ? variantClasses.gradient : "text-black",
    variantClasses.weight,
    variantClasses.textSize,
    variantClasses.padding,
    variantClasses.alignment,
    variantClasses.width,
    variantClasses.margin,
    className
  ].filter(Boolean).join(" ");

  return (
    <h1 className={combinedClasses}>
      {children}
    </h1>
  );
};

export default BlackGradientTitle;