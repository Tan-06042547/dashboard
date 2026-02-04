export interface PaperUsageRecord {
  date: string;
  user_type: string;
  department: string;
  pages_per_sheet: number;
  total_pages: number;
  copies: number;
  sheet_used: number;
}

export interface DashboardStats {
  totalSheetsUsed: number;
  totalRequests: number;
  totalDoubleSidedRequests: number;
  savedSheetsEstimate: number; // Estimate based on 2-up printing
}

export interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: any;
}
