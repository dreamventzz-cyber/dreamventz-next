import React, { useState, useEffect } from 'react';
import { 
  Container, Box, Typography, Grid, Paper, Tabs, Tab, 
  Button, Divider, Card, CardContent, useTheme
} from '@mui/material';
import { 
  Timeline, TrendingUp, Category, 
  Storefront, Dashboard, Info
} from '@mui/icons-material';

// Import our marketplace evolution components
import DynamicPricingDisplay from './DynamicPricingDisplay';
import ServiceBundleRecommendation from './ServiceBundleRecommendation';
import VendorPerformanceMetrics from './VendorPerformanceMetrics';

const MarketplaceEvolution = () => {
  const theme = useTheme();
  const [tabValue, setTabValue] = useState(0);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedVendor, setSelectedVendor] = useState(null);
  
  // Mock data for demonstration
  const mockServices = [
    { id: 's1', name: 'Photography', type: 'service', vendorId: 'v1' },
    { id: 's2', name: 'Catering', type: 'service', vendorId: 'v2' },
    { id: 's3', name: 'Decoration', type: 'service', vendorId: 'v3' },
    { id: 's4', name: 'Music', type: 'service', vendorId: 'v4' }
  ];
  
  const mockVendors = [
    { id: 'v1', name: 'ClickPerfect Photography', type: 'vendor' },
    { id: 'v2', name: 'Gourmet Delights Catering', type: 'vendor' },
    { id: 'v3', name: 'Elegant Decor Solutions', type: 'vendor' },
    { id: 'v4', name: 'Harmony Music Productions', type: 'vendor' }
  ];

  useEffect(() => {
    // Set default selections
    if (mockServices.length > 0 && !selectedService) {
      setSelectedService(mockServices[0]);
    }
    
    if (mockVendors.length > 0 && !selectedVendor) {
      setSelectedVendor(mockVendors[0]);
    }
  }, []);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleServiceSelect = (service) => {
    setSelectedService(service);
    // Find the vendor for this service
    const vendor = mockVendors.find(v => v.id === service.vendorId);
    if (vendor) {
      setSelectedVendor(vendor);
    }
  };

  const handleVendorSelect = (vendor) => {
    setSelectedVendor(vendor);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 8 }}>
      <Paper 
        elevation={3} 
        sx={{ 
          p: 3, 
          borderRadius: 2,
          background: `linear-gradient(135deg, ${theme.palette.primary.light}22, ${theme.palette.secondary.light}22)`,
          mb: 4
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Storefront sx={{ fontSize: 40, color: theme.palette.primary.main, mr: 2 }} />
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Marketplace Evolution
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Discover our intelligent marketplace features powered by AI and data analytics
            </Typography>
          </Box>
        </Box>
        
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid item xs={12} md={4}>
            <FeatureCard 
              icon={<Timeline />}
              title="Dynamic Pricing Model"
              description="Smart pricing that adjusts based on demand, seasonality, and booking timing"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FeatureCard 
              icon={<Category />}
              title="Service Bundling Intelligence"
              description="AI-powered recommendations for optimal service combinations"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FeatureCard 
              icon={<TrendingUp />}
              title="Vendor Performance Metrics"
              description="Advanced analytics on vendor quality, reliability, and satisfaction"
            />
          </Grid>
        </Grid>
      </Paper>

      <Box sx={{ mb: 3 }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange} 
          variant="fullWidth"
          sx={{
            '& .MuiTab-root': {
              py: 2
            }
          }}
        >
          <Tab icon={<Timeline />} label="Dynamic Pricing" />
          <Tab icon={<Category />} label="Service Bundles" />
          <Tab icon={<TrendingUp />} label="Vendor Metrics" />
        </Tabs>
      </Box>

      <Box sx={{ mb: 4 }}>
        {tabValue === 0 && (
          <Box>
            <Typography variant="h6" gutterBottom>
              Dynamic Pricing Analysis
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Explore how prices fluctuate based on demand, seasonality, and booking timing. Make informed decisions to optimize your budget.
            </Typography>
            
            <Grid container spacing={2} sx={{ mb: 3 }}>
              {mockServices.map((service) => (
                <Grid item key={service.id} xs={6} sm={3}>
                  <Button 
                    variant={selectedService?.id === service.id ? "contained" : "outlined"}
                    fullWidth
                    onClick={() => handleServiceSelect(service)}
                    sx={{ py: 1 }}
                  >
                    {service.name}
                  </Button>
                </Grid>
              ))}
            </Grid>
            
            {selectedService && (
              <DynamicPricingDisplay serviceId={selectedService.id} serviceName={selectedService.name} />
            )}
          </Box>
        )}
        
        {tabValue === 1 && (
          <Box>
            <Typography variant="h6" gutterBottom>
              Service Bundle Recommendations
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Discover AI-powered service combinations optimized for your event type and budget. Get more value with intelligently bundled services.
            </Typography>
            
            <ServiceBundleRecommendation />
          </Box>
        )}
        
        {tabValue === 2 && (
          <Box>
            <Typography variant="h6" gutterBottom>
              Vendor Performance Analytics
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Make informed decisions with comprehensive vendor performance metrics. Evaluate reliability, quality, and customer satisfaction.
            </Typography>
            
            <Grid container spacing={2} sx={{ mb: 3 }}>
              {mockVendors.map((vendor) => (
                <Grid item key={vendor.id} xs={6} sm={3}>
                  <Button 
                    variant={selectedVendor?.id === vendor.id ? "contained" : "outlined"}
                    fullWidth
                    onClick={() => handleVendorSelect(vendor)}
                    sx={{ py: 1 }}
                  >
                    {vendor.name.split(' ')[0]}
                  </Button>
                </Grid>
              ))}
            </Grid>
            
            {selectedVendor && (
              <VendorPerformanceMetrics vendorId={selectedVendor.id} />
            )}
          </Box>
        )}
      </Box>
      
      <Paper sx={{ p: 3, borderRadius: 2, bgcolor: 'background.paper', border: `1px solid ${theme.palette.divider}` }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Info sx={{ mr: 1, color: theme.palette.info.main }} />
          <Typography variant="h6">
            About Marketplace Evolution
          </Typography>
        </Box>
        <Typography variant="body2" paragraph>
          Our Marketplace Evolution features leverage advanced AI and data analytics to transform how you plan and book services for your events. 
          The Dynamic Pricing Model helps you find the best deals by showing how prices change based on various factors. 
          Service Bundling Intelligence recommends optimal combinations of services tailored to your event type and budget.
          Vendor Performance Metrics provide comprehensive analytics on vendor quality, reliability, and customer satisfaction to help you make informed decisions.
        </Typography>
        <Typography variant="body2">
          These innovative features are designed to make your event planning experience more efficient, cost-effective, and successful.
        </Typography>
      </Paper>
    </Container>
  );
};

// Helper component for feature cards
const FeatureCard = ({ icon, title, description }) => {
  const theme = useTheme();
  
  return (
    <Card 
      elevation={2}
      sx={{ 
        height: '100%',
        transition: 'transform 0.3s',
        '&:hover': {
          transform: 'translateY(-5px)'
        }
      }}
    >
      <CardContent>
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          mb: 1.5,
          color: theme.palette.primary.main
        }}>
          {React.cloneElement(icon, { sx: { mr: 1 } })}
          <Typography variant="h6" component="h3">
            {title}
          </Typography>
        </Box>
        <Divider sx={{ mb: 1.5 }} />
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default MarketplaceEvolution;