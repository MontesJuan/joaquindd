import React from 'react';

interface CardProps {
  title?: string;
  titleCenter?: boolean;
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ title, titleCenter = false, children, className = '' }) => {
  return (
    <div className={`bg-slate-800 rounded-lg shadow-lg p-4 sm:p-6 ${className}`}>
      {title && (
        <h2 className={`text-lg font-bold text-gray-200 mb-4 ${titleCenter ? 'text-center' : ''}`}>
          {title}
        </h2>
      )}
      {children}
    </div>
  );
};

export default Card;
