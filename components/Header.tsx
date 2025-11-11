
import React from 'react';

const Logo: React.FC = () => (
  <div className="flex items-center gap-3">
    <svg className="h-10 w-auto" viewBox="0 0 58 45" xmlns="http://www.w3.org/2000/svg">
      <g>
        {/* The dark part, like black */}
        <path d="M0 15 L29 30 L29 45 L0 30 Z" fill="#111827" />
        <path d="M58 15 L29 30 L29 45 L58 30 Z" fill="#111827" />
        
        {/* The lighter gray part */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M29 0 L58 15 L29 30 L0 15 L29 0 Z M29 7.5 L14.5 15 L29 22.5 L43.5 15 L29 7.5 Z"
          fill="#4B5563"
        />
      </g>
    </svg>
    <span className="text-2xl font-bold tracking-wider text-gray-200">SOUSAWÜST</span>
  </div>
);

interface HeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
}

const Header: React.FC<HeaderProps> = ({ title, subtitle, onBack }) => {
  return (
    <header className="flex flex-col sm:flex-row justify-between items-center pb-4 border-b border-slate-700 gap-4 w-full">
      <div className="flex items-center">
        {onBack && (
          <button 
            onClick={onBack} 
            className="text-slate-300 hover:text-white transition-colors mr-2 sm:mr-4 p-2 rounded-full hover:bg-slate-700/50" 
            aria-label="Volver"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
        )}
        <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white whitespace-nowrap">
            {title}
            </h1>
            {subtitle && (
                <p className="text-sm sm:text-base text-slate-400 mt-1">{subtitle}</p>
            )}
        </div>
      </div>
      <Logo />
    </header>
  );
};

export default Header;