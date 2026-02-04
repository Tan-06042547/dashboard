import { PaperUsageRecord } from '../types';

export const parseCSV = (csvText: string): PaperUsageRecord[] => {
  const lines = csvText.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  // 1. Robust Header Parsing
  // Normalize headers: remove non-alphanumeric chars and lowercase to handle "User Type" vs "user_type"
  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  
  // Use a proper CSV splitter for headers too
  const splitCSV = (str: string) => {
    const result: string[] = [];
    let current = '';
    let inQuote = false;
    for (let i = 0; i < str.length; i++) {
      const char = str[i];
      if (char === '"') {
        inQuote = !inQuote;
      } else if (char === ',' && !inQuote) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current);
    return result.map(s => s.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
  };

  const headers = splitCSV(lines[0]).map(h => normalize(h));
  
  const getIndex = (key: string) => {
    const normalizedKey = normalize(key);
    // Find exact or partial match
    return headers.findIndex(h => h.includes(normalizedKey));
  };

  const idxDate = getIndex('date'); // matches 'date'
  const idxUserType = getIndex('usertype'); // matches 'user_type', 'User Type', 'user type'
  const idxDept = getIndex('department'); // matches 'department'
  const idxPPS = getIndex('pagespersheet'); // matches 'pages_per_sheet', 'Pages Per Sheet'
  const idxTotalPages = getIndex('totalpages'); // matches 'total_pages'
  const idxCopies = getIndex('copies'); // matches 'copies'
  const idxSheetUsed = getIndex('sheetused'); // matches 'sheet_used'

  // Helper to safely parse int, handling "1,000" and empty strings
  const safeInt = (val: string | undefined) => {
    if (!val) return 0;
    const clean = val.replace(/,/g, '').trim();
    const num = parseInt(clean, 10);
    return isNaN(num) ? 0 : num;
  };

  const records: PaperUsageRecord[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const row = splitCSV(line);

    // If row is empty or malformed, skip
    if (row.length === 0) continue;

    const record: PaperUsageRecord = {
      date: row[idxDate] || '',
      user_type: row[idxUserType] || 'Unknown',
      department: row[idxDept] || 'Unknown',
      pages_per_sheet: safeInt(row[idxPPS]) || 1, 
      total_pages: safeInt(row[idxTotalPages]),
      copies: safeInt(row[idxCopies]),
      sheet_used: safeInt(row[idxSheetUsed]),
    };

    records.push(record);
  }

  return records;
};