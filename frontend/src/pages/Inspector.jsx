import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Spinner, Alert } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { inspectWebsite } from '../utils/api';
import WebsiteInfoCard from '../components/WebsiteInfoCard';

function Inspector() {
  const [url, setUrl] = useState('');
  const [scanType, setScanType] = useState('quick');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleInspect = async (e) => {
    e.preventDefault();
    
    if (!url) {
      toast.error('Please enter a URL');
      return;
    }

    // Basic URL validation
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      setUrl('https://' + url);
    }

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const data = await inspectWebsite(url, scanType);
      
      if (data.error) {
        setError(data.error);
        toast.error(data.error);
      } else {
        setResults(data);
        toast.success('Website inspection complete');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to inspect website';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setUrl('');
    setResults(null);
    setError(null);
  };

  return (
    <Container fluid className="inspector-container fade-in">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <div className="inspector-header">
            <h1 className="gradient-text">Website Security Inspector</h1>
            <p className="text-muted">
              Analyze websites for security information, SSL certificates, DNS records, and potential vulnerabilities
            </p>
          </div>
        </Col>
      </Row>

      {/* Input Form */}
      <Row className="mb-4">
        <Col lg={10} className="mx-auto">
          <Card className="inspector-form-card">
            <Card.Body>
              <Form onSubmit={handleInspect}>
                <Row>
                  <Col md={7}>
                    <Form.Group className="mb-3">
                      <Form.Label>Website URL</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="https://example.com or example.com"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        size="lg"
                        disabled={loading}
                      />
                      <Form.Text className="text-muted">
                        Enter a website URL to analyze its security configuration
                      </Form.Text>
                    </Form.Group>
                  </Col>
                  
                  <Col md={3}>
                    <Form.Group className="mb-3">
                      <Form.Label>Scan Type</Form.Label>
                      <Form.Select
                        value={scanType}
                        onChange={(e) => setScanType(e.target.value)}
                        size="lg"
                        disabled={loading}
                      >
                        <option value="quick">Quick Scan</option>
                        <option value="deep">Deep Scan</option>
                      </Form.Select>
                      <Form.Text className="text-muted">
                        {scanType === 'quick' ? 'Basic security analysis' : 'Comprehensive analysis with technology detection'}
                      </Form.Text>
                    </Form.Group>
                  </Col>
                  
                  <Col md={2} className="d-flex align-items-end">
                    <Form.Group className="mb-3 w-100">
                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        disabled={loading || !url}
                        className="w-100"
                      >
                        {loading ? (
                          <>
                            <Spinner
                              as="span"
                              animation="border"
                              size="sm"
                              role="status"
                              className="me-2"
                            />
                            Scanning...
                          </>
                        ) : (
                          <>
                            <i className="fas fa-search me-2"></i>
                            Inspect
                          </>
                        )}
                      </Button>
                    </Form.Group>
                  </Col>
                </Row>

                {(results || error) && (
                  <Row>
                    <Col>
                      <Button
                        variant="outline-secondary"
                        onClick={handleClear}
                        className="mt-2"
                      >
                        <i className="fas fa-redo me-2"></i>
                        Clear Results
                      </Button>
                    </Col>
                  </Row>
                )}
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Error Alert */}
      {error && (
        <Row className="mb-4">
          <Col lg={10} className="mx-auto">
            <Alert variant="danger" onClose={() => setError(null)} dismissible>
              <i className="fas fa-exclamation-triangle me-2"></i>
              {error}
            </Alert>
          </Col>
        </Row>
      )}

      {/* Loading Indicator */}
      {loading && (
        <Row className="mb-4">
          <Col className="text-center">
            <div className="loading-spinner">
              <Spinner animation="border" variant="primary" size="lg" />
              <p className="mt-3 text-muted">Analyzing website security...</p>
              <p className="text-muted">This may take a moment for comprehensive scans</p>
            </div>
          </Col>
        </Row>
      )}

      {/* Results */}
      {results && !loading && (
        <Row>
          <Col lg={10} className="mx-auto">
            <WebsiteInfoCard results={results} />
          </Col>
        </Row>
      )}
    </Container>
  );
}

export default Inspector;
