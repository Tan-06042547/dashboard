import React, { useEffect, useState, useMemo } from 'react';
import { fetchPaperUsageData } from './services/dataService';
import { PaperUsageRecord, ChartDataPoint, DashboardStats } from './types';
import StatsCard from './components/StatsCard';
import { DepartmentUsageChart, UsageTrendChart, EfficiencyChart, UserTypeChart } from './components/DashboardCharts';
import { FileText, Printer, Leaf, Layers, RefreshCw, AlertCircle, Filter, X, Trees, Droplets, CloudFog, CalendarClock, Download } from 'lucide-react';

const App: React.FC = () => {
  const [data, setData] = useState<PaperUsageRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filter States
  const [showFilters, setShowFilters] = useState(false);
  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [selectedUserType, setSelectedUserType] = useState<string>('All');

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const records = await fetchPaperUsageData();
        setData(records);
        setError(null);
      } catch (err) {
        setError('Failed to load data. Please check your internet connection.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // --- Helper: Robust Date Components Parser ---
  const getDateComponents = (dateStr: string) => {
    if (!dateStr) return null;
    const cleanStr = dateStr.trim();
    let dateObj: Date | undefined;

    // Try Standard Date Parse
    const d = new Date(cleanStr);
    if (!isNaN(d.getTime())) {
      dateObj = d;
    } else {
      // Fallback: Try regex for DD/MM/YYYY which is common in TH
      const parts = cleanStr.match(/(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})/);
      if (parts) {
        dateObj = new Date(parseInt(parts[3]), parseInt(parts[2]) - 1, parseInt(parts[1]));
      }
    }

    if (dateObj && !isNaN(dateObj.getTime())) {
      let year = dateObj.getFullYear();
      // Adjust Buddhist Year (approximate check > 2400)
      if (year > 2400) year -= 543;
      
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      
      return {
        year: year.toString(),
        month: monthNames[dateObj.getMonth()],
        monthIndex: dateObj.getMonth(),
        dateObj: dateObj // Return full object for day of week analysis
      };
    }
    
    // Fallback if Date parsing fails but Year regex works (legacy support)
    const yearMatch = cleanStr.match(/\b(\d{4})\b/);
    if (yearMatch) {
      let year = parseInt(yearMatch[1], 10);
      if (year > 2400) year -= 543;
      return { year: year.toString(), month: 'Unknown', monthIndex: -1, dateObj: undefined };
    }

    return null;
  };

  // --- Cascading Filter Options ---
  // 1. Years are always derived from full data
  const availableYears = useMemo(() => {
    const years = new Set<string>();
    data.forEach(d => {
      const comps = getDateComponents(d.date);
      if (comps) years.add(comps.year);
    });
    return Array.from(years).sort().reverse();
  }, [data]);

  // 2. Departments derived based on Selected Year
  const availableDepts = useMemo(() => {
    const depts = new Set<string>();
    data.forEach(d => {
      const comps = getDateComponents(d.date);
      const matchYear = selectedYear === 'All' || (comps && comps.year === selectedYear);
      if (matchYear && d.department) depts.add(d.department);
    });
    return Array.from(depts).sort();
  }, [data, selectedYear]);

  // 3. User Types derived based on Selected Year & Dept
  const availableUserTypes = useMemo(() => {
    const types = new Set<string>();
    data.forEach(d => {
      const comps = getDateComponents(d.date);
      const matchYear = selectedYear === 'All' || (comps && comps.year === selectedYear);
      const matchDept = selectedDept === 'All' || d.department === selectedDept;
      if (matchYear && matchDept && d.user_type) types.add(d.user_type);
    });
    return Array.from(types).sort();
  }, [data, selectedYear, selectedDept]);


  // --- Filter Logic ---
  const filteredData = useMemo(() => {
    return data.filter(item => {
        const comps = getDateComponents(item.date);
        const itemYear = comps?.year;
        
        const matchYear = selectedYear === 'All' || itemYear === selectedYear;
        const matchDept = selectedDept === 'All' || item.department === selectedDept;
        const matchType = selectedUserType === 'All' || item.user_type === selectedUserType;
        return matchYear && matchDept && matchType;
    });
  }, [data, selectedYear, selectedDept, selectedUserType]);

  // --- Aggregation Logic ---
  const stats: DashboardStats = useMemo(() => {
    return filteredData.reduce(
      (acc, curr) => {
        acc.totalSheetsUsed += curr.sheet_used;
        acc.totalRequests += 1;
        if (curr.pages_per_sheet > 1) {
          acc.totalDoubleSidedRequests += 1;
          acc.savedSheetsEstimate += (curr.total_pages - curr.sheet_used);
        }
        return acc;
      },
      { totalSheetsUsed: 0, totalRequests: 0, totalDoubleSidedRequests: 0, savedSheetsEstimate: 0 }
    );
  }, [filteredData]);

  // --- Smart Insights Logic ---
  const insights = useMemo(() => {
    // 1. Eco Impact Calculations
    // Estimates: 
    // - 1 Tree = ~8,333 sheets of standard copy paper
    // - Water = ~325ml per sheet (production footprint)
    // - CO2 = ~5g per sheet
    const treesSaved = stats.savedSheetsEstimate / 8333;
    const waterSavedLiters = stats.savedSheetsEstimate * 0.325;
    const co2SavedKg = (stats.savedSheetsEstimate * 5) / 1000;

    // 2. Busiest Day Analysis
    const dayCounts = [0,0,0,0,0,0,0]; // Sun(0) to Sat(6)
    
    filteredData.forEach(d => {
        const comps = getDateComponents(d.date);
        if (comps && comps.dateObj) {
            dayCounts[comps.dateObj.getDay()] += d.sheet_used;
        }
    });

    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const maxVal = Math.max(...dayCounts);
    const maxDayIndex = dayCounts.indexOf(maxVal);
    const busiestDay = maxVal > 0 ? days[maxDayIndex] : 'N/A';

    return {
        treesSaved,
        waterSavedLiters,
        co2SavedKg,
        busiestDay
    };
  }, [stats.savedSheetsEstimate, filteredData]);


  const departmentData: ChartDataPoint[] = useMemo(() => {
    const map = new Map<string, number>();
    filteredData.forEach(d => {
      const dept = d.department || 'Unknown';
      map.set(dept, (map.get(dept) || 0) + d.sheet_used);
    });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }, [filteredData]);

  // --- Dynamic Trend Data (Yearly OR Monthly) ---
  const trendData: ChartDataPoint[] = useMemo(() => {
    const map = new Map<string, number>();
    const isYearSelected = selectedYear !== 'All';

    filteredData.forEach(d => {
        const comps = getDateComponents(d.date);
        if (comps) {
            // If viewing All Years -> Group by Year
            // If viewing Specific Year -> Group by Month
            const key = isYearSelected ? comps.month : comps.year;
            map.set(key, (map.get(key) || 0) + d.sheet_used);
        }
    });

    const result = Array.from(map.entries()).map(([name, value]) => ({ name, value }));

    // Sort Logic
    if (isYearSelected) {
        // Sort by Month Index
        const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        return result.sort((a, b) => monthOrder.indexOf(a.name) - monthOrder.indexOf(b.name));
    } else {
        // Sort by Year
        return result.sort((a, b) => parseInt(a.name) - parseInt(b.name));
    }
  }, [filteredData, selectedYear]);

  const trendChartTitle = selectedYear === 'All' 
    ? "Yearly Usage Trend" 
    : `Monthly Usage Trend (${selectedYear})`;

  const efficiencyData: ChartDataPoint[] = useMemo(() => {
    const onePage = filteredData.filter(d => d.pages_per_sheet === 1).length;
    const multiPage = filteredData.filter(d => d.pages_per_sheet > 1).length;
    if (onePage === 0 && multiPage === 0) return [];
    return [
      { name: '1 Page/Sheet', value: onePage },
      { name: '2+ Pages/Sheet', value: multiPage },
    ];
  }, [filteredData]);

    const userTypeData: ChartDataPoint[] = useMemo(() => {
    const map = new Map<string, number>();
    filteredData.forEach(d => {
      const type = d.user_type || 'Unknown';
      map.set(type, (map.get(type) || 0) + d.sheet_used);
    });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredData]);

  // --- Handlers ---
  const handleResetFilters = () => {
      setSelectedYear('All');
      setSelectedDept('All');
      setSelectedUserType('All');
  };

  const handleExportCSV = () => {
    if (filteredData.length === 0) return;

    // BOM for Excel compatibility with UTF-8
    const BOM = "\uFEFF"; 
    
    const headers = ['Date', 'User Type', 'Department', 'Pages/Sheet', 'Total Pages', 'Copies', 'Sheets Used'];
    const csvRows = [headers.join(',')];
    
    filteredData.forEach(row => {
        // Simple escape for CSV
        const escape = (val: any) => `"${String(val || '').replace(/"/g, '""')}"`;
        
        const values = [
            escape(row.date),
            escape(row.user_type),
            escape(row.department),
            escape(row.pages_per_sheet),
            escape(row.total_pages),
            escape(row.copies),
            escape(row.sheet_used)
        ];
        csvRows.push(values.join(','));
    });

    const blob = new Blob([BOM + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ecoprint_analytics_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-emerald-600 flex-col gap-4">
        <div className="relative">
             <div className="w-16 h-16 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin"></div>
             <Leaf className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-emerald-600" size={24}/>
        </div>
        <p className="text-lg font-semibold text-slate-600 animate-pulse">Analyzing Usage...</p>
      </div>
    );
  }

  if (error) {
     return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-red-500 flex-col gap-4">
        <AlertCircle className="w-16 h-16 opacity-80" />
        <h2 className="text-2xl font-bold text-slate-800">Something went wrong</h2>
        <p className="text-slate-500">{error}</p>
        <button 
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-emerald-600 text-white font-medium rounded-lg shadow-lg hover:bg-emerald-700 transition-colors"
        >
            Try Again
        </button>
      </div>
    );
  }

  const hasData = filteredData.length > 0;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans">
      
      {/* Decorative Background */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-emerald-50 to-transparent pointer-events-none" />

      {/* Navbar */}
      <nav className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-white p-2.5 rounded-2xl shadow-sm border border-emerald-100">
                <Leaf className="text-emerald-500 w-8 h-8 fill-emerald-100" />
              </div>
              <div>
                  <h1 className="text-2xl font-bold text-slate-800 tracking-tight leading-none">
                    Eco<span className="text-emerald-600">Print</span>
                  </h1>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mt-1">Analytics Dashboard</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
                {/* Export Button */}
                <button 
                    onClick={handleExportCSV}
                    disabled={!hasData}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all duration-200 border shadow-sm bg-white text-slate-600 border-slate-200 hover:border-emerald-200 hover:text-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Download size={20} />
                    <span className="hidden sm:inline font-semibold text-sm">Export</span>
                </button>

                {/* Filter Toggle Button */}
                <button 
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all duration-200 border shadow-sm ${
                        showFilters 
                        ? 'bg-emerald-600 text-white border-emerald-600' 
                        : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-200 hover:text-emerald-600'
                    }`}
                >
                    {showFilters ? <X size={20} /> : <Filter size={20} />}
                    <span className="font-semibold text-sm">Filters</span>
                    {(selectedYear !== 'All' || selectedDept !== 'All' || selectedUserType !== 'All') && (
                        <span className="flex h-2 w-2 rounded-full bg-orange-500"></span>
                    )}
                </button>
            </div>
        </div>

        {/* Filter Panel (Collapsible) */}
        <div className={`overflow-hidden transition-all duration-300 ease-in-out ${showFilters ? 'max-h-48 opacity-100 mt-6' : 'max-h-0 opacity-0'}`}>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                
                {/* Year Filter */}
                <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase">Year</label>
                    <div className="relative">
                        <select 
                            value={selectedYear}
                            onChange={(e) => {
                                setSelectedYear(e.target.value);
                                setSelectedDept('All'); // Reset dept on year change to prevent mismatch
                            }}
                            className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-2.5 px-4 pr-8 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
                        >
                            <option value="All">All Years</option>
                            {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                           <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                        </div>
                    </div>
                </div>

                {/* Dept Filter */}
                <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase">Department</label>
                     <div className="relative">
                        <select 
                            value={selectedDept}
                            onChange={(e) => setSelectedDept(e.target.value)}
                            className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-2.5 px-4 pr-8 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
                        >
                            <option value="All">All Departments</option>
                            {availableDepts.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                           <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                        </div>
                    </div>
                </div>

                {/* User Type Filter */}
                <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase">User Type</label>
                     <div className="relative">
                        <select 
                            value={selectedUserType}
                            onChange={(e) => setSelectedUserType(e.target.value)}
                            className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-2.5 px-4 pr-8 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
                        >
                            <option value="All">All User Types</option>
                            {availableUserTypes.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                           <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                        </div>
                    </div>
                </div>

                 {/* Reset Button */}
                 <button 
                    onClick={handleResetFilters}
                    className="w-full px-4 py-2.5 text-slate-500 font-semibold text-sm hover:bg-slate-50 rounded-xl transition-colors border border-transparent hover:border-slate-200"
                 >
                    Reset Filters
                 </button>
            </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative z-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-8 pb-12">
        
        {!hasData ? (
             <div className="flex flex-col items-center justify-center h-96 bg-white rounded-3xl shadow-sm border border-dashed border-slate-200 p-8 text-center">
                <div className="bg-slate-50 p-4 rounded-full mb-4">
                    <Filter className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-xl font-bold text-slate-700">No data found</h3>
                <p className="text-slate-500 mt-2 max-w-md">There are no records matching your selected filters. Try adjusting the year, department, or user type.</p>
                <button 
                    onClick={handleResetFilters}
                    className="mt-6 px-6 py-2 bg-emerald-600 text-white font-medium rounded-lg shadow hover:bg-emerald-700"
                >
                    Clear Filters
                </button>
             </div>
        ) : (
            <>
                {/* Header Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatsCard 
                        title="Total Sheets Used" 
                        value={stats.totalSheetsUsed.toLocaleString()} 
                        icon={FileText} 
                        color="emerald"
                        trend="Consumed"
                    />
                    <StatsCard 
                        title="Print Jobs" 
                        value={stats.totalRequests.toLocaleString()} 
                        icon={Printer} 
                        color="blue"
                        trend="Processed"
                    />
                    <StatsCard 
                        title="Estimated Saved" 
                        value={stats.savedSheetsEstimate.toLocaleString()} 
                        icon={Leaf} 
                        color="teal"
                        trend="Saved (2-up)"
                    />
                    <StatsCard 
                        title="Duplex Ratio" 
                        value={`${((stats.totalDoubleSidedRequests / stats.totalRequests) * 100 || 0).toFixed(1)}%`} 
                        icon={Layers} 
                        color="orange"
                        trend="Efficiency rate"
                    />
                </div>

                {/* Smart Insights Section (NEW) */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <div className="flex items-center gap-2 mb-4">
                         <div className="p-1.5 bg-indigo-50 rounded-lg">
                            <Leaf className="w-5 h-5 text-indigo-600" />
                         </div>
                         <h3 className="text-lg font-bold text-slate-800">Eco-Impact & Operational Insights</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Insight 1: Trees Saved */}
                        <div className="flex items-center gap-4 p-4 rounded-xl bg-green-50/50 border border-green-100">
                             <div className="p-2 bg-white rounded-lg shadow-sm">
                                <Trees className="w-6 h-6 text-green-600" />
                             </div>
                             <div>
                                <p className="text-xs font-semibold text-green-700 uppercase tracking-wide">Trees Saved</p>
                                <p className="text-lg font-bold text-slate-800">{insights.treesSaved.toFixed(2)}</p>
                             </div>
                        </div>

                         {/* Insight 2: Water Saved */}
                         <div className="flex items-center gap-4 p-4 rounded-xl bg-sky-50/50 border border-sky-100">
                             <div className="p-2 bg-white rounded-lg shadow-sm">
                                <Droplets className="w-6 h-6 text-sky-600" />
                             </div>
                             <div>
                                <p className="text-xs font-semibold text-sky-700 uppercase tracking-wide">Water Conserved</p>
                                <p className="text-lg font-bold text-slate-800">{insights.waterSavedLiters.toLocaleString(undefined, {maximumFractionDigits: 1})} L</p>
                             </div>
                        </div>

                         {/* Insight 3: CO2 Saved */}
                         <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50/80 border border-slate-200">
                             <div className="p-2 bg-white rounded-lg shadow-sm">
                                <CloudFog className="w-6 h-6 text-slate-600" />
                             </div>
                             <div>
                                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">CO₂ Avoided</p>
                                <p className="text-lg font-bold text-slate-800">{insights.co2SavedKg.toFixed(1)} kg</p>
                             </div>
                        </div>

                        {/* Insight 4: Peak Day */}
                        <div className="flex items-center gap-4 p-4 rounded-xl bg-rose-50/50 border border-rose-100">
                             <div className="p-2 bg-white rounded-lg shadow-sm">
                                <CalendarClock className="w-6 h-6 text-rose-600" />
                             </div>
                             <div>
                                <p className="text-xs font-semibold text-rose-700 uppercase tracking-wide">Peak Usage Day</p>
                                <p className="text-lg font-bold text-slate-800">{insights.busiestDay}</p>
                             </div>
                        </div>
                    </div>
                </div>

                {/* Charts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Top Row - Trend (Dynamic Title) */}
                    <div className="lg:col-span-2">
                        {/* We use key to force re-render animation when switching modes */}
                        <UsageTrendChart key={trendChartTitle} data={trendData} title={trendChartTitle} />
                    </div>

                    {/* Top Row - Pie */}
                    <div className="lg:col-span-1">
                        <EfficiencyChart data={efficiencyData} />
                    </div>

                    {/* Bottom Row - User Types */}
                    <div className="lg:col-span-1">
                        <UserTypeChart data={userTypeData} />
                    </div>

                    {/* Bottom Row - Departments */}
                    <div className="lg:col-span-2">
                        <DepartmentUsageChart data={departmentData} />
                    </div>
                </div>
            </>
        )}
        
        {/* Footer Note */}
        <div className="text-center pt-8 border-t border-slate-200">
             <p className="text-slate-400 text-sm font-medium">
                EcoPrint Analytics &copy; {new Date().getFullYear()} — Promoting sustainable workflows.
             </p>
        </div>

      </main>
    </div>
  );
};

export default App;