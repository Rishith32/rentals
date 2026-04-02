import React from 'react';

const Input = ({
  label,
  id,
  type = 'text',
  error,
  touched,
  className = '',
  ...props
}) => {
  return (
    <div className={`mb-4 w-full ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <input
        id={id}
        type={type}
        className={`w-full px-4 py-2.5 bg-white border rounded-lg focus:outline-none focus:ring-2 transition-colors duration-200 ${
          error && touched
            ? 'border-red-500 focus:ring-red-200 focus:border-red-500'
            : 'border-gray-300 focus:ring-indigo-200 focus:border-indigo-500 hover:border-gray-400'
        }`}
        {...props}
      />
      {error && touched && (
        <p className="mt-1.5 text-sm text-red-500 animate-pulse">{error}</p>
      )}
    </div>
  );
};

export default Input;
