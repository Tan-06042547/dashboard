import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  color?: 'emerald' | 'blue' | 'orange' | 'teal' | 'indigo';
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon: Icon, trend, color = 'emerald' }) => {
  const styles = {
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', iconBg: 'bg-emerald-100' },
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', iconBg: 'bg-blue-100' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-600', iconBg: 'bg-orange-100' },
    teal: { bg: 'bg-teal-50', text: 'text-teal-600', iconBg: 'bg-teal-100' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', iconBg: 'bg-indigo-100' },
  };

  const currentStyle = styles[color];

  return (
    <div className="bg-white rounded-2xl p-6 shadow-[0_2px_10px_-4px_rgba(6,81,237,0.1)] border border-slate-100 hover:border-emerald-100 transition-all duration-300 hover:shadow-lg">
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">{title}</p>
          <h3 className="text-3xl font-bold text-slate-800 tracking-tight mt-1">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl ${currentStyle.bg} ${currentStyle.text}`}>
          <Icon size={24} strokeWidth={2.5} />
        </div>
      </div>
      
      {trend && (
        <div className="mt-4 flex items-center gap-2">
            <div className={`h-1.5 w-1.5 rounded-full ${currentStyle.text} bg-current`}></div>
            <p className="text-xs font-medium text-slate-500">
                {trend}
            </p>
        </div>
      )}
    </div>
  );
};

export default StatsCard;