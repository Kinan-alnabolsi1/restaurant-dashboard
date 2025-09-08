import React from 'react'

const InputField = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  required,
}) => {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg 
        bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white 
        focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
      />
    </div>
  );
};

export default InputField
