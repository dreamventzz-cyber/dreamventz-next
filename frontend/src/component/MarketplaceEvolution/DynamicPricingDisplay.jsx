import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Chip, Grid, Divider, Button, Tooltip, CircularProgress } from '@mui/material';
import { LocalOffer, TrendingUp, TrendingDown, Event, CalendarToday } from '@mui/icons-material';
import { format } from 'date-fns';

const DynamicPricingDisplay = ({ 
  serviceId, 
  serviceType, 
  basePrice, 
  selectedDate, 
  quantity = 1,
  additionalServices = [],
  onPriceCalculated
}) => {
  const [pricingData, setPricingData] = useState(null);
  const [calculatedPrice, setCalculatedPrice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [priceBreakdown, setPriceBreakdown] = useState(null);

  useEffect(() => {
    // In a real implementation, this would fetch from your API
    const fetchPricingData = async () => {
      setLoading(true);
      try {
        // This would be an API call in production
        // const response = await fetch(`/api/dynamic-pricing/${serviceType}/${serviceId}`);
        // const data = await response.json();
        
        // Mock data for demonstration
        const mockData = {
          basePricePerUnit: basePrice,
          unit: serviceType === 'venue' ? 'day' : 'event',
          seasonalMultiplier: selectedDate && isHolidaySeason(selectedDate) ? 1.2 : 1.0,
          dayOfWeekMultiplier: selectedDate && (new Date(selectedDate).getDay() === 5 || new Date(selectedDate).getDay() === 6) ? 1.15 : 1.0,
          demandMultiplier: 1.05, // Slightly higher demand
          earlyBookingDiscount: daysTillEvent(selectedDate) > 90 ? 10 : 0,
          lastMinuteDiscount: daysTillEvent(selectedDate) < 14 ? 5 : 0,
          bundleDiscount: additionalServices.length >= 2 ? 8 : 0
        };
        
        setPricingData(mockData);
        calculatePrice(mockData);
      } catch (error) {
        console.error("Error fetching pricing data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (serviceId && serviceType && basePrice && selectedDate) {
      fetchPricingData();
    }
  }, [serviceId, serviceType, basePrice, selectedDate, quantity, additionalServices]);

  const isHolidaySeason = (date) => {
    const month = new Date(date).getMonth();
    // Consider November and December as holiday season
    return month === 10 || month === 11;
  };

  const daysTillEvent = (date) => {
    if (!date) return 0;
    const eventDate = new Date(date);
    const today = new Date();
    const diffTime = eventDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const calculatePrice = (data) => {
    if (!data) return;

    const baseTotal = data.basePricePerUnit * quantity;
    
    // Apply multipliers
    let adjustedPrice = baseTotal * data.seasonalMultiplier * data.dayOfWeekMultiplier * data.demandMultiplier;
    
    // Calculate discounts
    const earlyBookingDiscountAmount = adjustedPrice * (data.earlyBookingDiscount / 100);
    const lastMinuteDiscountAmount = adjustedPrice * (data.lastMinuteDiscount / 100);
    const bundleDiscountAmount = adjustedPrice * (data.bundleDiscount / 100);
    
    // Apply the highest discount only
    const highestDiscount = Math.max(earlyBookingDiscountAmount, lastMinuteDiscountAmount, bundleDiscountAmount);
    const finalPrice = adjustedPrice - highestDiscount;
    
    setCalculatedPrice(finalPrice);
    
    // Create price breakdown for transparency
    setPriceBreakdown({
      basePrice: baseTotal,
      seasonalAdjustment: baseTotal * (data.seasonalMultiplier - 1),
      dayOfWeekAdjustment: baseTotal * data.seasonalMultiplier * (data.dayOfWeekMultiplier - 1),
      demandAdjustment: baseTotal * data.seasonalMultiplier * data.dayOfWeekMultiplier * (data.demandMultiplier - 1),
      discount: highestDiscount,
      discountType: highestDiscount === earlyBookingDiscountAmount ? 'Early Booking' : 
                   highestDiscount === lastMinuteDiscountAmount ? 'Last Minute' : 
                   highestDiscount === bundleDiscountAmount ? 'Bundle' : 'None',
      discountPercentage: highestDiscount === earlyBookingDiscountAmount ? data.earlyBookingDiscount : 
                         highestDiscount === lastMinuteDiscountAmount ? data.lastMinuteDiscount : 
                         highestDiscount === bundleDiscountAmount ? data.bundleDiscount : 0,
      finalPrice
    });
    
    // Notify parent component of calculated price
    if (onPriceCalculated) {
      onPriceCalculated(finalPrice, priceBreakdown);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!pricingData || !calculatedPrice) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography color="text.secondary">
          Price information unavailable
        </Typography>
      </Box>
    );
  }

  return (
    <Card elevation={3} sx={{ mb: 3, overflow: 'visible' }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <LocalOffer sx={{ mr: 1 }} /> Dynamic Pricing
        </Typography>
        
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">Base Price:</Typography>
            <Typography variant="h6">₹{pricingData.basePricePerUnit.toLocaleString()} per {pricingData.unit}</Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">Final Price:</Typography>
            <Typography variant="h5" color="primary" sx={{ fontWeight: 'bold' }}>
              ₹{calculatedPrice.toLocaleString()}
            </Typography>
            {priceBreakdown && priceBreakdown.discountType !== 'None' && (
              <Chip 
                size="small" 
                color="success" 
                label={`${priceBreakdown.discountPercentage}% ${priceBreakdown.discountType} Discount`}
                sx={{ mt: 0.5 }}
              />
            )}
          </Grid>
        </Grid>
        
        <Divider sx={{ my: 2 }} />
        
        <Typography variant="subtitle2" gutterBottom>Price Factors:</Typography>
        
        <Grid container spacing={1}>
          {pricingData.seasonalMultiplier > 1 && (
            <Grid item xs={6} sm={4}>
              <Tooltip title="Higher pricing during peak season">
                <Chip 
                  icon={<TrendingUp />} 
                  label="Peak Season" 
                  color="warning"
                  size="small"
                  sx={{ mb: 1 }}
                />
              </Tooltip>
            </Grid>
          )}
          
          {pricingData.dayOfWeekMultiplier > 1 && (
            <Grid item xs={6} sm={4}>
              <Tooltip title="Weekend pricing applies">
                <Chip 
                  icon={<Event />} 
                  label="Weekend Rate" 
                  color="warning"
                  size="small"
                  sx={{ mb: 1 }}
                />
              </Tooltip>
            </Grid>
          )}
          
          {pricingData.demandMultiplier > 1 && (
            <Grid item xs={6} sm={4}>
              <Tooltip title="This date is in high demand">
                <Chip 
                  icon={<TrendingUp />} 
                  label="High Demand" 
                  color="warning"
                  size="small"
                  sx={{ mb: 1 }}
                />
              </Tooltip>
            </Grid>
          )}
          
          {pricingData.earlyBookingDiscount > 0 && (
            <Grid item xs={6} sm={4}>
              <Tooltip title={`Book early and save ${pricingData.earlyBookingDiscount}%`}>
                <Chip 
                  icon={<CalendarToday />} 
                  label="Early Bird" 
                  color="success"
                  size="small"
                  sx={{ mb: 1 }}
                />
              </Tooltip>
            </Grid>
          )}
          
          {pricingData.lastMinuteDiscount > 0 && (
            <Grid item xs={6} sm={4}>
              <Tooltip title={`Last minute discount of ${pricingData.lastMinuteDiscount}%`}>
                <Chip 
                  icon={<TrendingDown />} 
                  label="Last Minute" 
                  color="success"
                  size="small"
                  sx={{ mb: 1 }}
                />
              </Tooltip>
            </Grid>
          )}
          
          {pricingData.bundleDiscount > 0 && (
            <Grid item xs={6} sm={4}>
              <Tooltip title={`Bundle discount of ${pricingData.bundleDiscount}% when booking multiple services`}>
                <Chip 
                  icon={<LocalOffer />} 
                  label="Bundle Savings" 
                  color="success"
                  size="small"
                  sx={{ mb: 1 }}
                />
              </Tooltip>
            </Grid>
          )}
        </Grid>
        
        <Button 
          size="small" 
          sx={{ mt: 2 }} 
          onClick={() => alert('Price breakdown: ' + JSON.stringify(priceBreakdown, null, 2))}
        >
          View Price Breakdown
        </Button>
      </CardContent>
    </Card>
  );
};

export default DynamicPricingDisplay;