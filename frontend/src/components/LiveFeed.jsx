import React from 'react';
import { Card, Badge, ListGroup } from 'react-bootstrap';
import AlertCard from './AlertCard';

function LiveFeed({ threats }) {
  return (
    <Card className="live-feed-card mb-4">
      <Card.Header>
        <div className="d-flex justify-content-between align-items-center">
          <h4 className="mb-0">
            <i className="fas fa-stream me-2"></i>
            Live Threat Feed
          </h4>
          <Badge bg="danger" className="pulse">
            {threats.length} Threats
          </Badge>
        </div>
      </Card.Header>
      <Card.Body>
        <div className="feed-container" style={{ maxHeight: '600px', overflowY: 'auto' }}>
          {threats.length === 0 ? (
            <div className="no-threats text-center py-5">
              <i className="fas fa-shield-alt" style={{ fontSize: '64px', color: 'var(--success-green)', marginBottom: '16px' }}></i>
              <p className="text-muted">No threats detected</p>
            </div>
          ) : (
            <ListGroup variant="flush">
              {threats.slice(0, 50).map((threat, index) => (
                <AlertCard key={`${threat.timestamp}-${index}`} threat={threat} />
              ))}
            </ListGroup>
          )}
        </div>
      </Card.Body>
    </Card>
  );
}

export default LiveFeed;
