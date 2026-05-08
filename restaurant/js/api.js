// ============================================================
// api.js — Data fetching: local JSON + Google Sheets backend
// ============================================================

import State from './state.js';

// ─── CONFIG ───────────────────────────────────────────────
// Replace with your deployed Google Apps Script Web App URL
const SHEETS_API_URL = 'https://script.google.com/macros/s/AKfycbwDwEMxaTxgonPMxnA68RiXHrE5EtuE4Ych9CjUHV3eoCG03GdOQtZ8QCXJSdzN8lAS_Q/exec';

// ─── MENU DATA ────────────────────────────────────────────
export async function fetchMenu() {
  State.set({ isLoading: true });
  try {
    // Try to fetch from Google Sheets first
    const sheetsData = await fetchData('getMenu');
    if (sheetsData?.menu && sheetsData.menu.length > 0) {
      State.set({ menuItems: sheetsData.menu, filteredItems: sheetsData.menu, isLoading: false });
      return sheetsData.menu;
    }
  } catch (err) {
    console.warn('[API] Google Sheets menu fetch failed, using local data:', err.message);
  }

  // Fallback to local JSON
  try {
    const res = await fetch('./data/menu.json');
    if (!res.ok) throw new Error('Failed to load menu');
    const data = await res.json();
    State.set({ menuItems: data, filteredItems: data, isLoading: false });
    return data;
  } catch (err) {
    console.error('[API] Menu load error:', err);
    State.set({ isLoading: false });
    throw err;
  }
}

// ─── GOOGLE SHEETS INTEGRATION ───────────────────────────

/**
 * fetchData — Pull analytics / live menu updates from Google Sheets
 * Apps Script should return JSON: { analytics: {...}, featured: [...] }
 */
export async function fetchData(action = 'getAnalytics') {
  try {
    const url = `${SHEETS_API_URL}?action=${action}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Sheets API error');
    const json = await res.json();
    if (json.analytics) State.set({ analytics: json.analytics });
    return json;
  } catch (err) {
    console.warn('[API] Google Sheets fetch failed — using local data:', err.message);
    // Return mock analytics so UI still renders
    return getMockAnalytics();
  }
}

/**
 * postData — Send user actions (likes, orders, clicks) to Google Sheets
 * @param {string} action - 'order' | 'like' | 'click'
 * @param {object} payload - data to store
 */
export async function postData(action, payload) {
  try {
    const res = await fetch(SHEETS_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload, timestamp: new Date().toISOString() }),
    });
    if (!res.ok) throw new Error('POST failed');
    return await res.json();
  } catch (err) {
    console.warn('[API] postData failed (offline mode):', err.message);
    return { success: false, offline: true };
  }
}

// ─── MOCK DATA (fallback when Sheets is not configured) ──
function getMockAnalytics() {
  return {
    analytics: {
      totalOrders: 1284,
      totalRevenue: 487320,
      todayOrders: 47,
      todayRevenue: 18640,
      topItems: [
        { name: 'Butter Chicken', orders: 312 },
        { name: 'Chicken Biryani', orders: 289 },
        { name: 'Paneer Tikka Masala', orders: 241 },
        { name: 'Family Feast Combo', orders: 198 },
        { name: 'Mango Lassi', orders: 176 },
      ],
      dailyStats: [
        { day: 'Mon', orders: 38, revenue: 14200 },
        { day: 'Tue', orders: 45, revenue: 17800 },
        { day: 'Wed', orders: 52, revenue: 20100 },
        { day: 'Thu', orders: 41, revenue: 15600 },
        { day: 'Fri', orders: 68, revenue: 26400 },
        { day: 'Sat', orders: 89, revenue: 35200 },
        { day: 'Sun', orders: 94, revenue: 37800 },
      ],
      categoryStats: [
        { category: 'Main Course', pct: 38 },
        { category: 'Rice & Biryani', pct: 22 },
        { category: 'Starters', pct: 16 },
        { category: 'Combos', pct: 14 },
        { category: 'Drinks', pct: 7 },
        { category: 'Desserts', pct: 3 },
      ],
    }
  };
}

// ─── GOOGLE APPS SCRIPT TEMPLATE ─────────────────────────
/*
Paste this into your Google Apps Script editor (script.google.com):

const SHEET_ID = 'YOUR_SPREADSHEET_ID';

function doGet(e) {
  const action = e.parameter.action || 'getAnalytics';
  const ss = SpreadsheetApp.openById(SHEET_ID);
  
  if (action === 'getAnalytics') {
    const sheet = ss.getSheetByName('Analytics');
    const data = sheet.getDataRange().getValues();
    return ContentService.createTextOutput(JSON.stringify({
      analytics: parseAnalytics(data)
    })).setMimeType(ContentService.MimeType.JSON);
  }
  
  return ContentService.createTextOutput(JSON.stringify({ error: 'Unknown action' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName('Orders') || ss.insertSheet('Orders');
  sheet.appendRow([body.timestamp, body.action, JSON.stringify(body.payload)]);
  return ContentService.createTextOutput(JSON.stringify({ success: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
*/
