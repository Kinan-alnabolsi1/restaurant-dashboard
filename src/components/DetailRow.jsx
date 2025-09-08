import React from 'react'

const DetailRow = ({ label, value }) => {
  return (
    <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
      {label}:{" "}
      <span
        className={`text-gray-900 dark:text-white`}
      >
        {value}
      </span>
    </p>
  );
};

export default DetailRow
