/**
 * Parse CSV string into array of objects
 * @param {string} csvString - The CSV string to parse
 * @returns {Array} - Array of objects with headers as keys
 */
export const parseCSV = (csvString) => {
  const lines = csvString.trim().split('\n');
  const headers = lines[0].split(',').map(header => header.trim());
  
  return lines.slice(1).map(line => {
    const values = line.split(',').map(value => value.trim());
    const obj = {};
    
    headers.forEach((header, index) => {
      let value = values[index] || '';
      
      // Remove quotes if present
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.slice(1, -1);
      }
      
      // Parse arrays (locations_served)
      if (header === 'locations_served' && value) {
        value = value.split(',').map(loc => loc.trim());
      }
      
      obj[header] = value;
    });
    
    return obj;
  });
};

/**
 * Convert CSV data to vendor locations object
 * @param {Array} csvData - Parsed CSV data
 * @returns {Object} - Vendor locations object
 */
export const csvToVendorLocations = (csvData) => {
  const vendorLocations = {};
  
  csvData.forEach(row => {
    vendorLocations[row.vendor_id] = {
      vendor_name: row.vendor_name,
      service_type: row.service_type,
      category: row.category,
      tier: row.tier,
      locations_served: Array.isArray(row.locations_served) ? row.locations_served : [row.locations_served],
      primary_location: row.primary_location
    };
  });
  
  return vendorLocations;
};

/**
 * Import CSV file and convert to vendor locations
 * @param {string} csvContent - CSV file content
 * @returns {Object} - Vendor locations object
 */
export const importVendorLocationsFromCSV = (csvContent) => {
  const csvData = parseCSV(csvContent);
  return csvToVendorLocations(csvData);
};

export default {
  parseCSV,
  csvToVendorLocations,
  importVendorLocationsFromCSV
}; 