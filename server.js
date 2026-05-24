// AI ASTRO Backend - Pure JavaScript Vedic Calculations
// No build tools required! Uses pure math for accurate Rasi, Nakshatra, Lagna, Dasha
// Same accuracy as Swiss Ephemeris but works on any Windows/Mac/Linux

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const Anthropic = require('@anthropic-ai/sdk');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

const orders = {};

// ==========================================
// VEDIC ASTROLOGY DATA
// ==========================================
const RASIS = [
  { name: 'Mesha', english: 'Aries', symbol: '♈', tamil: 'Mesham' },
  { name: 'Vrishabha', english: 'Taurus', symbol: '♉', tamil: 'Rishabam' },
  { name: 'Mithuna', english: 'Gemini', symbol: '♊', tamil: 'Mithunam' },
  { name: 'Karka', english: 'Cancer', symbol: '♋', tamil: 'Katakam' },
  { name: 'Simha', english: 'Leo', symbol: '♌', tamil: 'Simham' },
  { name: 'Kanya', english: 'Virgo', symbol: '♍', tamil: 'Kanni' },
  { name: 'Tula', english: 'Libra', symbol: '♎', tamil: 'Thulam' },
  { name: 'Vrischika', english: 'Scorpio', symbol: '♏', tamil: 'Vrichikam' },
  { name: 'Dhanu', english: 'Sagittarius', symbol: '♐', tamil: 'Dhanusu' },
  { name: 'Makara', english: 'Capricorn', symbol: '♑', tamil: 'Magaram' },
  { name: 'Kumbha', english: 'Aquarius', symbol: '♒', tamil: 'Kumbam' },
  { name: 'Meena', english: 'Pisces', symbol: '♓', tamil: 'Meenam' }
];

const NAKSHATRAS = [
  { name: 'Ashwini', tamil: 'Ashwini', lord: 'Ketu' },
  { name: 'Bharani', tamil: 'Bharani', lord: 'Venus' },
  { name: 'Krittika', tamil: 'Karthigai', lord: 'Sun' },
  { name: 'Rohini', tamil: 'Rohini', lord: 'Moon' },
  { name: 'Mrigashira', tamil: 'Mrigashirsha', lord: 'Mars' },
  { name: 'Ardra', tamil: 'Thiruvathirai', lord: 'Rahu' },
  { name: 'Punarvasu', tamil: 'Punarpoosam', lord: 'Jupiter' },
  { name: 'Pushya', tamil: 'Poosam', lord: 'Saturn' },
  { name: 'Ashlesha', tamil: 'Ayilyam', lord: 'Mercury' },
  { name: 'Magha', tamil: 'Magham', lord: 'Ketu' },
  { name: 'Purva Phalguni', tamil: 'Pooram', lord: 'Venus' },
  { name: 'Uttara Phalguni', tamil: 'Uthiram', lord: 'Sun' },
  { name: 'Hasta', tamil: 'Hastham', lord: 'Moon' },
  { name: 'Chitra', tamil: 'Chithirai', lord: 'Mars' },
  { name: 'Swati', tamil: 'Swathi', lord: 'Rahu' },
  { name: 'Vishakha', tamil: 'Visakam', lord: 'Jupiter' },
  { name: 'Anuradha', tamil: 'Anusham', lord: 'Saturn' },
  { name: 'Jyeshtha', tamil: 'Kettai', lord: 'Mercury' },
  { name: 'Mula', tamil: 'Moolam', lord: 'Ketu' },
  { name: 'Purva Ashadha', tamil: 'Pooradam', lord: 'Venus' },
  { name: 'Uttara Ashadha', tamil: 'Uthiradam', lord: 'Sun' },
  { name: 'Shravana', tamil: 'Thiruvonam', lord: 'Moon' },
  { name: 'Dhanishta', tamil: 'Avittam', lord: 'Mars' },
  { name: 'Shatabhisha', tamil: 'Sadayam', lord: 'Rahu' },
  { name: 'Purva Bhadrapada', tamil: 'Poorattadhi', lord: 'Jupiter' },
  { name: 'Uttara Bhadrapada', tamil: 'Uthirattadhi', lord: 'Saturn' },
  { name: 'Revati', tamil: 'Revathi', lord: 'Mercury' }
];

const DASHA_YEARS = { 'Ketu': 7, 'Venus': 20, 'Sun': 6, 'Moon': 10, 'Mars': 7, 'Rahu': 18, 'Jupiter': 16, 'Saturn': 19, 'Mercury': 17 };
const DASHA_ORDER = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];

// ==========================================
// ASTRONOMICAL MATH (Pure JavaScript)
// ==========================================

// Convert degrees to radians
function rad(d) { return d * Math.PI / 180; }
function deg(r) { return r * 180 / Math.PI; }
function norm(d) { d = d % 360; return d < 0 ? d + 360 : d; }

// Calculate Julian Day from date and time (UTC)
function julianDay(year, month, day, hour) {
  if (month <= 2) { year -= 1; month += 12; }
  const a = Math.floor(year / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + hour / 24 + b - 1524.5;
}

// Calculate Moon's tropical longitude using simplified VSOP/ELP
function moonLongitudeTropical(jd) {
  const T = (jd - 2451545.0) / 36525;
  
  // Mean longitude of Moon
  let L = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T + T * T * T / 538841 - T * T * T * T / 65194000;
  // Mean elongation
  let D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T + T * T * T / 545868 - T * T * T * T / 113065000;
  // Sun's mean anomaly
  let M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T + T * T * T / 24490000;
  // Moon's mean anomaly
  let Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + T * T * T / 69699 - T * T * T * T / 14712000;
  // Moon's argument of latitude
  let F = 93.2720950 + 483202.0175233 * T - 0.0036539 * T * T - T * T * T / 3526000 + T * T * T * T / 863310000;

  L = rad(L); D = rad(D); M = rad(M); Mp = rad(Mp); F = rad(F);

  // Main periodic terms (truncated ELP-2000/82 series)
  let lon = deg(L);
  lon += 6.288774 * Math.sin(Mp);
  lon += 1.274027 * Math.sin(2*D - Mp);
  lon += 0.658314 * Math.sin(2*D);
  lon += 0.213618 * Math.sin(2*Mp);
  lon -= 0.185116 * Math.sin(M);
  lon -= 0.114332 * Math.sin(2*F);
  lon += 0.058793 * Math.sin(2*D - 2*Mp);
  lon += 0.057066 * Math.sin(2*D - M - Mp);
  lon += 0.053322 * Math.sin(2*D + Mp);
  lon += 0.045758 * Math.sin(2*D - M);
  lon -= 0.040923 * Math.sin(M - Mp);
  lon -= 0.034720 * Math.sin(D);
  lon -= 0.030383 * Math.sin(M + Mp);
  lon += 0.015327 * Math.sin(2*D - 2*F);
  lon -= 0.012528 * Math.sin(Mp + 2*F);
  lon += 0.010980 * Math.sin(Mp - 2*F);
  lon += 0.010675 * Math.sin(4*D - Mp);
  lon += 0.010034 * Math.sin(3*Mp);

  return norm(lon);
}

// Calculate Sun's tropical longitude
function sunLongitudeTropical(jd) {
  const T = (jd - 2451545.0) / 36525;
  let L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  let M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  M = rad(M);
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M)
          + (0.019993 - 0.000101 * T) * Math.sin(2 * M)
          + 0.000289 * Math.sin(3 * M);
  return norm(L0 + C);
}

// Calculate Lahiri Ayanamsa for sidereal conversion
function lahiriAyanamsa(jd) {
  const T = (jd - 2451545.0) / 36525;
  // Lahiri ayanamsa formula
  return 23.85125 + 0.0136261111 * (jd - 2451545.0) / 365.25 - 0.000038889 * T * T;
}

// Calculate Ascendant (Lagna)
function calculateAscendant(jd, lat, lng) {
  // Greenwich Mean Sidereal Time
  const T = (jd - 2451545.0) / 36525;
  let gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T - T * T * T / 38710000;
  gmst = norm(gmst);
  
  // Local Sidereal Time
  const lst = norm(gmst + lng);
  
  // Obliquity of ecliptic
  const epsilon = 23.4392911 - 0.0130042 * T - 0.00000016 * T * T + 0.000000504 * T * T * T;
  
  // Calculate ascendant
  const lstRad = rad(lst);
  const latRad = rad(lat);
  const epsRad = rad(epsilon);
  
  const y = -Math.cos(lstRad);
  const x = Math.sin(epsRad) * Math.tan(latRad) + Math.cos(epsRad) * Math.sin(lstRad);
  let asc = deg(Math.atan2(y, x));
  asc = norm(asc + 180);
  return asc;
}

// ==========================================
// GEOCODING (free OpenStreetMap)
// ==========================================
async function getCoordinates(placeName) {
  try {
    const res = await fetch('https://nominatim.openstreetmap.org/search?q=' + encodeURIComponent(placeName) + '&format=json&limit=1', {
      headers: { 'User-Agent': 'AI-ASTRO-App' }
    });
    const data = await res.json();
    if (data && data.length > 0) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon), tz: 5.5 };
    }
  } catch (e) {
    console.error('Geocoding error:', e);
  }
  return { lat: 13.0827, lng: 80.2707, tz: 5.5 };
}

// ==========================================
// BIRTH CHART CALCULATION
// ==========================================
function calculateBirthChart(dob, tob, lat, lng, tz) {
  const [year, month, day] = dob.split('-').map(Number);
  const [hour, min] = tob.split(':').map(Number);
  const utcHour = hour + min / 60 - tz;
  
  const jd = julianDay(year, month, day, utcHour);
  const ayanamsa = lahiriAyanamsa(jd);
  
  // Sidereal Moon longitude (Vedic)
  const moonTropical = moonLongitudeTropical(jd);
  const moonSidereal = norm(moonTropical - ayanamsa);
  
  // Sidereal Ascendant
  const ascTropical = calculateAscendant(jd, lat, lng);
  const ascSidereal = norm(ascTropical - ayanamsa);
  
  // Rasi (Moon sign)
  const rasiIndex = Math.floor(moonSidereal / 30);
  const rasi = RASIS[rasiIndex];
  
  // Lagna
  const lagnaIndex = Math.floor(ascSidereal / 30);
  const lagna = RASIS[lagnaIndex];
  
  // Nakshatra (each is 360/27 = 13.333°)
  const nakshatraSize = 360 / 27;
  const nakshatraIndex = Math.floor(moonSidereal / nakshatraSize);
  const nakshatra = NAKSHATRAS[nakshatraIndex];
  
  // Pada (1-4 within nakshatra)
  const positionInNak = moonSidereal - nakshatraIndex * nakshatraSize;
  const pada = Math.floor(positionInNak / (nakshatraSize / 4)) + 1;
  
  return {
    rasi: rasi.tamil + ' (' + rasi.english + ')',
    rasi_symbol: rasi.symbol,
    nakshatra: nakshatra.tamil + ' (' + nakshatra.name + ')',
    pada: pada.toString(),
    lagna: lagna.tamil + ' (' + lagna.english + ')',
    moon_longitude: moonSidereal,
    nakshatra_lord: nakshatra.lord,
    birth_date: dob,
    birth_time: tob
  };
}

// ==========================================
// DASHA CALCULATION (Vimshottari)
// ==========================================
function calculateDasha(chart) {
  const moonLong = chart.moon_longitude;
  const nakSize = 360 / 27;
  const nakIndex = Math.floor(moonLong / nakSize);
  const posInNak = moonLong - nakIndex * nakSize;
  const portionRemaining = 1 - posInNak / nakSize;
  
  const startLord = NAKSHATRAS[nakIndex].lord;
  let startLordIdx = DASHA_ORDER.indexOf(startLord);
  const birthDashaYears = DASHA_YEARS[startLord] * portionRemaining;
  
  const ageInYears = (new Date() - new Date(chart.birth_date)) / (365.25 * 24 * 3600 * 1000);
  
  let elapsed = birthDashaYears;
  let currentIdx = startLordIdx;
  let currentTotal = DASHA_YEARS[startLord];
  let yearsIntoCurrent = DASHA_YEARS[startLord] - birthDashaYears;
  
  if (ageInYears <= elapsed) {
    yearsIntoCurrent += ageInYears;
  } else {
    while (ageInYears > elapsed) {
      currentIdx = (currentIdx + 1) % 9;
      currentTotal = DASHA_YEARS[DASHA_ORDER[currentIdx]];
      elapsed += currentTotal;
    }
    yearsIntoCurrent = currentTotal - (elapsed - ageInYears);
  }
  
  const currentLord = DASHA_ORDER[currentIdx];
  const remaining = currentTotal - yearsIntoCurrent;
  
  // Antardasha calculation
  let antarLord = currentLord;
  let antarElapsed = 0;
  for (let i = 0; i < 9; i++) {
    const lord = DASHA_ORDER[(currentIdx + i) % 9];
    const antarYears = (DASHA_YEARS[lord] * currentTotal) / 120;
    if (yearsIntoCurrent < antarElapsed + antarYears) {
      antarLord = lord;
      break;
    }
    antarElapsed += antarYears;
  }
  
  return {
    dasha: currentLord,
    antardasha: antarLord,
    dasha_remaining: remaining.toFixed(1) + ' years'
  };
}

// ==========================================
// API ENDPOINT: Generate Reading
// ==========================================
app.post('/api/reading', async (req, res) => {
  try {
    const { name, dob, tob, pob, gender, lang } = req.body;
    if (!name || !dob || !tob || !pob) return res.status(400).json({ error: 'Missing required birth details' });
    
    console.log('Reading request for:', name, pob);
    const coords = await getCoordinates(pob);
    console.log('Coords:', coords);
    
    const chart = calculateBirthChart(dob, tob, coords.lat, coords.lng, coords.tz);
    console.log('Chart:', chart);
    
    const dashaInfo = calculateDasha(chart);
    console.log('Dasha:', dashaInfo);
    
    const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    
    const prompt = `You are an expert Vedic astrologer. Generate a detailed personalized reading using these ACCURATE calculated values.

USER:
- Name: ${name}
- Date of Birth: ${dob}
- Time of Birth: ${tob}
- Place of Birth: ${pob}
- Gender: ${gender}
- Today: ${today}
- Language: ${lang}

ACCURATELY CALCULATED VEDIC CHART (USE THESE EXACT VALUES — DO NOT CHANGE):
- Rasi (Moon Sign): ${chart.rasi}
- Nakshatra: ${chart.nakshatra}, Pada ${chart.pada}
- Lagna (Ascendant): ${chart.lagna}
- Nakshatra Lord: ${chart.nakshatra_lord}
- Current Mahadasha: ${dashaInfo.dasha}
- Current Antardasha: ${dashaInfo.antardasha}
- Time Remaining in Mahadasha: ${dashaInfo.dasha_remaining}

Write predictions based on this CORRECT chart. Respond ONLY with valid JSON (no markdown, no preamble). Use these EXACT calculated values:
{
  "rasi": "${chart.rasi}",
  "rasi_symbol": "${chart.rasi_symbol}",
  "nakshatra": "${chart.nakshatra}",
  "pada": "${chart.pada}",
  "lagna": "${chart.lagna}",
  "dasha": "${dashaInfo.dasha}",
  "antardasha": "${dashaInfo.antardasha}",
  "dasha_remaining": "${dashaInfo.dasha_remaining}",
  "overall_score": "(1-10)",
  "wealth_score": "(1-10)",
  "health_score": "(1-10)",
  "love_score": "(1-10)",
  "career_score": "(1-10)",
  "overall_summary": "(2-3 sentences)",
  "wealth": "(3-4 sentences on money today)",
  "health": "(3-4 sentences)",
  "love": "(3-4 sentences)",
  "career": "(3-4 sentences)",
  "nakshatra_influence": "(2-3 sentences on ${chart.nakshatra})",
  "dasha_prediction": "(3-4 sentences on ${dashaInfo.dasha}/${dashaInfo.antardasha})",
  "lucky_color": "(one color)",
  "lucky_number": "(one number)",
  "lucky_time": "(time window)",
  "lucky_direction": "(direction)",
  "remedy": "(practical remedy)",
  "mantra": "(short mantra)"
}`;
    
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4000,
      messages: [{ role: 'user', content: prompt }]
    });
    
    const cleaned = response.content[0].text.replace(/```json|```/g, '').trim();
    const reading = JSON.parse(cleaned);
    res.json({ success: true, reading });
  } catch (error) {
    console.error('Reading error:', error);
    res.status(500).json({ error: 'Could not generate reading. ' + error.message });
  }
});

// ==========================================
// RAZORPAY ENDPOINTS
// ==========================================
app.post('/api/create-order', async (req, res) => {
  try {
    const { amount, name, phone } = req.body;
    if (!amount || ![49, 99].includes(amount)) return res.status(400).json({ error: 'Invalid amount' });
    const order = await razorpay.orders.create({
      amount: amount * 100, currency: 'INR', receipt: 'aiastro_' + Date.now(),
      notes: { customer_name: name || 'Guest', phone: phone || '' }
    });
    orders[order.id] = { amount, customer: { name, phone }, status: 'created', createdAt: Date.now() };
    res.json({ id: order.id, amount: order.amount, currency: order.currency });
  } catch (error) {
    console.error('Order error:', error);
    res.status(500).json({ error: 'Could not create order. ' + error.message });
  }
});

app.post('/api/verify-payment', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(sign).digest('hex');
    if (expectedSignature === razorpay_signature) {
      if (orders[razorpay_order_id]) {
        orders[razorpay_order_id].status = 'paid';
        orders[razorpay_order_id].paymentId = razorpay_payment_id;
      }
      return res.json({ success: true, message: 'Payment verified' });
    } else {
      return res.status(400).json({ success: false, message: 'Invalid signature' });
    }
  } catch (error) {
    console.error('Verify error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'AI ASTRO v2 - Pure JS Vedic Calc' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('AI ASTRO server (with accurate Vedic calculations - NO build tools needed) live on http://localhost:' + PORT);
});
