import React from 'react';

const StatCard = ({ title, value, icon }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-neutral-500 mb-2">{title}</p>
          <p className="text-3xl font-bold text-neutral-800">{value}</p>
        </div>
        <div className="w-14 h-14 rounded-xl bg-primary-50 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300 shadow-sm">
          {React.createElement(icon, { size: 26 })}
        </div>
      </div>
    </div>
  );
};

export default StatCard;