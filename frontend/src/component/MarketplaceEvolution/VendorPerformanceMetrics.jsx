import React, { useState, useEffect } from 'react';
import { 
  Box, Card, CardContent, Typography, Grid, Divider, 
  Rating, LinearProgress, Chip, Avatar, Tab, Tabs,
  List, ListItem, ListItemText, ListItemAvatar
} from '@mui/material';
import { 
  Verified, Speed, ThumbUp, AttachMoney, 
  AccessTime, Star, TrendingUp, EmojiEvents
} from '@mui/icons-material';

const VendorPerformanceMetrics = ({ vendorId, compact = false }) => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    const fetchVendorMetrics = async () => {
      setLoading(true);
      try {
        // In a real implementation, this would be an API call
        // const response = await fetch(`/api/vendor-metrics/${vendorId}`);
        // const data = await response.json();
        
        // Mock data for demonstration
        const mockData = {
          vendorId,
          overallScore: 87,
          reliability: {
            score: 92,
            metrics: {
              onTimeDelivery: 95,
              contractFulfillment: 98,
              responseTime: 4.2 // hours
            }
          },
          quality: {
            score: 89,
            metrics: {
              customerSatisfaction: 91,
              serviceQuality: 88,
              professionalism: 90
            }
          },
          value: {
            score: 82,
            metrics: {
              priceToQualityRatio: 85,
              valueAddedServices: 78
            }
          },
          reviews: {
            average: 4.7,
            count: 124,
            distribution: {
              oneStar: 2,
              twoStar: 3,
              threeStar: 8,
              fourStar: 25,
              fiveStar: 86
            },
            recentReviews: [
              {
                reviewId: 'r1',
                rating: 5,
                highlight: "Absolutely amazing service! They went above and beyond our expectations.",
                date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
              },
              {
                reviewId: 'r2',
                rating: 5,
                highlight: "Professional, punctual, and perfect execution. Highly recommend!",
                date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000)
              },
              {
                reviewId: 'r3',
                rating: 4,
                highlight: "Great service overall. Minor communication issues but excellent results.",
                date: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000)
              }
            ]
          },
          bookings: {
            total: 156,
            completed: 148,
            cancelled: 8,
            disputeRate: 2.5,
            repeatClientRate: 38
          },
          marketplace: {
            visibility: 78,
            clickThroughRate: 22,
            conversionRate: 8.5,
            averagePositionInSearch: 3.2
          },
          badges: [
            {
              name: 'top_rated',
              awardedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
              active: true
            },
            {
              name: 'reliable_vendor',
              awardedAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
              active: true
            },
            {
              name: 'quick_responder',
              awardedAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
              active: true
            }
          ]
        };
        
        setMetrics(mockData);
      } catch (error) {
        console.error("Error fetching vendor metrics:", error);
      } finally {
        setLoading(false);
      }
    };

    if (vendorId) {
      fetchVendorMetrics();
    }
  }, [vendorId]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const getBadgeIcon = (badgeName) => {
    switch (badgeName) {
      case 'top_rated': return <Star />;
      case 'reliable_vendor': return <Verified />;
      case 'quality_service': return <ThumbUp />;
      case 'best_value': return <AttachMoney />;
      case 'quick_responder': return <AccessTime />;
      case 'customer_favorite': return <EmojiEvents />;
      default: return <Star />;
    }
  };

  const getBadgeLabel = (badgeName) => {
    switch (badgeName) {
      case 'top_rated': return 'Top Rated';
      case 'reliable_vendor': return 'Reliable Vendor';
      case 'quality_service': return 'Quality Service';
      case 'best_value': return 'Best Value';
      case 'quick_responder': return 'Quick Responder';
      case 'customer_favorite': return 'Customer Favorite';
      default: return badgeName.replace('_', ' ');
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return 'success';
    if (score >= 75) return 'primary';
    if (score >= 60) return 'warning';
    return 'error';
  };

  if (loading) {
    return (
      <Box sx={{ p: 2 }}>
        <LinearProgress />
      </Box>
    );
  }

  if (!metrics) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography color="text.secondary">
          Vendor performance data unavailable
        </Typography>
      </Box>
    );
  }

  // Compact view for vendor cards
  if (compact) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
        <Chip 
          icon={<Speed />} 
          label={`${metrics.overallScore}% Performance`} 
          color={getScoreColor(metrics.overallScore)}
          size="small"
        />
        <Rating value={metrics.reviews.average} precision={0.1} readOnly size="small" />
        <Typography variant="body2" color="text.secondary">
          ({metrics.reviews.count})
        </Typography>
        {metrics.badges.slice(0, 1).map((badge) => (
          <Chip 
            key={badge.name}
            icon={getBadgeIcon(badge.name)} 
            label={getBadgeLabel(badge.name)}
            size="small"
            variant="outlined"
          />
        ))}
      </Box>
    );
  }

  return (
    <Card elevation={3}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <TrendingUp sx={{ mr: 1 }} /> Vendor Performance Metrics
        </Typography>
        
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={4} sx={{ textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">Overall Performance</Typography>
            <Box sx={{ position: 'relative', display: 'inline-flex' }}>
              <CircularProgressWithLabel value={metrics.overallScore} color={getScoreColor(metrics.overallScore)} />
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={8}>
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <Typography variant="body2" color="text.secondary">Reliability</Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={metrics.reliability.score} 
                  color={getScoreColor(metrics.reliability.score)}
                  sx={{ height: 8, borderRadius: 5, mb: 0.5 }}
                />
                <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                  {metrics.reliability.score}%
                </Typography>
              </Grid>
              
              <Grid item xs={4}>
                <Typography variant="body2" color="text.secondary">Quality</Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={metrics.quality.score} 
                  color={getScoreColor(metrics.quality.score)}
                  sx={{ height: 8, borderRadius: 5, mb: 0.5 }}
                />
                <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                  {metrics.quality.score}%
                </Typography>
              </Grid>
              
              <Grid item xs={4}>
                <Typography variant="body2" color="text.secondary">Value</Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={metrics.value.score} 
                  color={getScoreColor(metrics.value.score)}
                  sx={{ height: 8, borderRadius: 5, mb: 0.5 }}
                />
                <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                  {metrics.value.score}%
                </Typography>
              </Grid>
            </Grid>
            
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
              {metrics.badges.map((badge) => (
                <Chip 
                  key={badge.name}
                  icon={getBadgeIcon(badge.name)} 
                  label={getBadgeLabel(badge.name)}
                  color="primary"
                  variant="outlined"
                  size="small"
                />
              ))}
            </Box>
          </Grid>
        </Grid>
        
        <Divider sx={{ mb: 2 }} />
        
        <Tabs value={tabValue} onChange={handleTabChange} variant="fullWidth" sx={{ mb: 2 }}>
          <Tab label="Reviews" />
          <Tab label="Detailed Metrics" />
          <Tab label="Booking Stats" />
        </Tabs>
        
        {tabValue === 0 && (
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Box sx={{ mr: 2 }}>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  {metrics.reviews.average.toFixed(1)}
                </Typography>
                <Rating value={metrics.reviews.average} precision={0.1} readOnly />
                <Typography variant="body2" color="text.secondary">
                  {metrics.reviews.count} reviews
                </Typography>
              </Box>
              
              <Box sx={{ flexGrow: 1 }}>
                <ReviewDistributionBar 
                  label="5" 
                  value={(metrics.reviews.distribution.fiveStar / metrics.reviews.count) * 100} 
                  count={metrics.reviews.distribution.fiveStar}
                />
                <ReviewDistributionBar 
                  label="4" 
                  value={(metrics.reviews.distribution.fourStar / metrics.reviews.count) * 100} 
                  count={metrics.reviews.distribution.fourStar}
                />
                <ReviewDistributionBar 
                  label="3" 
                  value={(metrics.reviews.distribution.threeStar / metrics.reviews.count) * 100} 
                  count={metrics.reviews.distribution.threeStar}
                />
                <ReviewDistributionBar 
                  label="2" 
                  value={(metrics.reviews.distribution.twoStar / metrics.reviews.count) * 100} 
                  count={metrics.reviews.distribution.twoStar}
                />
                <ReviewDistributionBar 
                  label="1" 
                  value={(metrics.reviews.distribution.oneStar / metrics.reviews.count) * 100} 
                  count={metrics.reviews.distribution.oneStar}
                />
              </Box>
            </Box>
            
            <Typography variant="subtitle2" gutterBottom>Recent Reviews</Typography>
            <List>
              {metrics.reviews.recentReviews.map((review) => (
                <ListItem key={review.reviewId} alignItems="flex-start" sx={{ px: 0 }}>
                  <ListItemAvatar>
                    <Avatar>{review.rating}</Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Rating value={review.rating} size="small" readOnly />
                        <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                          {new Date(review.date).toLocaleDateString()}
                        </Typography>
                      </Box>
                    }
                    secondary={review.highlight}
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        )}
        
        {tabValue === 1 && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Typography variant="subtitle2" gutterBottom>Reliability Metrics</Typography>
              <MetricItem 
                label="On-Time Delivery" 
                value={metrics.reliability.metrics.onTimeDelivery} 
                unit="%" 
              />
              <MetricItem 
                label="Contract Fulfillment" 
                value={metrics.reliability.metrics.contractFulfillment} 
                unit="%" 
              />
              <MetricItem 
                label="Avg. Response Time" 
                value={metrics.reliability.metrics.responseTime} 
                unit="hrs" 
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Typography variant="subtitle2" gutterBottom>Quality Metrics</Typography>
              <MetricItem 
                label="Customer Satisfaction" 
                value={metrics.quality.metrics.customerSatisfaction} 
                unit="%" 
              />
              <MetricItem 
                label="Service Quality" 
                value={metrics.quality.metrics.serviceQuality} 
                unit="%" 
              />
              <MetricItem 
                label="Professionalism" 
                value={metrics.quality.metrics.professionalism} 
                unit="%" 
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Typography variant="subtitle2" gutterBottom>Value Metrics</Typography>
              <MetricItem 
                label="Price-Quality Ratio" 
                value={metrics.value.metrics.priceToQualityRatio} 
                unit="%" 
              />
              <MetricItem 
                label="Value-Added Services" 
                value={metrics.value.metrics.valueAddedServices} 
                unit="%" 
              />
            </Grid>
          </Grid>
        )}
        
        {tabValue === 2 && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>Booking Statistics</Typography>
              <MetricItem 
                label="Total Bookings" 
                value={metrics.bookings.total} 
                unit="" 
              />
              <MetricItem 
                label="Completed Bookings" 
                value={metrics.bookings.completed} 
                unit="" 
              />
              <MetricItem 
                label="Cancelled Bookings" 
                value={metrics.bookings.cancelled} 
                unit="" 
              />
              <MetricItem 
                label="Dispute Rate" 
                value={metrics.bookings.disputeRate} 
                unit="%" 
              />
              <MetricItem 
                label="Repeat Client Rate" 
                value={metrics.bookings.repeatClientRate} 
                unit="%" 
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>Marketplace Performance</Typography>
              <MetricItem 
                label="Visibility Score" 
                value={metrics.marketplace.visibility} 
                unit="%" 
              />
              <MetricItem 
                label="Click-Through Rate" 
                value={metrics.marketplace.clickThroughRate} 
                unit="%" 
              />
              <MetricItem 
                label="Conversion Rate" 
                value={metrics.marketplace.conversionRate} 
                unit="%" 
              />
              <MetricItem 
                label="Avg. Position in Search" 
                value={metrics.marketplace.averagePositionInSearch} 
                unit="" 
              />
            </Grid>
          </Grid>
        )}
      </CardContent>
    </Card>
  );
};

// Helper Components
const CircularProgressWithLabel = ({ value, color }) => {
  return (
    <Box sx={{ position: 'relative', display: 'inline-flex' }}>
      <Box
        sx={{
          position: 'relative',
          display: 'inline-flex',
          borderRadius: '50%',
          background: '#f5f5f5'
        }}
      >
        <svg width={100} height={100}>
          <circle
            cx={50}
            cy={50}
            r={45}
            fill="none"
            stroke="#e0e0e0"
            strokeWidth={8}
          />
          <circle
            cx={50}
            cy={50}
            r={45}
            fill="none"
            stroke="currentColor"
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={`${value * 2.83} 283`}
            strokeDashoffset={0}
            style={{ color: getColorForValue(value, color) }}
            transform="rotate(-90 50 50)"
          />
        </svg>
        <Box
          sx={{
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
            {value}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

const ReviewDistributionBar = ({ label, value, count }) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
      <Typography variant="body2" sx={{ mr: 1, width: 10 }}>
        {label}
      </Typography>
      <LinearProgress 
        variant="determinate" 
        value={value} 
        sx={{ 
          height: 8, 
          borderRadius: 5, 
          flexGrow: 1,
          backgroundColor: '#f0f0f0',
          '& .MuiLinearProgress-bar': {
            backgroundColor: '#ffc107'
          }
        }} 
      />
      <Typography variant="body2" sx={{ ml: 1, minWidth: 30 }}>
        {count}
      </Typography>
    </Box>
  );
};

const MetricItem = ({ label, value, unit }) => {
  return (
    <Box sx={{ mb: 1.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="body2" color="text.secondary">{label}</Typography>
        <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
          {value}{unit}
        </Typography>
      </Box>
      {unit === '%' && (
        <LinearProgress 
          variant="determinate" 
          value={value} 
          color={getScoreColor(value)}
          sx={{ height: 4, borderRadius: 5 }} 
        />
      )}
    </Box>
  );
};

// Helper function to get color based on value
const getColorForValue = (value, colorProp) => {
  if (colorProp) return `var(--mui-palette-${colorProp}-main)`;
  
  if (value >= 90) return '#4caf50';
  if (value >= 75) return '#2196f3';
  if (value >= 60) return '#ff9800';
  return '#f44336';
};

const getScoreColor = (score) => {
  if (score >= 90) return 'success';
  if (score >= 75) return 'primary';
  if (score >= 60) return 'warning';
  return 'error';
};

export default VendorPerformanceMetrics;