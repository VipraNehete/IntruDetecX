import React from 'react';
import { ListGroup, Badge, Button } from 'react-bootstrap';
import { blockIP } from '../utils/api';
import { toast } from 'react-toastify';

function AlertCard({ threat }) {
  const handleBlockIP = async () => {
    try {
      await blockIP(threat.src_ip);
      toast.success(`Blocked IP: ${threat.src_ip}`);
    } catch (error) {
      toast.error('Failed to block IP');
    }
  };

  const getSeverityBadge = () => {
    const severityColors = {
      high: 'danger',
      medium: 'warning',
      low: 'info'
    };
    return severityColors[threat.severity] || 'secondary';
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const getSeverityIcon = () => {
    const icons = {
      high: 'fa-exclamation-triangle',
      medium: 'fa-exclamation-circle',
      low: 'fa-info-circle'
    };
    return icons[threat.severity] || 'fa-question-circle';
  };

  return (
    <ListGroup.Item className={`alert-card-item border-start border-${getSeverityBadge()} border-3 mb-2`}>
      <div className="alert-card-content">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <div className="alert-type d-flex align-items-center">
            <i className={`fas ${getSeverityIcon()} me-2 text-${getSeverityBadge()}`}></i>
            <strong>{threat.threat_type}</strong>
          </div>
          <Badge bg={getSeverityBadge()}>
            {threat.severity.toUpperCase()}
          </Badge>
        </div>
        
        <div className="alert-details mb-3">
          <div className="row">
            <div className="col-md-6">
              <small className="text-muted">Source IP:</small><br />
              <code>{threat.src_ip}</code>
            </div>
            <div className="col-md-6">
              <small className="text-muted">Destination IP:</small><br />
              <code>{threat.dst_ip}</code>
            </div>
          </div>
          <div className="row mt-2">
            <div className="col-md-6">
              <small className="text-muted">Confidence:</small><br />
              <span className="fw-bold">{(threat.confidence * 100).toFixed(1)}%</span>
            </div>
            <div className="col-md-6">
              <small className="text-muted">Time:</small><br />
              <small>{formatTimestamp(threat.timestamp)}</small>
            </div>
          </div>
        </div>
        
        <div className="alert-actions d-flex gap-2">
          <Button 
            variant="outline-danger" 
            size="sm"
            onClick={handleBlockIP}
          >
            <i className="fas fa-ban me-1"></i>
            Block IP
          </Button>
          <Button 
            variant="outline-info" 
            size="sm"
            onClick={() => navigator.clipboard.writeText(threat.src_ip)}
          >
            <i className="fas fa-copy me-1"></i>
            Copy IP
          </Button>
        </div>
      </div>
    </ListGroup.Item>
  );
}

export default AlertCard;
