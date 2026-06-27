import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, ListGroup, Badge, Tabs, Tab, Alert } from 'react-bootstrap';
import axios from 'axios';
import io from 'socket.io-client';
import { useParams } from 'react-router-dom';

const GuestCollaborationPortal = () => {
  const [contributions, setContributions] = useState([]);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [contributionType, setContributionType] = useState('idea');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('decoration');
  const [comment, setComment] = useState('');
  const [activeContribution, setActiveContribution] = useState(null);
  const [crowdfundAmount, setCrowdfundAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [socket, setSocket] = useState(null);
  const [activeTab, setActiveTab] = useState('ideas');
  
  const { eventId } = useParams();
  
  // Connect to socket
  useEffect(() => {
    const newSocket = io('/guest-collab');
    setSocket(newSocket);
    
    // Join event room
    newSocket.emit('join-event', eventId);
    
    // Listen for new contributions
    newSocket.on('contribution-added', (contribution) => {
      setContributions(prevContributions => [...prevContributions, contribution]);
    });
    
    // Listen for new comments
    newSocket.on('comment-added', (data) => {
      setContributions(prevContributions => 
        prevContributions.map(contribution => 
          contribution._id === data.contributionId 
            ? { ...contribution, comments: [...contribution.comments, data.comment] } 
            : contribution
        )
      );
    });
    
    // Listen for new upvotes
    newSocket.on('upvote-added', (data) => {
      setContributions(prevContributions => 
        prevContributions.map(contribution => 
          contribution._id === data.contributionId 
            ? { ...contribution, upvotes: contribution.upvotes + 1 } 
            : contribution
        )
      );
    });
    
    return () => {
      newSocket.disconnect();
    };
  }, [eventId]);
  
  // Load contributions
  useEffect(() => {
    const fetchContributions = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`/api/guest-collaboration/event/${eventId}`);
        setContributions(res.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching contributions:', err);
        setError('Failed to load guest contributions');
        setLoading(false);
      }
    };
    
    if (eventId) {
      fetchContributions();
    }
  }, [eventId]);
  
  // Submit new contribution
  const submitContribution = async (e) => {
    e.preventDefault();
    
    if (!guestName.trim() || !guestEmail.trim() || !content.trim()) {
      setError('Please fill in all required fields');
      return;
    }
    
    try {
      const newContribution = {
        eventId,
        guestName,
        guestEmail,
        contributionType,
        content,
        category
      };
      
      const res = await axios.post('/api/guest-collaboration', newContribution);
      
      // Emit socket event
      if (socket) {
        socket.emit('new-contribution', {
          eventId,
          contribution: res.data
        });
      }
      
      // Update local state
      setContributions([...contributions, res.data]);
      
      // Reset form
      setContent('');
      setError('');
    } catch (err) {
      console.error('Error submitting contribution:', err);
      setError('Failed to submit contribution');
    }
  };
  
  // Add comment
  const addComment = async (contributionId) => {
    if (!comment.trim()) return;
    
    try {
      const res = await axios.post(`/api/guest-collaboration/comment/${contributionId}`, {
        user: guestName || 'Anonymous Guest',
        text: comment
      });
      
      // Emit socket event
      if (socket) {
        socket.emit('new-comment', {
          eventId,
          contributionId,
          comment: res.data.comments[res.data.comments.length - 1]
        });
      }
      
      // Update local state
      setContributions(contributions.map(contribution => 
        contribution._id === contributionId 
          ? res.data 
          : contribution
      ));
      
      // Reset form
      setComment('');
      setActiveContribution(null);
    } catch (err) {
      console.error('Error adding comment:', err);
      setError('Failed to add comment');
    }
  };
  
  // Upvote contribution
  const upvoteContribution = async (contributionId) => {
    try {
      const res = await axios.put(`/api/guest-collaboration/upvote/${contributionId}`);
      
      // Emit socket event
      if (socket) {
        socket.emit('new-upvote', {
          eventId,
          contributionId
        });
      }
      
      // Update local state
      setContributions(contributions.map(contribution => 
        contribution._id === contributionId 
          ? res.data 
          : contribution
      ));
    } catch (err) {
      console.error('Error upvoting contribution:', err);
      setError('Failed to upvote contribution');
    }
  };
  
  // Add crowdfunding
  const addCrowdfunding = async (contributionId) => {
    if (crowdfundAmount <= 0) return;
    
    try {
      const res = await axios.put(`/api/guest-collaboration/crowdfund/${contributionId}`, {
        amount: crowdfundAmount
      });
      
      // Update local state
      setContributions(contributions.map(contribution => 
        contribution._id === contributionId 
          ? res.data 
          : contribution
      ));
      
      // Reset form
      setCrowdfundAmount(0);
      setActiveContribution(null);
    } catch (err) {
      console.error('Error adding crowdfunding:', err);
      setError('Failed to add crowdfunding');
    }
  };
  
  // Filter contributions by type
  const filteredContributions = contributions.filter(contribution => {
    switch (activeTab) {
      case 'ideas':
        return contribution.contributionType === 'idea';
      case 'preferences':
        return contribution.contributionType === 'preference';
      case 'crowdfunding':
        return contribution.contributionType === 'crowdfunding';
      default:
        return true;
    }
  });
  
  if (loading) {
    return <div className="text-center mt-5">Loading guest collaboration portal...</div>;
  }
  
  return (
    <Container className="mt-4">
      <h2>Guest Collaboration Portal</h2>
      <p>Event ID: {eventId}</p>
      
      {error && <Alert variant="danger">{error}</Alert>}
      
      <Row className="mb-4">
        <Col md={4}>
          <Card>
            <Card.Header>
              <h4>Contribute</h4>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={submitContribution}>
                <Form.Group className="mb-3">
                  <Form.Label>Your Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Enter your name"
                    required
                  />
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Your Email</Form.Label>
                  <Form.Control
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                  />
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Contribution Type</Form.Label>
                  <Form.Select 
                    value={contributionType} 
                    onChange={(e) => setContributionType(e.target.value)}
                  >
                    <option value="idea">Idea</option>
                    <option value="preference">Preference</option>
                    <option value="crowdfunding">Crowdfunding</option>
                  </Form.Select>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Select 
                    value={category} 
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="decoration">Decoration</option>
                    <option value="food">Food & Drinks</option>
                    <option value="entertainment">Entertainment</option>
                    <option value="venue">Venue</option>
                    <option value="other">Other</option>
                  </Form.Select>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Content</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Share your idea, preference, or crowdfunding proposal"
                    required
                  />
                </Form.Group>
                
                <Button variant="primary" type="submit">
                  Submit
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={8}>
          <Card>
            <Card.Header>
              <Tabs
                activeKey={activeTab}
                onSelect={(k) => setActiveTab(k)}
                className="mb-3"
              >
                <Tab eventKey="ideas" title="Ideas" />
                <Tab eventKey="preferences" title="Preferences" />
                <Tab eventKey="crowdfunding" title="Crowdfunding" />
                <Tab eventKey="all" title="All" />
              </Tabs>
            </Card.Header>
            <Card.Body>
              {filteredContributions.length > 0 ? (
                filteredContributions.map(contribution => (
                  <Card key={contribution._id} className="mb-3">
                    <Card.Header>
                      <div className="d-flex justify-content-between align-items-center">
                        <span>
                          <strong>{contribution.guestName}</strong> - {contribution.category}
                        </span>
                        <Badge bg="info">
                          {contribution.contributionType}
                        </Badge>
                      </div>
                    </Card.Header>
                    <Card.Body>
                      <p>{contribution.content}</p>
                      
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => upvoteContribution(contribution._id)}
                        >
                          👍 Upvote ({contribution.upvotes})
                        </Button>
                        
                        <Button 
                          variant="outline-secondary" 
                          size="sm"
                          onClick={() => setActiveContribution(
                            activeContribution === contribution._id ? null : contribution._id
                          )}
                        >
                          💬 Comments ({contribution.comments.length})
                        </Button>
                        
                        {contribution.contributionType === 'crowdfunding' && (
                          <div>
                            <span className="me-2">
                              ${contribution.crowdfundAmount || 0} raised
                            </span>
                            <Button 
                              variant="outline-success" 
                              size="sm"
                              onClick={() => setActiveContribution(
                                activeContribution === `fund-${contribution._id}` 
                                  ? null 
                                  : `fund-${contribution._id}`
                              )}
                            >
                              💰 Contribute
                            </Button>
                          </div>
                        )}
                      </div>
                      
                      {activeContribution === `fund-${contribution._id}` && (
                        <div className="mb-3">
                          <Form.Group className="d-flex">
                            <Form.Control
                              type="number"
                              min="1"
                              value={crowdfundAmount}
                              onChange={(e) => setCrowdfundAmount(Number(e.target.value))}
                              placeholder="Amount ($)"
                              className="me-2"
                            />
                            <Button 
                              variant="success"
                              onClick={() => addCrowdfunding(contribution._id)}
                            >
                              Contribute
                            </Button>
                          </Form.Group>
                        </div>
                      )}
                      
                      {activeContribution === contribution._id && (
                        <div>
                          <h6>Comments:</h6>
                          <ListGroup className="mb-3">
                            {contribution.comments.length > 0 ? (
                              contribution.comments.map((comment, index) => (
                                <ListGroup.Item key={index}>
                                  <strong>{comment.user}:</strong> {comment.text}
                                </ListGroup.Item>
                              ))
                            ) : (
                              <ListGroup.Item>No comments yet</ListGroup.Item>
                            )}
                          </ListGroup>
                          
                          <Form.Group className="d-flex">
                            <Form.Control
                              type="text"
                              value={comment}
                              onChange={(e) => setComment(e.target.value)}
                              placeholder="Add a comment"
                              className="me-2"
                            />
                            <Button 
                              variant="primary"
                              onClick={() => addComment(contribution._id)}
                            >
                              Post
                            </Button>
                          </Form.Group>
                        </div>
                      )}
                    </Card.Body>
                    <Card.Footer className="text-muted">
                      Status: {contribution.status || 'Pending'}
                    </Card.Footer>
                  </Card>
                ))
              ) : (
                <p>No {activeTab !== 'all' ? activeTab : 'contributions'} available for this event.</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default GuestCollaborationPortal;