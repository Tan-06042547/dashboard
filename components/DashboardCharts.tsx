import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { ChartDataPoint } from '../types';

const PIE_COLORS = ['#34d399', '#059669', '#065f46', '#6ee7b7'];

interface ChartContainerProps {
  title: string;
  children: React.ReactNode;
}

const ChartContainer: React.FC<ChartContainerProps> = ({ title, children }) => (
  <div className="bg-white p-6 rounded-2xl shadow-[0_2px_10px_-4px_rgba(6,81,237,0.1)] border border-slate-100 h-[400px] flex flex-col transition-all duration-300 hover:shadow-md">
    <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-slate-700">{title}</h3>
    </div>
    <div className="flex-1 w-full min-h-0">
      {children}
    </div>
  </div>
);

// --- Department Bar Chart ---
export const DepartmentUsageChart: React.FC<{ data: ChartDataPoint[] }> = ({ data }) => (
  <ChartContainer title="Paper Usage by Department">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
        <XAxis type="number" stroke="#94a3b8" fontSize={12} axisLine={false} tickLine={false} />
        <YAxis 
            dataKey="name" 
            type="category" 
            width={120} 
            stroke="#64748b" 
            fontSize={12} 
            tick={{fontSize: 11, fontWeight: 500}} 
            axisLine={false}
            tickLine={false}
        />
        <Tooltip 
          cursor={{ fill: '#f8fafc' }}
          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
        />
        <Bar dataKey="value" name="Sheets Used" fill="#10b981" radius={[0, 6, 6, 0]} barSize={24} />
      </BarChart>
    </ResponsiveContainer>
  </ChartContainer>
);

// --- Dynamic Trend Area Chart (Accepts Title) ---
export const UsageTrendChart: React.FC<{ data: ChartDataPoint[], title?: string }> = ({ data, title }) => (
  <ChartContainer title={title || "Yearly Usage Trend"}>
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={data}
        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
      >
        <defs>
          <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
        <XAxis 
            dataKey="name" 
            stroke="#94a3b8" 
            fontSize={12} 
            tickMargin={10} 
            axisLine={false} 
            tickLine={false} 
        />
        <YAxis 
            stroke="#94a3b8" 
            fontSize={12} 
            axisLine={false} 
            tickLine={false} 
        />
        <Tooltip 
          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
        />
        <Area 
            type="monotone" 
            dataKey="value" 
            name="Sheets Used" 
            stroke="#059669" 
            strokeWidth={3} 
            fillOpacity={1} 
            fill="url(#colorUsage)" 
            animationDuration={1500}
        />
      </AreaChart>
    </ResponsiveContainer>
  </ChartContainer>
);

// --- Efficiency Pie Chart ---
export const EfficiencyChart: React.FC<{ data: ChartDataPoint[] }> = ({ data }) => {
    const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
        const RADIAN = Math.PI / 180;
        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
        const x = cx + radius * Math.cos(-midAngle * RADIAN);
        const y = cy + radius * Math.sin(-midAngle * RADIAN);
      
        return (
          <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" className="text-xs font-bold filter drop-shadow-sm">
            {`${(percent * 100).toFixed(0)}%`}
          </text>
        );
      };

    return (
        <ChartContainer title="Efficiency (Pages/Sheet)">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomizedLabel}
                outerRadius={110}
                innerRadius={60} // Donut chart style
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} strokeWidth={0} />
                ))}
              </Pie>
              <Tooltip 
                 contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ paddingTop: '20px' }}/>
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
      );
}

// --- User Type Bar Chart ---
export const UserTypeChart: React.FC<{ data: ChartDataPoint[] }> = ({ data }) => (
    <ChartContainer title="Usage by User Type">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="name" 
            stroke="#94a3b8" 
            fontSize={12} 
            axisLine={false} 
            tickLine={false} 
          />
          <YAxis 
            stroke="#94a3b8" 
            fontSize={12} 
            axisLine={false} 
            tickLine={false} 
          />
          <Tooltip 
             contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
          />
          <Bar dataKey="value" name="Sheets" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );