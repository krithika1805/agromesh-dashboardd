import React from 'react';

interface StatCardProps {
  title: string;
  value: string;
  unit?: string;
  icon: React.ReactNode;
  colorClass: string;
  trend?: 'up' | 'down' | 'stable';
  status?: 'normal' | 'warning' | 'critical';
  statusText?: string; // New prop for explicit status text like "Status: Moist"
}

const StatCard: React.FC<StatCardProps> = ({ title, value, unit, icon, colorClass, status = 'normal', statusText }) => {
  
  let statusColor = "bg-white";
  let borderColor = "border-gray-200";

  if (status === 'warning') {
    borderColor = "border-yellow-400";
    statusColor = "bg-yellow-50";
  } else if (status === 'critical') {
    borderColor = "border-red-500";
    statusColor = "bg-red-50";
  }

  return (
    <div className={`relative overflow-hidden rounded-xl border ${borderColor} ${statusColor} p-6 shadow-sm transition-all hover:shadow-md`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <div className="mt-2 flex items-baseline">
            <span className="text-3xl font-bold text-gray-900">{value}</span>
            {unit && <span className="ml-1 text-sm font-semibold text-gray-500">{unit}</span>}
          </div>
        </div>
        <div className={`rounded-full p-3 ${colorClass} bg-opacity-20`}>
          {icon}
        </div>
      </div>
      
      {/* Display Custom Status Text if provided, otherwise fall back to badges if status is not normal */}
      {statusText ? (
        <div className="mt-4">
          <p className="text-sm font-semibold text-gray-700">
            {statusText}
          </p>
        </div>
      ) : (
        status !== 'normal' && (
          <div className="mt-4">
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${status === 'critical' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
              {status === 'critical' ? 'Critical Level' : 'Warning'}
            </span>
          </div>
        )
      )}
    </div>
  );
};

export default StatCard;