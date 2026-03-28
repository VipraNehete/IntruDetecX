import React, { useState } from 'react';
import { Card, Row, Col, Badge, Button, ListGroup, Table, Accordion } from 'react-bootstrap';
import { toast } from 'react-toastify';

function WebsiteInfoCard({ results }) {
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const exportReport = () => {
    const reportText = JSON.stringify(results, null, 2);
    const blob = new Blob([reportText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `website-inspection-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Report exported successfully');
  };

  const getStatusBadge = (statusCode) => {
    if (statusCode >= 200 && statusCode < 300) return 'success';
    if (statusCode >= 300 && statusCode < 400) return 'warning';
    if (statusCode >= 400) return 'danger';
    return 'secondary';
  };

  return (
    <div className="website-info-container fade-in">
      {/* Export Button */}
      <div className="mb-3 text-end">
        <Button variant="outline-primary" onClick={exportReport}>
          <i className="fas fa-download me-2"></i>
          Export Full Report
        </Button>
      </div>

      {/* Overview Section */}
      <Card className="info-section-card mb-3">
        <Card.Header className="bg-primary text-white">
          <h5 className="mb-0">
            <i className="fas fa-globe me-2"></i>
            Overview
          </h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <div className="info-item mb-3">
                <label className="text-muted small">URL:</label>
                <div className="d-flex align-items-center gap-2">
                  <code className="flex-grow-1">{results.url}</code>
                  <Button 
                    size="sm" 
                    variant="link"
                    onClick={() => copyToClipboard(results.url)}
                  >
                    <i className="fas fa-copy"></i>
                  </Button>
                </div>
              </div>
              <div className="info-item mb-3">
                <label className="text-muted small">Status Code:</label>
                <div>
                  <Badge bg={getStatusBadge(results.overview?.status_code)}>
                    {results.overview?.status_code || 'N/A'}
                  </Badge>
                </div>
              </div>
              <div className="info-item mb-3">
                <label className="text-muted small">Response Time:</label>
                <div>
                  <span className="fw-bold">
                    {results.overview?.response_time?.toFixed(3)}s
                  </span>
                </div>
              </div>
            </Col>
            <Col md={6}>
              <div className="info-item mb-3">
                <label className="text-muted small">Page Title:</label>
                <div className="text-truncate">
                  {results.overview?.title || 'N/A'}
                </div>
              </div>
              <div className="info-item mb-3">
                <label className="text-muted small">Server:</label>
                <div>
                  <code>{results.overview?.server || 'Unknown'}</code>
                </div>
              </div>
              <div className="info-item mb-3">
                <label className="text-muted small">Content Length:</label>
                <div>
                  <span className="fw-bold">
                    {(results.overview?.content_length / 1024).toFixed(2)} KB
                  </span>
                </div>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Network Section */}
      <Card className="info-section-card mb-3">
        <Card.Header style={{ background: 'var(--blue)', color: 'white' }}>
          <h5 className="mb-0">
            <i className="fas fa-network-wired me-2"></i>
            Network Information
          </h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <div className="info-item mb-3">
                <label className="text-muted small">IP Address:</label>
                <div className="d-flex align-items-center gap-2">
                  <code className="flex-grow-1">{results.network?.ip || 'N/A'}</code>
                  <Button 
                    size="sm" 
                    variant="link"
                    onClick={() => copyToClipboard(results.network?.ip)}
                  >
                    <i className="fas fa-copy"></i>
                  </Button>
                </div>
              </div>
            </Col>
            <Col md={6}>
              <div className="info-item mb-3">
                <label className="text-muted small">Reverse DNS:</label>
                <div>
                  <code>{results.network?.reverse_dns || 'N/A'}</code>
                </div>
              </div>
            </Col>
          </Row>
          {results.network?.location && (
            <div className="info-item">
              <label className="text-muted small">Location:</label>
              <div>
                <i className="fas fa-map-marker-alt me-2"></i>
                {results.network.location.country || 'Unknown'}, {results.network.location.city || 'Unknown'}
              </div>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* DNS Section */}
      <Card className="info-section-card mb-3">
        <Card.Header style={{ background: 'var(--warning-orange)', color: 'white' }}>
          <h5 className="mb-0">
            <i className="fas fa-server me-2"></i>
            DNS Records
          </h5>
        </Card.Header>
        <Card.Body>
          <ListGroup variant="flush">
            <ListGroup.Item>
              <strong>A Records:</strong>
              <div className="mt-2">
                {results.dns?.a_records?.length > 0 ? (
                  results.dns.a_records.map((record, idx) => (
                    <Badge key={idx} bg="secondary" className="me-2 mb-1">{record}</Badge>
                  ))
                ) : (
                  <span className="text-muted">None found</span>
                )}
              </div>
            </ListGroup.Item>
            <ListGroup.Item>
              <strong>MX Records:</strong>
              <div className="mt-2">
                {results.dns?.mx_records?.length > 0 ? (
                  results.dns.mx_records.map((record, idx) => (
                    <Badge key={idx} bg="secondary" className="me-2 mb-1">{record}</Badge>
                  ))
                ) : (
                  <span className="text-muted">None found</span>
                )}
              </div>
            </ListGroup.Item>
            <ListGroup.Item>
              <strong>NS Records:</strong>
              <div className="mt-2">
                {results.dns?.ns_records?.length > 0 ? (
                  results.dns.ns_records.map((record, idx) => (
                    <Badge key={idx} bg="secondary" className="me-2 mb-1">{record}</Badge>
                  ))
                ) : (
                  <span className="text-muted">None found</span>
                )}
              </div>
            </ListGroup.Item>
          </ListGroup>
        </Card.Body>
      </Card>

      {/* SSL/TLS Section */}
      {results.ssl && !results.ssl.error && (
        <Card className="info-section-card mb-3">
          <Card.Header style={{ background: 'var(--success-green)', color: 'white' }}>
            <h5 className="mb-0">
              <i className="fas fa-lock me-2"></i>
              SSL/TLS Certificate
            </h5>
          </Card.Header>
          <Card.Body>
            <Table bordered hover responsive>
              <tbody>
                <tr>
                  <td className="fw-bold" width="30%">Issuer</td>
                  <td>{results.ssl?.issuer?.O || results.ssl?.issuer?.CN || 'N/A'}</td>
                </tr>
                <tr>
                  <td className="fw-bold">Subject</td>
                  <td>{results.ssl?.subject?.CN || 'N/A'}</td>
                </tr>
                <tr>
                  <td className="fw-bold">Valid From</td>
                  <td>{results.ssl?.not_before || 'N/A'}</td>
                </tr>
                <tr>
                  <td className="fw-bold">Valid Until</td>
                  <td>{results.ssl?.not_after || 'N/A'}</td>
                </tr>
                <tr>
                  <td className="fw-bold">Version</td>
                  <td>{results.ssl?.version || 'N/A'}</td>
                </tr>
                <tr>
                  <td className="fw-bold">Serial Number</td>
                  <td><code>{results.ssl?.serial_number || 'N/A'}</code></td>
                </tr>
              </tbody>
            </Table>
            {results.ssl?.sans && results.ssl.sans.length > 0 && (
              <div className="mt-3">
                <strong>Subject Alternative Names (SANs):</strong>
                <div className="mt-2">
                  {results.ssl.sans.map((san, idx) => (
                    <Badge key={idx} bg="info" className="me-2 mb-1">{san}</Badge>
                  ))}
                </div>
              </div>
            )}
          </Card.Body>
        </Card>
      )}

      {/* Security Section */}
      <Card className="info-section-card mb-3 border-danger">
        <Card.Header className="bg-danger text-white">
          <h5 className="mb-0">
            <i className="fas fa-shield-alt me-2"></i>
            Security Analysis
          </h5>
        </Card.Header>
        <Card.Body>
          <div className="mb-4">
            <h6 className="d-flex align-items-center">
              <span className="me-2">Security Score:</span>
              <Badge bg="warning" className="fs-6">
                {results.security?.security_score || '0/6'}
              </Badge>
            </h6>
          </div>
          
          <Table bordered hover>
            <thead className="table-light">
              <tr>
                <th>Security Header</th>
                <th width="20%">Status</th>
                <th>Value</th>
              </tr>
            </thead>
            <tbody>
              {results.security?.headers && Object.entries(results.security.headers).map(([header, value]) => (
                <tr key={header}>
                  <td className="fw-bold">{header}</td>
                  <td>
                    {value ? (
                      <Badge bg="success">
                        <i className="fas fa-check me-1"></i>
                        Present
                      </Badge>
                    ) : (
                      <Badge bg="danger">
                        <i className="fas fa-times me-1"></i>
                        Missing
                      </Badge>
                    )}
                  </td>
                  <td>
                    {value ? (
                      <small className="text-muted text-truncate d-block" style={{ maxWidth: '300px' }}>
                        {value}
                      </small>
                    ) : (
                      <span className="text-muted">Not configured</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          
          <div className="mt-3">
            <Badge bg={results.security?.https ? 'success' : 'danger'} className="me-2">
              {results.security?.https ? (
                <>
                  <i className="fas fa-lock me-1"></i>
                  HTTPS Enabled
                </>
              ) : (
                <>
                  <i className="fas fa-exclamation-triangle me-1"></i>
                  HTTPS Not Enabled
                </>
              )}
            </Badge>
            {results.security?.reputation?.safe !== undefined && (
              <Badge bg={results.security.reputation.safe ? 'success' : 'danger'}>
                Reputation: {results.security.reputation.safe ? 'Safe' : 'Unsafe'}
              </Badge>
            )}
          </div>
        </Card.Body>
      </Card>

      {/* Technology Section */}
      {results.technology && !results.technology.error && (
        <Card className="info-section-card mb-3">
          <Card.Header style={{ background: 'var(--lavender)', color: 'white' }}>
            <h5 className="mb-0">
              <i className="fas fa-cogs me-2"></i>
              Technology Stack
            </h5>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col md={6}>
                <div className="info-item mb-3">
                  <label className="text-muted small">CMS:</label>
                  <div>
                    <Badge bg="info" className="fs-6">
                      {results.technology?.cms || 'Unknown'}
                    </Badge>
                  </div>
                </div>
                <div className="info-item mb-3">
                  <label className="text-muted small">Server:</label>
                  <div>
                    <Badge bg="info" className="fs-6">
                      {results.technology?.server || 'Unknown'}
                    </Badge>
                  </div>
                </div>
              </Col>
              <Col md={6}>
                <div className="info-item mb-3">
                  <label className="text-muted small">Programming Language:</label>
                  <div>
                    <Badge bg="info" className="fs-6">
                      {results.technology?.programming_language || 'Unknown'}
                    </Badge>
                  </div>
                </div>
              </Col>
            </Row>
            
            <div className="info-item mb-3">
              <label className="text-muted small">JavaScript Frameworks:</label>
              <div className="mt-2">
                {results.technology?.javascript_frameworks?.length > 0 ? (
                  results.technology.javascript_frameworks.map((fw, idx) => (
                    <Badge key={idx} bg="primary" className="me-2 mb-1">{fw}</Badge>
                  ))
                ) : (
                  <span className="text-muted">None detected</span>
                )}
              </div>
            </div>
            
            <div className="info-item">
              <label className="text-muted small">CSS Frameworks:</label>
              <div className="mt-2">
                {results.technology?.css_frameworks?.length > 0 ? (
                  results.technology.css_frameworks.map((fw, idx) => (
                    <Badge key={idx} bg="primary" className="me-2 mb-1">{fw}</Badge>
                  ))
                ) : (
                  <span className="text-muted">None detected</span>
                )}
              </div>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Scan Metadata */}
      <Card className="info-section-card">
        <Card.Body className="bg-light">
          <Row>
            <Col md={4}>
              <small className="text-muted">Scan Type:</small><br />
              <Badge bg="secondary">{results.scan_type}</Badge>
            </Col>
            <Col md={4}>
              <small className="text-muted">Hostname:</small><br />
              <code>{results.hostname}</code>
            </Col>
            <Col md={4}>
              <small className="text-muted">Scan Time:</small><br />
              <small>{new Date(results.timestamp).toLocaleString()}</small>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </div>
  );
}

export default WebsiteInfoCard;
