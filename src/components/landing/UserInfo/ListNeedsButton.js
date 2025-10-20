import React from "react";
import { Button } from "../../ui/button";

/**
 * Component for "List your needs" button
 * Reusable button component with consistent styling
 */
const ListNeedsButton = ({ 
  onClick, 
  disabled = false 
}) => {
  return (
    <Button 
      onClick={onClick}
      
      disabled={disabled}
className="border-0 bg-white text text-black  hover:bg-gray-400 cursor-pointer rounded-3xl text-sm hover:text-white"
    >
      List your needs
    </Button>
  );
};

export default ListNeedsButton;