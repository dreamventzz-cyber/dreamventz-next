import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Button, Form, ListGroup, Alert, Table, ProgressBar } from 'react-bootstrap';
import axios from 'axios';
import io from 'socket.io-client';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectLoggedInUser } from '../../component/UserLogin/authSlice';

const LiveEventDashboard = () => {
  const [eventManagement, setEventManagement] = useState(null);
  const [eventDetails, setEventDetails] = useState(null);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertSeverity, setAlertSeverity] = useState('info');
  const [newActivity, setNewActivity] = useState({
    time: '',
    activity: '',
    status: 'pending',
    responsibleVendor: ''
  });
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [socket, setSocket] = useState(null);
  
  const { eventId } = useParams();
  const user = useSelector(selectLoggedInUser);
  
  // Connect to socket
  useEffect(() => {
    const newSocket = io('/event-management');
    setSocket(newSocket);
    
    // Join event room
    newSocket.emit('join-event', eventId);
    
    // Listen for alert creation
    newSocket.on('alert-created', (data) => {
      setEventManagement(prevState => {
        if (!prevState) return prevState;
        
        return {
          ...prevState,
          alerts: [...prevState.alerts, {
            _id: data.alertId,
            message: data.message,
            severity: data.severity,
            timestamp: data.timestamp,
            resolved: false
          }]
        };
      });
    });
    
    // Listen for timeline updates
    newSocket.on('timeline-updated', (data) => {
      setEventManagement(prevState => {
        if (!prevState) return prevState;
        
        return {
          ...prevState,
          timeline: prevState.timeline.map(activity => 
            activity._id === data.activityId 
              ? { ...activity, status: data.status } 
              : activity
          )
        };
      });
    });
    
    // Listen for guest count updates
    newSocket.on('guest-count-updated', (data) => {
      setEventManagement(prevState => {
        if (!prevState) return prevState;
        
        return {
          ...prevState,
          guestCount: {
            ...prevState.guestCount,
            arrived: data.arrived
          }
        };
      });
    });
    
    return () => {
      newSocket.disconnect();
    };
  }, [eventId]);
  
  // Load event management data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Get event management data
        const eventManagementRes = await axios.get(`/api/event-management/${eventId}`);
        setEventManagement(eventManagementRes.data);
        
        // Get event details
        const eventDetailsRes = await axios.get(`/api/events/${eventId}`);
        setEventDetails(eventDetailsRes.data);
        
        // Get vendors for this event
        const vendorsRes = await axios.get(`/api/vendors/event/${eventId}`);
        setVendors(vendorsRes.data);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching event management data:', err);
        setError('Failed to load event management data');
        setLoading(false);
      }
    };
    
    if (eventId) {
      fetchData();
    }
  }, [eventId]);
  
  // Create alert
  const createAlert = async (e) => {
    e.preventDefault();
    
    if (!alertMessage.trim()) return;
    
    try {
      const res = await axios.post(`/api/event-management/alert/${eventId}`, {
        message: alertMessage,
        severity: alertSeverity
      });
      
      // Emit socket event
      if (socket) {
        socket.emit('create-alert', {
          eventId,
          message: alertMessage,
          severity: alertSeverity
        });
      }
      
      // Update local state
      setEventManagement({
        ...eventManagement,
        alerts: [...eventManagement.alerts, res.data.alerts[res.data.alerts.length - 1]]
      });
      
      // Reset form
      setAlertMessage('');
      setAlertSeverity('info');
    } catch (err) {
      console.error('Error creating alert:', err);
      setError('Failed to create alert');
    }
  };
  
  // Resolve alert
  const resolveAlert = async (alertId) => {
    try {
      await axios.put(`/api/event-management/alert/${eventId}/${alertId}`, {
        resolvedBy: user ? user._id : 'Unknown'
      });
      
      // Update local state
      setEventManagement({
        ...eventManagement,
        alerts: eventManagement.alerts.map(alert => 
          alert._id === alertId 
            ? { ...alert, resolved: true, resolvedBy: user ? user._id : 'Unknown', resolvedAt: Date.now() } 
            : alert
        )
      });
    } catch (err) {
      console.error('Error resolving alert:', err);
      setError('Failed to resolve alert');
    }
  };
  
  // Add timeline activity
  const addTimelineActivity = async (e) => {
    e.preventDefault();
    
    if (!newActivity.time || !newActivity.activity) return;
    
    try {
      const res = await axios.post(`/api/event-management/timeline/${eventId}`, newActivity);
      
      // Update local state
      setEventManagement({
        ...eventManagement,
        timeline: [...eventManagement.timeline, res.data.timeline[res.data.timeline.length - 1]]
      });
      
      // Reset form
      setNewActivity({
        time: '',
        activity: '',
        status: 'pending',
        responsibleVendor: ''
      });
    } catch (err) {
      console.error('Error adding timeline activity:', err);
      setError('Failed to add timeline activity');
    }
  };
  
  // Update timeline activity status
  const updateActivityStatus = async (activityId, status) => {
    try {
      await axios.put(`/api/event-management/timeline/${eventId}/${activityId}`, {
        status
      });
      
      // Emit socket event
      if (socket) {
        socket.emit('update-timeline', {
          eventId,
          activityId,
          status
        });
      }
      
      // Update local state
      setEventManagement({
        ...eventManagement,
        timeline: eventManagement.timeline.map(activity => 
          activity._id === activityId 
            ? { ...activity, status } 
            : activity
        )
      });
    } catch (err) {
      console.error('Error updating activity status:', err);
      setError('Failed to update activity status');
    }
  };
  
  // Update guest count
  const updateGuestCount = async (arrived) => {
    try {
      await axios.put(`/api/event-management/guests/${eventId}`, {
        arrived
      });
      
      // Emit socket event
      if (socket) {
        socket.emit('update-guest-count', {
          eventId,
          arrived
        });
      }
      
      // Update local state
      setEventManagement({
        ...eventManagement,
        guestCount: {
          ...eventManagement.guestCount,
          arrived
        }
      });
    } catch (err) {
      console.error('Error updating guest count:', err);
      setError('Failed to update guest count');
    }
  };
  
  // Get status badge color
  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'in-progress':
        return 'primary';
      case 'delayed':
        return 'warning';
      case 'cancelled':
        return 'danger';
      default:
        return 'secondary';
    }
  };
  
  // Get severity badge color
  const getSeverityBadgeColor = (severity) => {
    switch (severity) {
      case 'critical':
        return 'danger';
      case 'high':
        return 'warning';
      case 'medium':
        return 'info';
      case 'low':
        return 'secondary';
      default:
        return 'info';
    }
  };
  
  if (loading) {
    return <div className="text-center mt-5">Loading event management dashboard...</div>;
  }
  
  return (
    <Container fluid className="mt-4">
      <h2>Live Event Management Dashboard</h2>
      {eventDetails && (
        <h4>{eventDetails.name} - {new Date(eventDetails.date).toLocaleDateString()}</h4>
      )}
      
      {error && <Alert variant="danger">{error}</Alert>}
      
      <Row className="mb-4">
        <Col md={8}>
          <Card className="mb-4">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h4>Event Timeline</h4>
              <Badge bg={getStatusBadgeColor(eventManagement?.status || 'pending')}>
                {eventManagement?.status || 'Pending'}
              </Badge>
            </Card.Header>
            <Card.Body>
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Activity</th>
                    <th>Responsible</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {eventManagement?.timeline.map(activity => {
                    const responsibleVendor = vendors.find(v => v._id === activity.responsibleVendor);
                    
                    return (
                      <tr key={activity._id}>
                        <td>{activity.time}</td>
                        <td>{activity.activity}</td>
                        <td>{responsibleVendor ? responsibleVendor.name : 'N/A'}</td>
                        <td>
                          <Badge bg={getStatusBadgeColor(activity.status)}>
                            {activity.status}
                          </Badge>
                        </td>
                        <td>
                          <Form.Select 
                            size="sm"
                            value={activity.status}
                            onChange={(e) => updateActivityStatus(activity._id, e.target.value)}
                          >
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                            <option value="delayed">Delayed</option>
                            <option value="cancelled">Cancelled</option>
                          </Form.Select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
              
              <Form onSubmit={addTimelineActivity} className="mt-4">
                <Row>
                  <Col md={2}>
                    <Form.Group className="mb-3">
                      <Form.Label>Time</Form.Label>
                      <Form.Control
                        type="time"
                        value={newActivity.time}
                        onChange={(e) => setNewActivity({...newActivity, time: e.target.value})}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Activity</Form.Label>
                      <Form.Control
                        type="text"
                        value={newActivity.activity}
                        onChange={(e) => setNewActivity({...newActivity, activity: e.target.value})}
                        placeholder="Enter activity description"
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>Responsible Vendor</Form.Label>
                      <Form.Select
                        value={newActivity.responsibleVendor}
                        onChange={(e) => setNewActivity({...newActivity, responsibleVendor: e.target.value})}
                      >
                        <option value="">None</option>
                        {vendors.map(vendor => (
                          <option key={vendor._id} value={vendor._id}>
                            {vendor.name}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={2}>
                    <Form.Group className="mb-3">
                      <Form.Label>Status</Form.Label>
                      <Form.Select
                        value={newActivity.status}
                        onChange={(e) => setNewActivity({...newActivity, status: e.target.value})}
                      >
                        <option value="pending">Pending</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={1} className="d-flex align-items-end mb-3">
                    <Button variant="primary" type="submit">
                      Add
                    </Button>
                  </Col>
                </Row>
              </Form>
            </Card.Body>
          </Card>
          
          <Row>
            <Col md={6}>
              <Card className="mb-4">
                <Card.Header>
                  <h4>Guest Tracking</h4>
                </Card.Header>
                <Card.Body>
                  <div className="mb-3">
                    <h5>Expected: {eventManagement?.guestCount?.expected || 0}</h5>
                    <h5>Arrived: {eventManagement?.guestCount?.arrived || 0}</h5>
                    
                    <ProgressBar 
                      now={eventManagement?.guestCount?.expected ? 
                        (eventManagement.guestCount.arrived / eventManagement.guestCount.expected) * 100 : 0} 
                      label={`${eventManagement?.guestCount?.arrived || 0}/${eventManagement?.guestCount?.expected || 0}`}
                      className="mt-2"
                    />
                  </div>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>Update Arrived Guest Count</Form.Label>
                    <div className="d-flex">
                      <Form.Control
                        type="number"
                        min="0"
                        value={eventManagement?.guestCount?.arrived || 0}
                        onChange={(e) => updateGuestCount(Number(e.target.value))}
                        className="me-2"
                      />
                      <Button 
                        variant="outline-primary"
                        onClick={() => updateGuestCount((eventManagement?.guestCount?.arrived || 0) + 1)}
                      >
                        +1
                      </Button>
                    </div>
                  </Form.Group>
                </Card.Body>
              </Card>
            </Col>
            
            <Col md={6}>
              <Card className="mb-4">
                <Card.Header>
                  <h4>Weather Information</h4>
                </Card.Header>
                <Card.Body>
                  {eventManagement?.weatherInfo ? (
                    <>
                      <h5>Current Forecast: {eventManagement.weatherInfo.forecast}</h5>
                      <h5>Temperature: {eventManagement.weatherInfo.temperature}°F</h5>
                      <p className="text-muted">
                        Last updated: {new Date(eventManagement.weatherInfo.lastUpdated).toLocaleTimeString()}
                      </p>
                    </>
                  ) : (
                    <p>No weather information available</p>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Col>
        
        <Col md={4}>
          <Card className="mb-4">
            <Card.Header>
              <h4>Alerts & Issues</h4>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={createAlert} className="mb-4">
                <Form.Group className="mb-3">
                  <Form.Label>Create New Alert</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={alertMessage}
                    onChange={(e) => setAlertMessage(e.target.value)}
                    placeholder="Describe the alert or issue"
                    required
                  />
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Severity</Form.Label>
                  <Form.Select
                    value={alertSeverity}
                    onChange={(e) => setAlertSeverity(e.target.value)}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </Form.Select>
                </Form.Group>
                
                <Button variant="warning" type="submit">
                  Create Alert
                </Button>
              </Form>
              
              <h5>Active Alerts</h5>
              <ListGroup className="mb-4">
                {eventManagement?.alerts
                  .filter(alert => !alert.resolved)
                  .map(alert => (
                    <ListGroup.Item 
                      key={alert._id}
                      className="d-flex justify-content-between align-items-center"
                    >
                      <div>
                        <Badge bg={getSeverityBadgeColor(alert.severity)} className="me-2">
                          {alert.severity}
                        </Badge>
                        {alert.message}
                        <div className="text-muted small">
                          {new Date(alert.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                      <Button 
                        variant="outline-success" 
                        size="sm"
                        onClick={() => resolveAlert(alert._id)}
                      >
                        Resolve
                      </Button>
                    </ListGroup.Item>
                  ))}
                {eventManagement?.alerts.filter(alert => !alert.resolved).length === 0 && (
                  <ListGroup.Item>No active alerts</ListGroup.Item>
                )}
              </ListGroup>
              
              <h5>Resolved Issues</h5>
              <ListGroup>
                {eventManagement?.alerts
                  .filter(alert => alert.resolved)
                  .map(alert => (
                    <ListGroup.Item key={alert._id}>
                      <Badge bg={getSeverityBadgeColor(alert.severity)} className="me-2">
                        {alert.severity}
                      </Badge>
                      {alert.message}
                      <div className="text-muted small">
                        Resolved at {new Date(alert.resolvedAt).toLocaleTimeString()}
                      </div>
                    </ListGroup.Item>
                  ))}
                {eventManagement?.alerts.filter(alert => alert.resolved).length === 0 && (
                  <ListGroup.Item>No resolved issues</ListGroup.Item>
                )}
              </ListGroup>
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Header>
              <h4>Event Checklist</h4>
            </Card.Header>
            <Card.Body>
              <ListGroup>
                {eventManagement?.checklistItems.map(item => (
                  <ListGroup.Item 
                    key={item._id}
                    className="d-flex justify-content-between align-items-center"
                  >
                    <Form.Check
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => {
                        const updatedChecklist = eventManagement.checklistItems.map(checkItem => 
                          checkItem._id === item._id 
                            ? { ...checkItem, completed: !checkItem.completed } 
                            : checkItem
                        );
                        
                        axios.put(`/api/event-management/checklist/${eventId}`, {
                          checklistItems: updatedChecklist
                        }).then(() => {
                          setEventManagement({
                            ...eventManagement,
                            checklistItems: updatedChecklist
                          });
                        }).catch(err => {
                          console.error('Error updating checklist:', err);
                          setError('Failed to update checklist');
                        });
                      }}
                      label={item.task}
                      id={`checklist-${item._id}`}
                    />
                    {item.assignedTo && (
                      <Badge bg="info">
                        {vendors.find(v => v._id === item.assignedTo)?.name || 'Unknown'}
                      </Badge>
                    )}
                  </ListGroup.Item>
                ))}
                {eventManagement?.checklistItems.length === 0 && (
                  <ListGroup.Item>No checklist items</ListGroup.Item>
                )}
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default LiveEventDashboard;