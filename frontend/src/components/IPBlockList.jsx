import React from 'react';
import { Card, ListGroup, Badge, Button } from 'react-bootstrap';
import { unblockIP } from '../utils/api';
import { toast } from 'react-toastify';

function IPBlockList({ blockedIPs }) {
  const handleUnblockIP = async (ip) => {
    try {
      await unblockIP(ip);
      toast.success(`Unblocked IP: ${ip}`);
      // Note: In a real app, you'd update the parent state
    } catch (error) {
      toast.error('Failed to unblock IP');
    }
  };

  const copyIP = (ip) => {
    navigator.clipboard.writeText(ip);
    toast.info(`Copied ${ip} to clipboard`);
  };

  const exportBlockList = () => {
    const content = blockedIPs.join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blocked-ips-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Block list exported');
  };

  return (
    <Card className="ip-block-card" style={{ position: 'sticky', top: '24px' }}>
      <Card.Header>
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">
            <i className="fas fa-ban me-2"></i>
            Blocked IPs
          </h5>
          <Badge bg="danger">{blockedIPs.length}</Badge>
        </div>
      </Card.Header>
      <Card.Body>
        {blockedIPs.length === 0 ? (
          <div className="no-blocked-ips text-center py-4">
            <i className="fas fa-shield-alt" style={{ fontSize: '48px', color: 'var(--success-green)', marginBottom: '12px' }}></i>
            <p className="text-muted mb-0">No blocked IPs</p>
          </div>
        ) : (
          <>
            <div className="ip-list-container" style={{ maxHeight: '400px', overflowY: 'auto' }}>
              <ListGroup variant="flush">
                {blockedIPs.map((ip, index) => (
                  <ListGroup.Item key={index} className="d-flex justify-content-between align-items-center py-2">
                    <code className="text-danger fw-bold">{ip}</code>
                    <div className="btn-group" role="group">
                      <Button
                        variant="link"
                        size="sm"
                        onClick={() => copyIP(ip)}
                        title="Copy IP"
                      >
                        <i className="fas fa-copy"></i>
                      </Button>
                      <Button
                        variant="link"
                        size="sm"
                        className="text-success"
                        onClick={() => handleUnblockIP(ip)}
                        title="Unblock IP"
                      >
                        <i className="fas fa-unlock"></i>
                      </Button>
                    </div>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            </div>
            <Button
              variant="outline-primary"
              size="sm"
              className="mt-3 w-100"
              onClick={exportBlockList}
            >
              <i className="fas fa-download me-2"></i>
              Export List
            </Button>
          </>
        )}
      </Card.Body>
    </Card>
  );
}

export default IPBlockList;
