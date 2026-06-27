export const LOCALITY_PROXIMITY = {
  "Vikhroli": ["Bhandup", "Ghatkopar", "Kanjurmarg", "Powai", "Mulund"],
  "Dadar": ["Matunga", "Parel", "Sion", "Wadala", "Lower Parel"],
  "Bandra": ["Bandra West", "Bandra East", "Khar", "Santacruz", "Juhu", "Vile Parle", "Andheri"],
  "Andheri": ["Andheri West", "Andheri East", "Jogeshwari", "Vile Parle", "Santacruz", "Versova", "Goregaon"],
  "Koramangala": ["BTM Layout", "HSR Layout", "Indiranagar", "Madiwala", "Jayanagar"],
  "Indiranagar": ["Koramangala", "Whitefield", "Marathahalli", "Bellandur", "HAL"],
  "Connaught Place": ["Karol Bagh", "Paharganj", "Rajouri Garden", "Janakpuri"],
  "Sector 18": ["Sector 15", "Sector 22", "Sector 27", "Sector 29", "Sector 37"],
  "Vashi": ["Sanpada", "Nerul", "Turbhe", "Kopar Khairane", "Ghansoli"],
  "Banjara Hills": ["Jubilee Hills", "Madhapur", "Kondapur", "Gachibowli"],
  "Koregaon Park": ["Kalyani Nagar", "Kharadi", "Viman Nagar", "Hadapsar"],
  "Salt Lake": ["New Town", "Dum Dum", "Lake Town"],
  "CG Road": ["Navrangpura", "Ambawadi", "Satellite", "Vastrapur"],
  "Malleswaram": ["Rajajinagar", "Yeshwanthpur", "Hebbal", "RT Nagar"],
  "Thane West": ["Thane East", "Wagle Estate", "Majiwada", "Ghodbunder Road"],
  "Kharghar": ["Belapur", "Kamothe", "Panvel", "Ulwe", "Taloja"],
  "Hinjewadi": ["Baner", "Aundh", "Wakad", "Pimple Saudagar"],
  "Electronic City": ["Begur", "Hosa Road", "Chandapura", "Sarjapur Road"],
  "Adyar": ["Thiruvanmiyur", "Velachery", "Guindy", "Mylapore"],
  "Bopal": ["Satellite", "Thaltej", "SG Highway", "Prahlad Nagar"]
};

/**
 * Sorts an array of items (vendors/venues) based on locality priority.
 * Priority 1: Exact match in locality field or address string
 * Priority 2: Nearby locality match using proximity map
 * Priority 3: City-wide results
 * 
 * @param {Array} items - The list to sort
 * @param {string} targetLocality - The user's selected locality
 * @returns {Array} - The sorted list
 */
export const sortByLocalityPriority = (items, targetLocality) => {
  if (!targetLocality || !items || items.length === 0) return items;

  const normalizedTarget = targetLocality.toLowerCase().trim();
  const nearby = (LOCALITY_PROXIMITY[targetLocality] || []).map(l => l.toLowerCase());

  return [...items].sort((a, b) => {
    const scoreA = getLocalityScore(a, normalizedTarget, nearby);
    const scoreB = getLocalityScore(b, normalizedTarget, nearby);
    return scoreA - scoreB;
  });
};

const getLocalityScore = (item, target, nearby) => {
  const address = (item.address || item.location || '').toLowerCase();
  const itemLocality = (item.locality || '').toLowerCase();

  // Priority 1: Exact match
  if (itemLocality === target || address.includes(target)) {
    return 1;
  }

  // Priority 2: Nearby localities
  if (nearby.some(n => itemLocality === n || address.includes(n))) {
    return 2;
  }

  // Priority 3: Others
  return 3;
};
