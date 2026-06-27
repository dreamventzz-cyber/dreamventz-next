import Papa from 'papaparse';

// Function to fetch and parse CSV files
export const fetchCSV = async (filePath) => {
  try {
    const response = await fetch(filePath);
    const csvText = await response.text();
    
    const results = Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true
    });
    
    return results.data;
  } catch (error) {
    console.error(`Error fetching or parsing CSV: ${error}`);
    return [];
  }
};

// Function to get budget category based on budget amount
export const getBudgetCategory = (budget) => {
  if (!budget) return null;
  
  const budgetNum = parseInt(budget, 10);
  
  if (budgetNum < 100000) {
    return 'basic';
  } else if (budgetNum < 300000) {
    return 'standard';
  } else {
    return 'premium';
  }
};

// Function to filter venues by budget and location
export const filterVenuesByBudgetAndLocation = (venues, budget, location) => {
  if (!venues || !venues.length) return [];
  
  const budgetCategory = getBudgetCategory(budget);
  
  return venues.filter(venue => {
    // If no budget specified, don't filter by budget
    const budgetMatch = !budgetCategory || venue.budgetCategory === budgetCategory;
    
    // If no location specified, don't filter by location
    const locationMatch = !location || venue.location.toLowerCase() === location.toLowerCase();
    
    return budgetMatch && locationMatch;
  });
};

// Function to filter vendors by budget, service type, and location
export const filterVendorsByBudget = (vendors, budget, serviceType, location) => {
  if (!vendors || !vendors.length) return [];
  
  const budgetCategory = getBudgetCategory(budget);
  
  return vendors.filter(vendor => {
    // Filter by service type
    const serviceTypeMatch = !serviceType || vendor.serviceType === serviceType;
    
    // Filter by budget category
    const budgetMatch = !budgetCategory || vendor.budgetCategory === budgetCategory;
    
    // Filter by location
    const locationMatch = !location || vendor.location.toLowerCase() === location.toLowerCase();
    
    return serviceTypeMatch && budgetMatch && locationMatch;
  });
};