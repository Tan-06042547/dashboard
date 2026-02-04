import { PaperUsageRecord } from '../types';
import { parseCSV } from '../utils/csvParser';

const DATA_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSyx62aOQrHXTzNdLK6vu8e13Je4y66isBMIdrzM4AN8hoeDkCKBTWAnqIzBjHtdVRw-DDWPZSZ5Rti/pub?gid=0&single=true&output=csv';

export const fetchPaperUsageData = async (): Promise<PaperUsageRecord[]> => {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`Failed to fetch data: ${response.statusText}`);
    }
    const text = await response.text();
    return parseCSV(text);
  } catch (error) {
    console.error("Error fetching paper usage data:", error);
    throw error;
  }
};
