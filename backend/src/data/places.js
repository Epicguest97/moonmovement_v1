/**
 * Places used to position companies on the startup map.
 *
 * The register gives a free-text state and city per company. We match the city
 * (within its state) to a known place below; if that fails we fall back to the
 * state's centroid and mark the company's precision as "state". Coordinates are
 * approximate city centres, good enough for bubbles, not for street maps.
 *
 * To place more cities precisely, add them to CITIES (and any spellings the
 * register uses to `aliases`), then re-run the importer.
 */

// [state name, lat, lng, ...aliases]
const STATES = [
  ['Andhra Pradesh', 15.9, 79.7],
  ['Arunachal Pradesh', 28.2, 94.7],
  ['Assam', 26.2, 92.9],
  ['Bihar', 25.9, 85.6],
  ['Chhattisgarh', 21.3, 81.9, 'chattisgarh'],
  ['Goa', 15.4, 74.0],
  ['Gujarat', 22.7, 71.6],
  ['Haryana', 29.1, 76.1],
  ['Himachal Pradesh', 31.9, 77.2],
  ['Jharkhand', 23.6, 85.3],
  ['Karnataka', 15.0, 75.7],
  ['Kerala', 10.4, 76.4],
  ['Madhya Pradesh', 23.5, 78.5],
  ['Maharashtra', 19.4, 76.1],
  ['Manipur', 24.8, 93.9],
  ['Meghalaya', 25.5, 91.4],
  ['Mizoram', 23.3, 92.8],
  ['Nagaland', 26.1, 94.5],
  ['Odisha', 20.5, 84.4, 'orissa'],
  ['Punjab', 30.9, 75.4],
  ['Rajasthan', 26.6, 73.8],
  ['Sikkim', 27.6, 88.5],
  ['Tamil Nadu', 11.0, 78.4],
  ['Telangana', 17.9, 79.0],
  ['Tripura', 23.8, 91.7],
  ['Uttar Pradesh', 27.0, 80.9],
  ['Uttarakhand', 30.1, 79.2, 'uttaranchal'],
  ['West Bengal', 23.0, 87.8],
  ['Andaman and Nicobar Islands', 11.7, 92.7, 'andaman & nicobar islands', 'andaman and nicobar'],
  ['Chandigarh', 30.73, 76.78],
  ['Dadra and Nagar Haveli and Daman and Diu', 20.4, 72.9, 'dadra and nagar haveli', 'daman and diu', 'dadra & nagar haveli and daman & diu'],
  ['Delhi', 28.65, 77.2, 'nct of delhi', 'new delhi', 'national capital territory of delhi'],
  ['Jammu and Kashmir', 33.5, 75.0, 'jammu & kashmir'],
  ['Ladakh', 34.2, 77.6],
  ['Lakshadweep', 10.6, 72.6],
  ['Puducherry', 11.94, 79.83, 'pondicherry'],
];

// [city, state, lat, lng, ...aliases]
const CITIES = [
  ['Bengaluru', 'Karnataka', 12.97, 77.59, 'bangalore', 'bengaluru urban', 'bangalore urban', 'bengaluru rural', 'bangalore rural'],
  ['Mysuru', 'Karnataka', 12.3, 76.64, 'mysore'],
  ['Mangaluru', 'Karnataka', 12.91, 74.86, 'mangalore', 'dakshina kannada'],
  ['Hubballi-Dharwad', 'Karnataka', 15.36, 75.12, 'hubli', 'hubballi', 'dharwad', 'hubli-dharwad', 'dharwar'],
  ['Belagavi', 'Karnataka', 15.85, 74.5, 'belgaum'],
  ['Mumbai', 'Maharashtra', 19.08, 72.88, 'bombay', 'mumbai suburban', 'mumbai city'],
  ['Thane', 'Maharashtra', 19.22, 72.98],
  ['Navi Mumbai', 'Maharashtra', 19.03, 73.03],
  ['Pune', 'Maharashtra', 18.52, 73.86],
  ['Nagpur', 'Maharashtra', 21.15, 79.09],
  ['Nashik', 'Maharashtra', 20.0, 73.79, 'nasik'],
  ['Chhatrapati Sambhajinagar', 'Maharashtra', 19.88, 75.34, 'aurangabad'],
  ['Kolhapur', 'Maharashtra', 16.7, 74.24],
  ['Solapur', 'Maharashtra', 17.66, 75.91],
  ['Amravati', 'Maharashtra', 20.93, 77.75],
  ['Delhi', 'Delhi', 28.61, 77.21, 'new delhi', 'south delhi', 'north delhi', 'east delhi', 'west delhi', 'central delhi',
    'south west delhi', 'north west delhi', 'north east delhi', 'south east delhi', 'shahdara', 'delhi ncr'],
  ['Gurugram', 'Haryana', 28.46, 77.03, 'gurgaon'],
  ['Faridabad', 'Haryana', 28.41, 77.32],
  ['Panchkula', 'Haryana', 30.69, 76.86],
  ['Karnal', 'Haryana', 29.69, 76.99],
  ['Hisar', 'Haryana', 29.15, 75.72, 'hissar'],
  ['Rohtak', 'Haryana', 28.9, 76.61],
  ['Sonipat', 'Haryana', 28.99, 77.02, 'sonepat'],
  ['Noida', 'Uttar Pradesh', 28.54, 77.39, 'gautam buddha nagar', 'gautam buddh nagar', 'greater noida'],
  ['Ghaziabad', 'Uttar Pradesh', 28.67, 77.45],
  ['Lucknow', 'Uttar Pradesh', 26.85, 80.95],
  ['Kanpur', 'Uttar Pradesh', 26.45, 80.33, 'kanpur nagar'],
  ['Varanasi', 'Uttar Pradesh', 25.32, 82.97, 'banaras', 'benares'],
  ['Prayagraj', 'Uttar Pradesh', 25.44, 81.85, 'allahabad'],
  ['Agra', 'Uttar Pradesh', 27.18, 78.01],
  ['Meerut', 'Uttar Pradesh', 28.98, 77.71],
  ['Bareilly', 'Uttar Pradesh', 28.37, 79.43],
  ['Aligarh', 'Uttar Pradesh', 27.88, 78.08],
  ['Gorakhpur', 'Uttar Pradesh', 26.76, 83.37],
  ['Hyderabad', 'Telangana', 17.39, 78.49, 'secunderabad', 'rangareddy', 'ranga reddy', 'rangareddi', 'medchal', 'medchal malkajgiri', 'medchal-malkajgiri', 'sangareddy'],
  ['Warangal', 'Telangana', 17.97, 79.59, 'hanamkonda', 'warangal urban'],
  ['Karimnagar', 'Telangana', 18.44, 79.13],
  ['Chennai', 'Tamil Nadu', 13.08, 80.27, 'madras', 'kancheepuram', 'kanchipuram', 'chengalpattu', 'tiruvallur', 'thiruvallur'],
  ['Coimbatore', 'Tamil Nadu', 11.02, 76.96],
  ['Madurai', 'Tamil Nadu', 9.93, 78.12],
  ['Tiruchirappalli', 'Tamil Nadu', 10.8, 78.69, 'trichy', 'tiruchirapalli'],
  ['Salem', 'Tamil Nadu', 11.66, 78.15],
  ['Tiruppur', 'Tamil Nadu', 11.11, 77.34, 'tirupur'],
  ['Erode', 'Tamil Nadu', 11.34, 77.72],
  ['Vellore', 'Tamil Nadu', 12.92, 79.13],
  ['Kolkata', 'West Bengal', 22.57, 88.36, 'calcutta'],
  ['Howrah', 'West Bengal', 22.59, 88.31],
  ['Siliguri', 'West Bengal', 26.73, 88.4, 'darjeeling'],
  ['Durgapur', 'West Bengal', 23.55, 87.32, 'paschim bardhaman', 'asansol'],
  ['Ahmedabad', 'Gujarat', 23.02, 72.57],
  ['Gandhinagar', 'Gujarat', 23.22, 72.65],
  ['Surat', 'Gujarat', 21.17, 72.83],
  ['Vadodara', 'Gujarat', 22.31, 73.18, 'baroda'],
  ['Rajkot', 'Gujarat', 22.3, 70.8],
  ['Bhavnagar', 'Gujarat', 21.76, 72.15],
  ['Jamnagar', 'Gujarat', 22.47, 70.06],
  ['Anand', 'Gujarat', 22.56, 72.95],
  ['Jaipur', 'Rajasthan', 26.91, 75.79],
  ['Jodhpur', 'Rajasthan', 26.24, 73.02],
  ['Udaipur', 'Rajasthan', 24.59, 73.71],
  ['Kota', 'Rajasthan', 25.18, 75.83],
  ['Ajmer', 'Rajasthan', 26.45, 74.64],
  ['Bikaner', 'Rajasthan', 28.02, 73.31],
  ['Indore', 'Madhya Pradesh', 22.72, 75.86],
  ['Bhopal', 'Madhya Pradesh', 23.26, 77.41],
  ['Jabalpur', 'Madhya Pradesh', 23.18, 79.99],
  ['Gwalior', 'Madhya Pradesh', 26.22, 78.18],
  ['Ujjain', 'Madhya Pradesh', 23.18, 75.78],
  ['Chandigarh', 'Chandigarh', 30.73, 76.78],
  ['Mohali', 'Punjab', 30.7, 76.72, 'sas nagar', 'sahibzada ajit singh nagar', 's.a.s nagar', 's.a.s. nagar'],
  ['Ludhiana', 'Punjab', 30.9, 75.86],
  ['Amritsar', 'Punjab', 31.63, 74.87],
  ['Jalandhar', 'Punjab', 31.33, 75.58],
  ['Dehradun', 'Uttarakhand', 30.32, 78.03, 'dehra dun'],
  ['Haridwar', 'Uttarakhand', 29.95, 78.16, 'roorkee'],
  ['Kochi', 'Kerala', 9.93, 76.27, 'cochin', 'ernakulam'],
  ['Thiruvananthapuram', 'Kerala', 8.52, 76.94, 'trivandrum'],
  ['Kozhikode', 'Kerala', 11.26, 75.78, 'calicut'],
  ['Thrissur', 'Kerala', 10.53, 76.21, 'trichur'],
  ['Kollam', 'Kerala', 8.89, 76.61, 'quilon'],
  ['Kannur', 'Kerala', 11.87, 75.37],
  ['Visakhapatnam', 'Andhra Pradesh', 17.69, 83.22, 'vizag', 'vishakhapatnam'],
  ['Vijayawada', 'Andhra Pradesh', 16.51, 80.65, 'krishna', 'ntr'],
  ['Guntur', 'Andhra Pradesh', 16.31, 80.44],
  ['Tirupati', 'Andhra Pradesh', 13.63, 79.42],
  ['Nellore', 'Andhra Pradesh', 14.44, 79.99, 'sri potti sriramulu nellore', 'spsr nellore'],
  ['Kakinada', 'Andhra Pradesh', 16.99, 82.25, 'east godavari'],
  ['Bhubaneswar', 'Odisha', 20.3, 85.82, 'khordha', 'khurda', 'bhubaneshwar'],
  ['Cuttack', 'Odisha', 20.46, 85.88],
  ['Rourkela', 'Odisha', 22.26, 84.85, 'sundargarh'],
  ['Patna', 'Bihar', 25.59, 85.14],
  ['Muzaffarpur', 'Bihar', 26.12, 85.39],
  ['Gaya', 'Bihar', 24.79, 85.0],
  ['Ranchi', 'Jharkhand', 23.34, 85.31],
  ['Jamshedpur', 'Jharkhand', 22.8, 86.2, 'east singhbhum', 'purbi singhbhum'],
  ['Dhanbad', 'Jharkhand', 23.8, 86.43],
  ['Raipur', 'Chhattisgarh', 21.25, 81.63],
  ['Bilaspur', 'Chhattisgarh', 22.08, 82.14],
  ['Guwahati', 'Assam', 26.14, 91.74, 'kamrup metropolitan', 'kamrup metro', 'kamrup'],
  ['Panaji', 'Goa', 15.49, 73.83, 'north goa', 'panjim'],
  ['Margao', 'Goa', 15.27, 73.96, 'south goa', 'madgaon'],
  ['Shimla', 'Himachal Pradesh', 31.1, 77.17],
  ['Jammu', 'Jammu and Kashmir', 32.73, 74.86],
  ['Srinagar', 'Jammu and Kashmir', 34.08, 74.8],
  ['Leh', 'Ladakh', 34.16, 77.58],
  ['Puducherry', 'Puducherry', 11.94, 79.83, 'pondicherry'],
  ['Imphal', 'Manipur', 24.82, 93.94, 'imphal west', 'imphal east'],
  ['Shillong', 'Meghalaya', 25.58, 91.89, 'east khasi hills'],
  ['Agartala', 'Tripura', 23.83, 91.29, 'west tripura'],
  ['Aizawl', 'Mizoram', 23.73, 92.72],
  ['Kohima', 'Nagaland', 25.67, 94.11],
  ['Dimapur', 'Nagaland', 25.91, 93.73],
  ['Itanagar', 'Arunachal Pradesh', 27.08, 93.61, 'papum pare'],
  ['Gangtok', 'Sikkim', 27.33, 88.61, 'east sikkim'],
  ['Port Blair', 'Andaman and Nicobar Islands', 11.62, 92.73, 'south andaman', 'sri vijaya puram'],
  ['Silvassa', 'Dadra and Nagar Haveli and Daman and Diu', 20.27, 73.01],
  ['Daman', 'Dadra and Nagar Haveli and Daman and Diu', 20.42, 72.83],
  ['Kavaratti', 'Lakshadweep', 10.57, 72.64],
];

const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const slugify = (s) => norm(s).replace(/\s+/g, '-');

// Common suffixes in district-style city names: "Pune District", "Lucknow Urban"
const SUFFIX = /\s+(district|dist|urban|rural|city|metropolitan|metro|nagar nigam|municipal corporation)$/;

const states = STATES.map(([name, lat, lng, ...aliases]) => ({
  slug: `state-${slugify(name)}`,
  name,
  state: name,
  lat,
  lng,
  precision: 'state',
  keys: [name, ...aliases].map(norm),
}));

const stateByKey = new Map();
for (const s of states) for (const k of s.keys) stateByKey.set(k, s);

const cities = CITIES.map(([name, state, lat, lng, ...aliases]) => ({
  slug: slugify(name),
  name,
  state,
  lat,
  lng,
  precision: 'city',
  keys: [name, ...aliases].map(norm),
}));

// key: "<state>|<city key>"
const cityByKey = new Map();
for (const c of cities) {
  const st = stateByKey.get(norm(c.state));
  if (!st) throw new Error(`places.js: unknown state "${c.state}" for ${c.name}`);
  for (const k of c.keys) cityByKey.set(`${st.slug}|${k}`, c);
}

const placeBySlug = new Map([...states, ...cities].map((p) => [p.slug, p]));

const findState = (stateName) => stateByKey.get(norm(stateName)) || null;

/**
 * Resolve a register row's (state, city) to a place.
 * Returns { place, precision } or null when even the state is unknown.
 */
function resolvePlace(stateName, cityName) {
  const st = findState(stateName);
  if (!st) {
    // Some rows put a city in the state column; try every state for an unambiguous match
    return null;
  }
  const k = norm(cityName);
  const hit = cityByKey.get(`${st.slug}|${k}`) || cityByKey.get(`${st.slug}|${k.replace(SUFFIX, '')}`);
  if (hit) return { place: hit, precision: 'city' };
  return { place: st, precision: 'state' };
}

const getPlace = (slug) => placeBySlug.get(slug) || null;

const haversineKm = (a, b) => {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

module.exports = { resolvePlace, getPlace, findState, haversineKm, slugify, norm, allPlaces: [...placeBySlug.values()] };
