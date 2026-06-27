import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Button, Form, ListGroup, Alert } from 'react-bootstrap';
import axios from 'axios';
import io from 'socket.io-client';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectLoggedInUser } from '../../component/UserLogin/authSlice';

const VendorSyncDashboard = () => {
  const [vendorSync, setVendorSync] = useState(null);
  const [otherVendors, setOtherVendors] = useState([]);
  const [status, setStatus] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [newTask, setNewTask] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [socket, setSocket] = useState(null);
  
  const { eventId } = useParams();
  const user = useSelector(selectLoggedInUser);
  
  // Connect to socket
  useEffect(() => {
    const newSocket = io('/vendor-sync');
    setSocket(newSocket);
    
    // Join event room
    newSocket.emit('join-event', eventId);
    
    // Listen for status updates
    newSocket.on('status-updated', (data) => {
      setOtherVendors(prevVendors => 
        prevVendors.map(vendor => 
          vendor.vendorId === data.vendorId 
            ? { ...vendor, status: data.status, statusMessage: data.statusMessage } 
            : vendor
        )
      );
    });
    
    // Listen for task updates
    newSocket.on('task-updated', (data) => {
      if (user && user._id === data.vendorId) {
        setVendorSync(prevSync => {
          if (!prevSync) return prevSync;
          
          return {
            ...prevSync,
            tasks: prevSync.tasks.map(task => 
              task._id === data.taskId 
                ? { ...task, completed: data.completed } 
                : task
            )
          };
        });
      } else {
        // Update other vendor's task
        setOtherVendors(prevVendors => 
          prevVendors.map(vendor => {
            if (vendor.vendorId === data.vendorId) {
              return {
                ...vendor,
                tasks: vendor.tasks.map(task => 
                  task._id === data.taskId 
                    ? { ...task, completed: data.completed } 
                    : task
                )
              };
            }
            return vendor;
          })
        );
      }
    });
    
    return () => {
      newSocket.disconnect();
    };
  }, [eventId, user]);
  
  // Load vendor sync data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Get current vendor's sync data
        if (user && user._id) {
          const vendorRes = await axios.get(`/api/vendor-sync/vendor/${user._id}/event/${eventId}`);
          setVendorSync(vendorRes.data);
          setStatus(vendorRes.data.status);
          setStatusMessage(vendorRes.data.statusMessage);
        }
        
        // Get all vendors for this event
        const allVendorsRes = await axios.get(`/api/vendor-sync/event/${eventId}`);
        // Filter out current vendor
        const filteredVendors = allVendorsRes.data.filter(
          vendor => user && vendor.vendorId !== user._id
        );
        setOtherVendors(filteredVendors);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching vendor sync data:', err);
        setError('Failed to load vendor synchronization data');
        setLoading(false);
      }
    };
    
    if (eventId && user) {
      fetchData();
    }
  }, [eventId, user]);
  
  // Update vendor status
  const updateStatus = async () => {
    try {
      await axios.put(`/api/vendor-sync/status/${vendorSync._id}`, {
        status,
        statusMessage
      });
      
      // Emit socket event
      if (socket) {
        socket.emit('update-status', {
          vendorId: user._id,
          eventId,
          status,
          statusMessage
        });
      }
      
      // Update local state
      setVendorSync({ ...vendorSync, status, statusMessage });
    } catch (err) {
      console.error('Error updating status:', err);
      setError('Failed to update status');
    }
  };
  
  // Add new task
  const addTask = async (e) => {
    e.preventDefault();
    
    if (!newTask.trim()) return;
    
    try {
      const res = await axios.post(`/api/vendor-sync/task/${vendorSync._id}`, {
        description: newTask,
        completed: false
      });
      
      // Update local state
      setVendorSync({ ...vendorSync, tasks: [...vendorSync.tasks, res.data] });
      setNewTask('');
    } catch (err) {
      console.error('Error adding task:', err);
      setError('Failed to add task');
    }
  };
  
  // Toggle task completion
  const toggleTaskCompletion = async (taskId, completed) => {
    try {
      await axios.put(`/api/vendor-sync/task/${vendorSync._id}/${taskId}`, {
        completed: !completed
      });
      
      // Emit socket event
      if (socket) {
        socket.emit('update-task', {
          vendorId: user._id,
          eventId,
          taskId,
          completed: !completed
        });
      }
      
      // Update local state
      setVendorSync({
        ...vendorSync,
        tasks: vendorSync.tasks.map(task => 
          task._id === taskId 
            ? { ...task, completed: !completed } 
            : task
        )
      });
    } catch (err) {
      console.error('Error updating task:', err);
      setError('Failed to update task');
    }
  };
  
  // Get status badge color
  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'ready':
        return 'success';
      case 'in-progress':
        return 'primary';
      case 'delayed':
        return 'warning';
      case 'issue':
        return 'danger';
      default:
        return 'secondary';
    }
  };
  
  if (loading) {
    return <div className="text-center mt-5">Loading vendor synchronization data...</div>;
  }
  
  return (
    <Container className="mt-4">
      <h2>Vendor Synchronization Dashboard</h2>
      <p>Event ID: {eventId}</p>
      
      {error && <Alert variant="danger">{error}</Alert>}
      
      <Row className="mb-4">
        <Col md={6}>
          <Card>
            <Card.Header>
              <h4>My Status</h4>
            </Card.Header>
            <Card.Body>
              {vendorSync ? (
                <>
                  <Form>
                    <Form.Group className="mb-3">
                      <Form.Label>Current Status</Form.Label>
                      <Form.Select 
                        value={status} 
                        onChange={(e) => setStatus(e.target.value)}
                      >
                        <option value="ready">Ready</option>
                        <option value="in-progress">In Progress</option>
                        <option value="delayed">Delayed</option>
                        <option value="issue">Issue</option>
                      </Form.Select>
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Status Message</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        value={statusMessage}
                        onChange={(e) => setStatusMessage(e.target.value)}
                        placeholder="Provide details about your current status"
                      />
                    </Form.Group>
                    
                    <Button variant="primary" onClick={updateStatus}>
                      Update Status
                    </Button>
                  </Form>
                  
                  <hr />
                  
                  <h5>My Tasks</h5>
                  <ListGroup className="mb-3">
                    {vendorSync.tasks.map(task => (
                      <ListGroup.Item 
                        key={task._id}
                        className="d-flex justify-content-between align-items-center"
                      >
                        <div>
                          <Form.Check
                            type="checkbox"
                            checked={task.completed}
                            onChange={() => toggleTaskCompletion(task._id, task.completed)}
                            label={task.description}
                            id={`task-${task._id}`}
                          />
                        </div>
                        <Badge bg={task.completed ? 'success' : 'secondary'}>
                          {task.completed ? 'Completed' : 'Pending'}
                        </Badge>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                  
                  <Form onSubmit={addTask}>
                    <Form.Group className="mb-3">
                      <Form.Label>Add New Task</Form.Label>
                      <Form.Control
                        type="text"
                        value={newTask}
                        onChange={(e) => setNewTask(e.target.value)}
                        placeholder="Enter task description"
                      />
                    </Form.Group>
                    <Button variant="success" type="submit">
                      Add Task
                    </Button>
                  </Form>
                </>
              ) : (
                <p>No synchronization data available for this vendor.</p>
              )}
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6}>
          <Card>
            <Card.Header>
              <h4>Other Vendors</h4>
            </Card.Header>
            <Card.Body>
              {otherVendors.length > 0 ? (
                otherVendors.map(vendor => (
                  <Card key={vendor._id} className="mb-3">
                    <Card.Header>
                      <div className="d-flex justify-content-between align-items-center">
                        <span>{vendor.vendorName}</span>
                        <Badge bg={getStatusBadgeColor(vendor.status)}>
                          {vendor.status}
                        </Badge>
                      </div>
                    </Card.Header>
                    <Card.Body>
                      <p>{vendor.statusMessage}</p>
                      
                      <h6>Tasks:</h6>
                      <ListGroup>
                        {vendor.tasks.map(task => (
                          <ListGroup.Item key={task._id}>
                            <div className="d-flex justify-content-between align-items-center">
                              <span>{task.description}</span>
                              <Badge bg={task.completed ? 'success' : 'secondary'}>
                                {task.completed ? 'Completed' : 'Pending'}
                              </Badge>
                            </div>
                          </ListGroup.Item>
                        ))}
                      </ListGroup>
                      
                      {vendor.dependencies && vendor.dependencies.length > 0 && (
                        <>
                          <h6 className="mt-3">Dependencies:</h6>
                          <ListGroup>
                            {vendor.dependencies.map(dep => (
                              <ListGroup.Item key={dep._id}>
                                {dep.description}
                              </ListGroup.Item>
                            ))}
                          </ListGroup>
                        </>
                      )}
                    </Card.Body>
                  </Card>
                ))
              ) : (
                <p>No other vendors are synchronized for this event.</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default VendorSyncDashboard;