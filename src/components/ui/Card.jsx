// src/components/ui/Card.jsx
import React from 'react';

const Card = ({ children, className = "", title, icon: Icon, onClick }) => (
  <div onClick={onClick} className={`bg-[#0a402d] backdrop-blur-sm border border-[#1d532a] rounded-[10px] p-4 sm:p-6 ${onClick ? 'cursor-pointer hover:bg-[#1d532a] hover:border-[#16a34a]/50 hover:shadow-lg hover:shadow-[#16a34a]/20' : ''} ${className}`}>
    {(title || Icon) && <div className="flex items-center gap-2 mb-4 border-b border-[#1d532a] pb-3">{Icon && <Icon className={`w-5 h-5 text-[#16a34a]`} />}{title && <h3 className={`text-lg font-bold text-white`}>{title}</h3>}</div>}
    {children}
  </div>
);

export default Card;
