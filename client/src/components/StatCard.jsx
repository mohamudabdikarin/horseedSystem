import React from 'react';

const StatCard = ({ title, value, icon }) => {
  return (
    <div className="bg-background p-6 rounded-lg shadow-md border border-accent-border flex items-center space-x-4">
      <div className="p-3 rounded-full bg-primary-light text-primary">
        {React.createElement(icon, { size: 24 })}
      </div>
      <div>
        <p className="text-sm font-medium text-text-secondary">{title}</p>
        <p className="text-3xl font-bold text-text">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;