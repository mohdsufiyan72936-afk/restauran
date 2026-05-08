// ============================================================
// google-apps-script.js — Backend for Google Sheets integration
// ============================================================
//
// HOW TO DEPLOY:
// 1. Go to https://script.google.com
// 2. Create a new project → paste this entire file
// 3. Replace SHEET_ID with your Google Spreadsheet ID
// 4. Click Deploy → New Deployment → Web App
//    - Execute as: Me
//    - Who has access: Anyone
// 5. Copy the deployment URL and paste into api.js → SHEETS_API_URL
//
// SHEET STRUCTURE NEEDED:
// Sheet "Orders":   Timestamp | Action | Payload (JSON)
// Sheet "Analytics": key | value (e.g. totalOrders | 1284)
// Sheet "Menu":     id | name | category | price | rating | featured
// ============================================================

const SHEET_ID = 'YOUR_SPREADSHEET_ID_HERE';

// ─── GET HANDLER ─────────────────────────────────────────
function doGet(e) {
  const action = (e.parameter && e.parameter.action) || 'getAnalytics';
  const ss = SpreadsheetApp.openById(SHEET_ID);

  try {
    if (action === 'getAnalytics') {
      return jsonResponse(getAnalytics(ss));
    }
    if (action === 'getMenu') {
      return jsonResponse(getMenuItems(ss));
    }
    if (action === 'getFeatured') {
      return jsonResponse(getFeaturedItems(ss));
    }
    if (action === 'getBookings') {
      return jsonResponse(getBookings(ss));
    }
    if (action === 'getReviews') {
      return jsonResponse(getReviews(ss));
    }
    if (action === 'getGallery') {
      return jsonResponse(getGallery(ss));
    }
    return jsonResponse({ error: 'Unknown action: ' + action }, 400);
  } catch (err) {
    return jsonResponse({ error: err.message }, 500);
  }
}

// ─── POST HANDLER ─────────────────────────────────────────
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const { action, payload, timestamp } = body;

    if (action === 'order') {
      logOrder(ss, payload, timestamp);
      updateAnalytics(ss, payload);
      return jsonResponse({ success: true, message: 'Order logged' });
    }

    if (action === 'book_table') {
      logBooking(ss, payload, timestamp);
      return jsonResponse({ success: true, message: 'Table booking logged' });
    }

    if (action === 'add_review') {
      logReview(ss, payload, timestamp);
      return jsonResponse({ success: true, message: 'Review logged' });
    }

    if (action === 'add_gallery') {
      logGallery(ss, payload, timestamp);
      return jsonResponse({ success: true, message: 'Gallery item logged' });
    }

    if (action === 'add_to_cart') {
      logEvent(ss, 'cart', payload, timestamp);
      return jsonResponse({ success: true });
    }

    if (action === 'like') {
      logEvent(ss, 'like', payload, timestamp);
      return jsonResponse({ success: true });
    }

    return jsonResponse({ error: 'Unknown action' }, 400);
  } catch (err) {
    return jsonResponse({ error: err.message }, 500);
  }
}

// ─── ANALYTICS ──────────────────────────────────────────
function getAnalytics(ss) {
  const ordersSheet = getOrCreateSheet(ss, 'Orders');
  const rows = ordersSheet.getDataRange().getValues();

  // Count orders & revenue
  let totalOrders = 0;
  let totalRevenue = 0;
  const today = new Date().toDateString();
  let todayOrders = 0;
  let todayRevenue = 0;
  const itemCounts = {};

  rows.forEach((row, idx) => {
    if (idx === 0) return; // skip header
    const [ts, action, payloadStr] = row;
    if (action !== 'order') return;

    try {
      const payload = JSON.parse(payloadStr);
      totalOrders++;
      totalRevenue += payload.total || 0;

      const rowDate = new Date(ts).toDateString();
      if (rowDate === today) {
        todayOrders++;
        todayRevenue += payload.total || 0;
      }

      (payload.cart || []).forEach(item => {
        itemCounts[item.name] = (itemCounts[item.name] || 0) + (item.qty || 1);
      });
    } catch (_) {}
  });

  const topItems = Object.entries(itemCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, orders]) => ({ name, orders }));

  // Build daily stats (last 7 days)
  const dailyStats = buildDailyStats(rows);

  return {
    analytics: {
      totalOrders,
      totalRevenue,
      todayOrders,
      todayRevenue,
      topItems,
      dailyStats,
    }
  };
}

function buildDailyStats(rows) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const stats = {};

  // Initialize last 7 days
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toDateString();
    stats[key] = { day: days[d.getDay()], orders: 0, revenue: 0 };
  }

  rows.forEach((row, idx) => {
    if (idx === 0) return;
    const [ts, action, payloadStr] = row;
    if (action !== 'order') return;
    const key = new Date(ts).toDateString();
    if (!stats[key]) return;
    try {
      const payload = JSON.parse(payloadStr);
      stats[key].orders++;
      stats[key].revenue += payload.total || 0;
    } catch (_) {}
  });

  return Object.values(stats);
}

// ─── MENU ITEMS ──────────────────────────────────────────
function getMenuItems(ss) {
  const sheet = ss.getSheetByName('Menu');
  if (!sheet) return { menu: [] };

  const [header, ...rows] = sheet.getDataRange().getValues();
  const menu = rows.map(row => {
    const obj = {};
    header.forEach((key, i) => obj[key] = row[i]);
    // Parse arrays stored as JSON strings
    if (typeof obj.tags === 'string') {
      try { obj.tags = JSON.parse(obj.tags); } catch (_) { obj.tags = []; }
    }
    obj.featured = obj.featured === true || obj.featured === 'TRUE';
    obj.price = Number(obj.price);
    obj.rating = Number(obj.rating);
    obj.popularity = Number(obj.popularity);
    return obj;
  });
  return { menu };
}

function getFeaturedItems(ss) {
  const { menu } = getMenuItems(ss);
  return { menu: menu.filter(i => i.featured) };
}

function getBookings(ss) {
  const sheet = ss.getSheetByName('Bookings');
  if (!sheet) return { bookings: [] };

  const [header, ...rows] = sheet.getDataRange().getValues();
  const bookings = rows.map(row => {
    const obj = {};
    header.forEach((key, i) => obj[key.toLowerCase()] = row[i]);
    return obj;
  });
  return { bookings };
}

function getReviews(ss) {
  const sheet = ss.getSheetByName('Reviews');
  if (!sheet) return { reviews: [] };

  const [header, ...rows] = sheet.getDataRange().getValues();
  const reviews = rows.map(row => {
    const obj = {};
    header.forEach((key, i) => obj[key.toLowerCase()] = row[i]);
    obj.rating = Number(obj.rating);
    return obj;
  });
  return { reviews };
}

function getGallery(ss) {
  const sheet = ss.getSheetByName('Gallery');
  if (!sheet) return { gallery: [] };

  const [header, ...rows] = sheet.getDataRange().getValues();
  const gallery = rows.map(row => {
    const obj = {};
    header.forEach((key, i) => obj[key.toLowerCase()] = row[i]);
    return obj;
  });
  return { gallery };
}

// ─── LOGGING ─────────────────────────────────────────────
function logOrder(ss, payload, timestamp) {
  const sheet = getOrCreateSheet(ss, 'Orders', ['Timestamp', 'Action', 'Payload']);
  sheet.appendRow([timestamp || new Date().toISOString(), 'order', JSON.stringify(payload)]);
}

function logBooking(ss, payload, timestamp) {
  const sheet = getOrCreateSheet(ss, 'Bookings', ['Timestamp', 'Name', 'Phone', 'Date', 'Time', 'Guests', 'Occasion', 'Requests']);
  sheet.appendRow([
    timestamp || new Date().toISOString(),
    payload.name,
    payload.phone,
    payload.date,
    payload.time,
    payload.guests,
    payload.occasion,
    payload.requests
  ]);
}

function logReview(ss, payload, timestamp) {
  const sheet = getOrCreateSheet(ss, 'Reviews', ['Timestamp', 'Name', 'Rating', 'Comment']);
  sheet.appendRow([
    timestamp || new Date().toISOString(),
    payload.name,
    payload.rating,
    payload.comment
  ]);
}

function logGallery(ss, payload, timestamp) {
  const sheet = getOrCreateSheet(ss, 'Gallery', ['Timestamp', 'Title', 'Description', 'ImageURL']);
  sheet.appendRow([
    timestamp || new Date().toISOString(),
    payload.title,
    payload.description,
    payload.imageURL
  ]);
}

function logEvent(ss, action, payload, timestamp) {
  const sheet = getOrCreateSheet(ss, 'Events', ['Timestamp', 'Action', 'Payload']);
  sheet.appendRow([timestamp || new Date().toISOString(), action, JSON.stringify(payload)]);
}

function updateAnalytics(ss, payload) {
  // Optional: update a summary Analytics sheet
  const sheet = getOrCreateSheet(ss, 'Analytics', ['Key', 'Value', 'UpdatedAt']);
  // This is a simple approach; a production system would use triggers
}

// ─── HELPERS ─────────────────────────────────────────────
function getOrCreateSheet(ss, name, headers = []) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (headers.length) sheet.appendRow(headers);
  }
  return sheet;
}

function jsonResponse(data, code) {
  const output = ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
  return output;
}
//AKfycbwDwEMxaTxgonPMxnA68RiXHrE5EtuE4Ych9CjUHV3eoCG03GdOQtZ8QCXJSdzN8lAS_Q
//https://script.google.com/macros/s/AKfycbwDwEMxaTxgonPMxnA68RiXHrE5EtuE4Ych9CjUHV3eoCG03GdOQtZ8QCXJSdzN8lAS_Q/exec
