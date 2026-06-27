import React, { useState, useEffect } from 'react';
import { 
  Box, Card, CardContent, Typography, Grid, Button, Chip, 
  Divider, Rating, CircularProgress, Accordion, AccordionSummary, 
  AccordionDetails, List, ListItem, ListItemText, ListItemIcon
} from '@mui/material';
import { 
  ExpandMore, CheckCircle, LocalOffer, Recommend, 
  Favorite, TrendingUp, AttachMoney
} from '@mui/icons-material';

const ServiceBundleRecommendation = ({ 
  eventType, 
  budget, 
  preferences = {},
  onBundleSelect
}) => {
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBundle, setSelectedBundle] = useState(null);

  useEffect(() => {
    const fetchRecommendedBundles = async () => {
      setLoading(true);
      try {
        // In a real implementation, this would be an API call
        // const response = await fetch(`/api/service-bundles/recommendations?eventType=${eventType}&budget=${budget}`);
        // const data = await response.json();
        
        // Mock data for demonstration
        const mockBundles = [
          {
            id: 'bundle-1',
            name: 'Premium Wedding Package',
            description: 'Complete wedding solution with top-rated vendors',
            eventType: 'wedding',
            budgetCategory: 'premium',
            totalBasePrice: 250000,
            bundleDiscount: 15,
            finalPrice: 212500,
            recommendationScore: 92,
            services: [
              { 
                serviceType: 'venue', 
                name: 'Grand Ballroom', 
                description: 'Luxury venue with garden views',
                basePrice: 120000 
              },
              { 
                serviceType: 'catering', 
                name: 'Gourmet Delights', 
                description: 'Premium multi-cuisine catering',
                basePrice: 80000 
              },
              { 
                serviceType: 'photography', 
                name: 'Capture Moments', 
                description: 'Award-winning photography team',
                basePrice: 50000 
              }
            ],
            recommendationFactors: {
              popularity: 85,
              customerSatisfaction: 95,
              valueForMoney: 80,
              compatibility: 90
            },
            ratings: [
              { rating: 5, review: "Absolutely perfect combination of services!" },
              { rating: 5, review: "Saved us time and money with this bundle" },
              { rating: 4, review: "Great value, highly recommended" }
            ]
          },
          {
            id: 'bundle-2',
            name: 'Value Wedding Package',
            description: 'Balanced quality and affordability for your special day',
            eventType: 'wedding',
            budgetCategory: 'standard',
            totalBasePrice: 180000,
            bundleDiscount: 12,
            finalPrice: 158400,
            recommendationScore: 85,
            services: [
              { 
                serviceType: 'venue', 
                name: 'Riverside Hall', 
                description: 'Charming venue with scenic views',
                basePrice: 80000 
              },
              { 
                serviceType: 'catering', 
                name: 'Flavor Fusion', 
                description: 'Diverse menu options for all tastes',
                basePrice: 60000 
              },
              { 
                serviceType: 'photography', 
                name: 'Perfect Frames', 
                description: 'Experienced photography and videography',
                basePrice: 40000 
              }
            ],
            recommendationFactors: {
              popularity: 90,
              customerSatisfaction: 88,
              valueForMoney: 92,
              compatibility: 82
            },
            ratings: [
              { rating: 5, review: "Best value for money we found" },
              { rating: 4, review: "Great services at a reasonable price" }
            ]
          },
          {
            id: 'bundle-3',
            name: 'Intimate Wedding Collection',
            description: 'Perfect for smaller, more personal celebrations',
            eventType: 'wedding',
            budgetCategory: 'budget',
            totalBasePrice: 120000,
            bundleDiscount: 10,
            finalPrice: 108000,
            recommendationScore: 78,
            services: [
              { 
                serviceType: 'venue', 
                name: 'Garden Pavilion', 
                description: 'Intimate outdoor setting',
                basePrice: 50000 
              },
              { 
                serviceType: 'catering', 
                name: 'Home Flavors', 
                description: 'Quality catering for smaller groups',
                basePrice: 40000 
              },
              { 
                serviceType: 'photography', 
                name: 'Moment Catchers', 
                description: 'Talented photographers for your special day',
                basePrice: 30000 
              }
            ],
            recommendationFactors: {
              popularity: 75,
              customerSatisfaction: 85,
              valueForMoney: 90,
              compatibility: 70
            },
            ratings: [
              { rating: 5, review: "Perfect for our small wedding" },
              { rating: 4, review: "Great quality at an affordable price" }
            ]
          }
        ];
        
        // Filter bundles based on budget
        const filteredBundles = mockBundles.filter(bundle => 
          bundle.finalPrice <= budget * 1.1 && bundle.finalPrice >= budget * 0.7
        );
        
        // Sort by recommendation score
        const sortedBundles = filteredBundles.sort((a, b) => 
          b.recommendationScore - a.recommendationScore
        );
        
        setBundles(sortedBundles);
      } catch (error) {
        console.error("Error fetching bundle recommendations:", error);
        setBundles([]);
      } finally {
        setLoading(false);
      }
    };

    if (eventType && budget) {
      fetchRecommendedBundles();
    }
  }, [eventType, budget, preferences]);

  const handleBundleSelect = (bundle) => {
    setSelectedBundle(bundle);
    if (onBundleSelect) {
      onBundleSelect(bundle);
    }
  };

  const calculateAverageRating = (ratings) => {
    if (!ratings || ratings.length === 0) return 0;
    const sum = ratings.reduce((total, item) => total + item.rating, 0);
    return sum / ratings.length;
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (bundles.length === 0) {
    return (
      <Card elevation={3} sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            No Bundle Recommendations Available
          </Typography>
          <Typography variant="body2" color="text.secondary">
            We couldn't find any service bundles matching your criteria. Try adjusting your budget or preferences.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
        <Recommend sx={{ mr: 1 }} /> AI-Recommended Service Bundles
      </Typography>
      
      <Typography variant="body2" color="text.secondary" paragraph>
        Our AI has analyzed your event type, budget, and preferences to recommend these optimized service bundles.
      </Typography>
      
      {bundles.map((bundle) => (
        <Card 
          key={bundle.id} 
          elevation={selectedBundle?.id === bundle.id ? 6 : 2} 
          sx={{ 
            mb: 3, 
            border: selectedBundle?.id === bundle.id ? '2px solid #4caf50' : 'none',
            transition: 'all 0.3s ease'
          }}
        >
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={8}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Typography variant="h6">{bundle.name}</Typography>
                  {bundle.recommendationScore > 90 && (
                    <Chip 
                      size="small" 
                      color="primary" 
                      icon={<Favorite fontSize="small" />}
                      label="Top Pick" 
                      sx={{ ml: 1 }}
                    />
                  )}
                </Box>
                
                <Typography variant="body2" paragraph>
                  {bundle.description}
                </Typography>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Rating 
                    value={calculateAverageRating(bundle.ratings)} 
                    precision={0.5} 
                    readOnly 
                    size="small" 
                  />
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                    ({bundle.ratings.length} reviews)
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                  <Chip 
                    size="small" 
                    icon={<TrendingUp fontSize="small" />}
                    label={`${bundle.recommendationScore}% Match`} 
                    color="primary"
                  />
                  <Chip 
                    size="small" 
                    icon={<LocalOffer fontSize="small" />}
                    label={`${bundle.bundleDiscount}% Bundle Discount`} 
                    color="success"
                  />
                  <Chip 
                    size="small" 
                    icon={<AttachMoney fontSize="small" />}
                    label={bundle.budgetCategory.charAt(0).toUpperCase() + bundle.budgetCategory.slice(1)} 
                    variant="outlined"
                  />
                </Box>
              </Grid>
              
              <Grid item xs={12} sm={4} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                <Typography variant="body2" color="text.secondary">Bundle Price:</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography 
                    variant="body2" 
                    color="text.secondary" 
                    sx={{ textDecoration: 'line-through', mr: 1 }}
                  >
                    ₹{bundle.totalBasePrice.toLocaleString()}
                  </Typography>
                  <Typography variant="h6" color="primary" sx={{ fontWeight: 'bold' }}>
                    ₹{bundle.finalPrice.toLocaleString()}
                  </Typography>
                </Box>
                
                <Button 
                  variant={selectedBundle?.id === bundle.id ? "contained" : "outlined"} 
                  color="primary"
                  onClick={() => handleBundleSelect(bundle)}
                  sx={{ mt: 2 }}
                  fullWidth
                >
                  {selectedBundle?.id === bundle.id ? "Selected" : "Select Bundle"}
                </Button>
              </Grid>
            </Grid>
            
            <Divider sx={{ my: 2 }} />
            
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography>Included Services</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <List dense>
                  {bundle.services.map((service, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <CheckCircle color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText 
                        primary={service.name} 
                        secondary={
                          <>
                            <Typography variant="body2" component="span">
                              {service.description}
                            </Typography>
                            <Typography variant="body2" component="span" sx={{ display: 'block', color: 'text.secondary' }}>
                              ₹{service.basePrice.toLocaleString()}
                            </Typography>
                          </>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </AccordionDetails>
            </Accordion>
            
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography>Why We Recommend This</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="body2" color="text.secondary">Popularity</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                        {bundle.recommendationFactors.popularity}%
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="body2" color="text.secondary">Satisfaction</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                        {bundle.recommendationFactors.customerSatisfaction}%
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="body2" color="text.secondary">Value</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                        {bundle.recommendationFactors.valueForMoney}%
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="body2" color="text.secondary">Compatibility</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                        {bundle.recommendationFactors.compatibility}%
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};

export default ServiceBundleRecommendation;