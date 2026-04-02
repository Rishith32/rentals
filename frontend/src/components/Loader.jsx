import React from 'react';

const Loader = ({ fullScreen = false }) => {
  const SvgSpinner = (
    <div className="relative flex justify-center items-center">
      <div className="absolute animate-ping w-12 h-12 rounded-full bg-indigo-400 opacity-20"></div>
      <svg className="animate-spin h-10 w-10 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm">
        {SvgSpinner}
      </div>
    );
  }

  return (
    <div className="flex w-full justify-center p-8">
      {SvgSpinner}
    </div>
  );
};

export default Loader;
