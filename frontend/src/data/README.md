# Location-Based Vendor Filtering System

This system allows vendors to be filtered based on the locations they serve, providing a better user experience by showing only relevant vendors to users based on their selected location.

## Files Structure

```
client/src/
├── data/
│   ├── vendor_locations.csv          # CSV file with vendor location data
│   └── README.md                     # This documentation
├── utils/
│   ├── vendorLocationFilter.js       # Location filtering utilities
│   └── csvParser.js                  # CSV parsing utilities
└── component/pricing plans/
    ├── ServiceSelection.jsx          # Updated with location filtering
    └── CustomPackage.jsx             # Updated to pass location data
```

## CSV Format

The `vendor_locations.csv` file contains the following columns:

- `vendor_id`: Unique identifier for the vendor
- `vendor_name`: Display name of the vendor
- `service_type`: Type of service (catering, decor, photography, etc.)
- `category`: Service category (indian, continental, traditional, etc.)
- `tier`: Service tier (basic, standard, premium)
- `locations_served`: Comma-separated list of locations the vendor serves
- `primary_location`: The vendor's primary/base location

### Example CSV Row:
```csv
vendor_id,vendor_name,service_type,category,tier,locations_served,primary_location
catering_indian_basic_1,Home Style Caterers,catering,indian,basic,"Mumbai, Navi Mumbai, Central Mumbai, South Mumbai",Mumbai
```

## Available Locations

The system supports the following locations:
- Mumbai (All Areas)
- Navi Mumbai
- Central Mumbai
- South Mumbai
- Pune
- Delhi
- Bangalore
- Chennai

## How It Works

1. **Location Selection**: Users select their event location in the EventBasics step
2. **Vendor Filtering**: The ServiceSelection component filters vendors based on the selected location
3. **Location Filter UI**: Users can further filter vendors by specific locations using the location filter component
4. **Vendor Cards**: Each vendor card shows their primary location and indicates if they serve multiple areas

## Key Features

### Location Filter Component
- Shows all available locations as filterable buttons
- Displays the number of available vendors for the selected location
- Allows users to clear the filter to see all vendors
- Shows a warning when no vendors are available for a selected location

### Vendor Cards
- Display the vendor's primary location
- Show "+X more areas" indicator if the vendor serves multiple locations
- Include location information in the vendor details

### Filtering Logic
- Vendors are filtered based on the `locations_served` field in the CSV
- If no location is selected, all vendors are shown
- The system checks if a vendor's `locations_served` array includes the selected location

## Adding New Vendors

To add new vendors with location data:

1. **Update the CSV file**: Add a new row to `vendor_locations.csv` with the vendor's location information
2. **Update VENDOR_DATA**: Add the vendor to the appropriate service category in the component files
3. **Test the filtering**: Verify that the vendor appears when the correct location is selected

### Example: Adding a New Catering Vendor

1. **CSV Entry**:
```csv
catering_indian_basic_3,New Catering Co.,catering,indian,basic,"Mumbai, Central Mumbai",Mumbai
```

2. **VENDOR_DATA Entry** (in CustomPackage.jsx and ServiceSelection.jsx):
```javascript
{
  id: 'catering_indian_basic_3',
  name: 'New Catering Co.',
  price: 400,
  priceType: 'per_plate',
  rating: 4.3,
  reviews: 78,
  location: 'Mumbai',
  description: 'Fresh and delicious catering',
  images: [
    '/images/catering/new_catering_1.jpg',
    '/images/catering/new_catering_2.jpg',
    '/images/catering/new_catering_3.jpg'
  ]
}
```

## Utility Functions

The `vendorLocationFilter.js` file provides several utility functions:

- `vendorServesLocation(vendorId, location)`: Check if a vendor serves a specific location
- `getVendorsForLocation(location)`: Get all vendor IDs that serve a location
- `filterVendorsByLocation(vendors, location)`: Filter an array of vendors by location
- `getVendorLocationData(vendorId)`: Get location data for a specific vendor
- `getVendorLocations(vendorId)`: Get all locations served by a vendor

## CSV Parser

The `csvParser.js` file provides utilities for parsing CSV data:

- `parseCSV(csvString)`: Parse a CSV string into an array of objects
- `csvToVendorLocations(csvData)`: Convert parsed CSV data to vendor locations object
- `importVendorLocationsFromCSV(csvContent)`: Import and convert CSV content to vendor locations

## Benefits

1. **Better User Experience**: Users only see vendors that can actually serve their location
2. **Reduced Confusion**: No more selecting vendors that can't provide services in the user's area
3. **Scalable**: Easy to add new locations and vendors by updating the CSV file
4. **Flexible**: Vendors can serve multiple locations, and the system handles this gracefully
5. **Maintainable**: Location data is centralized in a CSV file, making it easy to update

## Future Enhancements

Potential improvements to the system:

1. **Distance-based filtering**: Show vendors within a certain radius of the user's location
2. **Location preferences**: Allow users to set multiple preferred locations
3. **Vendor availability**: Add availability schedules for vendors in different locations
4. **Location-based pricing**: Different pricing for different locations
5. **Real-time location updates**: Update vendor availability based on real-time data 