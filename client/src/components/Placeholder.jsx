import React from 'react';
import { useLocation } from 'react-router-dom';

const Placeholder = ({ title }) => {
  const location = useLocation();
  const displayTitle = title || location.pathname.split('/').pop().replace(/-/g, ' ').toUpperCase();

  return (
    <div className="flex flex-col items-center justify-center py-20 animate-fade-in-up">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center max-w-md w-full text-center">
        <div className="bg-blue-50 p-4 rounded-full mb-6 text-blue-600">
           <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">{displayTitle}</h2>
        <p className="text-slate-500 mb-8">
          This module is currently under development. Stay tuned for updates!
        </p>
        <button 
          onClick={() => window.history.back()}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-2.5 rounded-full font-medium transition-colors"
        >
          Go Back
        </button>
      </div>
    </div>
  );
};

export default Placeholder;
