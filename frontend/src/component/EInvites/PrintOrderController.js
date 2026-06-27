// backend/api/printOrderController.js
// Sample Node.js/Express backend implementation for printer submission

const express = require('express');
const router = express.Router();

// Sample printer database (replace with your actual database)
const printers = [
  {
    id: 'printer_001',
    name: 'Mumbai Print Hub',
    location: 'Mumbai',
    coordinates: { lat: 19.0760, lng: 72.8777 },
    email: 'mumbai@printhub.com',
    phone: '+91-9876543210',
    capacity: 100
  },
  {
    id: 'printer_002',
    name: 'Jaipur Card Prints',
    location: 'Jaipur',
    coordinates: { lat: 26.9124, lng: 75.7873 },
    email: 'jaipur@cardprints.com',
    phone: '+91-9876543211',
    capacity: 80
  },
  {
    id: 'printer_003',
    name: 'Delhi Design Studio',
    location: 'Delhi',
    coordinates: { lat: 28.7041, lng: 77.1025 },
    email: 'delhi@designstudio.com',
    phone: '+91-9876543212',
    capacity: 120
  }
];

// Helper function to calculate distance between two points
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Geocoding helper (you'll need to integrate with Google Maps API or similar)
async function getCoordinatesFromLocation(location) {
  // This is a simplified version - integrate with Google Maps Geocoding API
  const locationMap = {
    'mumbai': { lat: 19.0760, lng: 72.8777 },
    'jaipur': { lat: 26.9124, lng: 75.7873 },
    'delhi': { lat: 28.7041, lng: 77.1025 },
    'bangalore': { lat: 12.9716, lng: 77.5946 },
    'chennai': { lat: 13.0827, lng: 80.2707 }
  };
  
  const key = location.toLowerCase();
  return locationMap[key] || { lat: 19.0760, lng: 72.8777 }; // Default to Mumbai
}

// Find nearest printer based on location
async function findNearestPrinter(clientLocation) {
  try {
    const clientCoords = await getCoordinatesFromLocation(clientLocation);
    
    let nearestPrinter = null;
    let minDistance = Infinity;
    
    printers.forEach(printer => {
      const distance = calculateDistance(
        clientCoords.lat,
        clientCoords.lng,
        printer.coordinates.lat,
        printer.coordinates.lng
      );
      
      if (distance < minDistance) {
        minDistance = distance;
        nearestPrinter = { ...printer, distance };
      }
    });
    
    return nearestPrinter;
  } catch (error) {
    console.error('Error finding nearest printer:', error);
    return printers[0]; // Return first printer as fallback
  }
}

// POST endpoint to submit print order
router.post('/submit-print-order', async (req, res) => {
  try {
    const { 
      cardType, 
      cardTitle, 
      customizationData, 
      clientLocation, 
      timestamp 
    } = req.body;

    // Validation
    if (!cardType || !cardTitle || !customizationData || !clientLocation) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields' 
      });
    }

    // Find nearest printer
    const printer = await findNearestPrinter(clientLocation);

    // Create print job in database
    const printJob = {
      id: `job_${Date.now()}`,
      cardType,
      cardTitle,
      customizationData,
      clientLocation,
      printer: {
        id: printer.id,
        name: printer.name,
        location: printer.location
      },
      status: 'pending',
      createdAt: timestamp || new Date().toISOString(),
      estimatedDelivery: calculateDeliveryDate()
    };

    // Save to database (replace with your actual database save)
    // await db.collection('printJobs').insertOne(printJob);

    // Send email notification to printer
    await notifyPrinter(printer, printJob);

    // Send confirmation email to client (optional)
    // await sendClientConfirmation(printJob);

    // Return success response
    res.json({
      success: true,
      jobId: printJob.id,
      printer: {
        name: printer.name,
        location: printer.location,
        distance: `${Math.round(printer.distance)} km away`,
        estimatedDelivery: printJob.estimatedDelivery
      },
      message: 'Print order submitted successfully'
    });

  } catch (error) {
    console.error('Error submitting print order:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to submit print order',
      error: error.message 
    });
  }
});

// GET endpoint to check order status
router.get('/order-status/:jobId', async (req, res) => {
  try {
    const { jobId } = req.params;
    
    // Fetch from database
    // const job = await db.collection('printJobs').findOne({ id: jobId });
    
    // Mock response
    const job = {
      id: jobId,
      status: 'in_progress',
      estimatedDelivery: calculateDeliveryDate(),
      updates: [
        { timestamp: new Date().toISOString(), message: 'Order received' },
        { timestamp: new Date().toISOString(), message: 'Printing started' }
      ]
    };

    res.json({ success: true, job });
  } catch (error) {
    console.error('Error fetching order status:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch order status' 
    });
  }
});

// Helper function to calculate delivery date
function calculateDeliveryDate() {
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 3); // 3 days from now
  return deliveryDate.toISOString();
}

// Helper function to send notification to printer
async function notifyPrinter(printer, printJob) {
  // Implement email/SMS notification to printer
  console.log(`Notifying printer ${printer.name} about new job ${printJob.id}`);
  
  // Example using nodemailer (you'll need to configure this)
  /*
  const nodemailer = require('nodemailer');
  
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  const mailOptions = {
    from: 'noreply@einvite.com',
    to: printer.email,
    subject: `New Print Order: ${printJob.cardTitle}`,
    html: `
      <h2>New Print Order Received</h2>
      <p><strong>Job ID:</strong> ${printJob.id}</p>
      <p><strong>Card Type:</strong> ${printJob.cardType}</p>
      <p><strong>Card Title:</strong> ${printJob.cardTitle}</p>
      <p><strong>Client Location:</strong> ${printJob.clientLocation}</p>
      <h3>Customization Details:</h3>
      <pre>${JSON.stringify(printJob.customizationData, null, 2)}</pre>
      <p>Please process this order at your earliest convenience.</p>
    `
  };

  await transporter.sendMail(mailOptions);
  */
}

module.exports = router;

// Usage in main app.js:
// const printOrderRouter = require('./api/printOrderController');
// app.use('/api', printOrderRouter);