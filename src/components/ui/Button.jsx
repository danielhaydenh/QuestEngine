// src/components/ui/Button.jsx
import React from 'react';

const Button = ({ onClick, children, className = "", variant = "primary", disabled = false, title = "" }) => {
  // Green Palette
  const variants = {
    primary: "bg-[#16a34a] hover:bg-[#16a34a]/80 text-white shadow-lg shadow-[#16a34a]/30",
    secondary: "bg-[#1d532a] hover:bg-[#1d532a]/80 text-white border border-[#0a402d]",
    outline: "border-2 border-[#16a34a] text-[#16a34a] hover:border-[#16a34a]/80 hover:text-white",
    ghost: "text-[#16a34a] hover:text-white hover:bg-[#1d532a]/50",
    danger: "bg-red-900/50 hover:bg-red-800 text-red-200 border border-red-800"
  };
  return (
    <button onClick={onClick} disabled={disabled} title={title} className={`px-4 py-2 rounded-[10px] font-medium transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

export default Button;
