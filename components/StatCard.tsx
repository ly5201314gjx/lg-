import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  trend?: 'up' | 'down' | 'neutral';
  subValue?: string;
  isCurrency?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, trend, subValue, isCurrency }) => {
  let valueColor = 'text-white';
  if (trend === 'up') valueColor = 'text-emerald-400';
  if (trend === 'down') valueColor = 'text-rose-400';

  const formattedValue = isCurrency && typeof value === 'number' 
    ? `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
    : value;

  return (
    <div className="bg-gray-850 p-3 rounded-lg border border-gray-800 shadow-sm flex flex-col justify-between h-full">
      <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1 truncate">{label}</span>
      <div className="flex items-end justify-between">
        <span className={`text-lg font-bold font-mono tracking-tight ${valueColor}`}>
          {formattedValue}
        </span>
        {subValue && (
          <span className="text-xs text-gray-500 mb-1 ml-2">{subValue}</span>
        )}
      </div>
    </div>
  );
};

export default StatCard;