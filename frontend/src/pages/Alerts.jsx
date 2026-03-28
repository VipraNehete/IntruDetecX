import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Table, Badge, Pagination } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { getThreats } from '../utils/api';

function Alerts() {
  const [threats, setThreats] = useState([]);
  const [filteredThreats, setFilteredThreats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    severity: 'all',
    searchIP: '',
    searchThreatType: '',
    dateFrom: '',
    dateTo: ''
  });
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);

  useEffect(() => {
    fetchAlerts();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, threats]);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const data = await getThreats({ limit: 1000 });
      setThreats(data.threats || []);
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
      toast.error('Failed to load alerts');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...threats];

    // Filter by severity
    if (filters.severity !== 'all') {
      filtered = filtered.filter(t => t.severity === filters.severity);
    }

    // Filter by IP (source or destination)
    if (filters.searchIP) {
      filtered = filtered.filter(t => 
        t.src_ip?.includes(filters.searchIP) || 
        t.dst_ip?.includes(filters.searchIP)
      );
    }

    // Filter by threat type
    if (filters.searchThreatType) {
      filtered = filtered.filter(t =>
        t.threat_type?.toLowerCase().includes(filters.searchThreatType.toLowerCase())
      );
    }

    // Filter by date range
    if (filters.dateFrom) {
      filtered = filtered.filter(t => 
        new Date(t.timestamp) >= new Date(filters.dateFrom)
      );
    }

    if (filters.dateTo) {
      const endDate = new Date(filters.dateTo);
      endDate.setHours(23, 59, 59, 999); // End of day
      filtered = filtered.filter(t => 
        new Date(t.timestamp) <= endDate
      );
    }

    setFilteredThreats(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const clearFilters = () => {
    setFilters({
      severity: 'all',
      searchIP: '',
      searchThreatType: '',
      dateFrom: '',
      dateTo: ''
    });
  };

  const exportCSV = () => {
    const csvContent = [
      ['Timestamp', 'Source IP', 'Destination IP', 'Threat Type', 'Severity', 'Confidence'],
      ...filteredThreats.map(t => [
        t.timestamp,
        t.src_ip,
        t.dst_ip,
        t.threat_type,
        t.severity,
        (t.confidence * 100).toFixed(1) + '%'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alerts-${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Alerts exported to CSV');
  };

  const getSeverityBadge = (severity) => {
    const colors = { high: 'danger', medium: 'warning', low: 'info' };
    return colors[severity] || 'secondary';
  };

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredThreats.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredThreats.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <Container fluid className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading alerts...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="alerts-container fade-in">
      <Row className="mb-4">
        <Col>
          <h1 className="gradient-text">Alert Management</h1>
          <p className="text-muted">Filter, search, and export security alerts</p>
        </Col>
      </Row>

      {/* Filters Card */}
      <Card className="filters-card mb-4">
        <Card.Header>
          <h5 className="mb-0">
            <i className="fas fa-filter me-2"></i>
            Filters
          </h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={2}>
              <Form.Group className="mb-3">
                <Form.Label>Severity</Form.Label>
                <Form.Select
                  value={filters.severity}
                  onChange={(e) => handleFilterChange('severity', e.target.value)}
                >
                  <option value="all">All Severities</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group className="mb-3">
                <Form.Label>Search IP</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="192.168.1.1"
                  value={filters.searchIP}
                  onChange={(e) => handleFilterChange('searchIP', e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group className="mb-3">
                <Form.Label>Threat Type</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="DDoS, Port Scan..."
                  value={filters.searchThreatType}
                  onChange={(e) => handleFilterChange('searchThreatType', e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group className="mb-3">
                <Form.Label>From Date</Form.Label>
                <Form.Control
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group className="mb-3">
                <Form.Label>To Date</Form.Label>
                <Form.Control
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={2} className="d-flex align-items-end">
              <Form.Group className="mb-3 w-100">
                <Button 
                  variant="outline-secondary" 
                  onClick={clearFilters}
                  className="w-100"
                >
                  <i className="fas fa-redo me-2"></i>
                  Clear
                </Button>
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col>
              <Button variant="primary" onClick={exportCSV} disabled={filteredThreats.length === 0}>
                <i className="fas fa-download me-2"></i>
                Export CSV ({filteredThreats.length} alerts)
              </Button>
              <Button variant="outline-primary" onClick={fetchAlerts} className="ms-2">
                <i className="fas fa-sync me-2"></i>
                Refresh
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Results Card */}
      <Card className="results-card">
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0">
              <i className="fas fa-list me-2"></i>
              Alerts ({filteredThreats.length})
            </h5>
            {totalPages > 1 && (
              <span className="text-muted">
                Page {currentPage} of {totalPages}
              </span>
            )}
          </div>
        </Card.Header>
        <Card.Body>
          {filteredThreats.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-inbox" style={{ fontSize: '64px', color: 'var(--text-light)', marginBottom: '16px' }}></i>
              <p className="text-muted">No alerts match the current filters</p>
              <Button variant="outline-primary" onClick={clearFilters}>
                Clear Filters
              </Button>
            </div>
          ) : (
            <>
              <Table responsive hover className="align-middle">
                <thead className="table-light">
                  <tr>
                    <th width="15%">Time</th>
                    <th width="12%">Source IP</th>
                    <th width="12%">Destination IP</th>
                    <th width="15%">Threat Type</th>
                    <th width="10%">Severity</th>
                    <th width="10%">Confidence</th>
                    <th width="8%">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentItems.map((threat, index) => (
                    <tr key={`${threat.timestamp}-${index}`}>
                      <td>
                        <small>{new Date(threat.timestamp).toLocaleString()}</small>
                      </td>
                      <td>
                        <code className="text-danger">{threat.src_ip}</code>
                      </td>
                      <td>
                        <code className="text-primary">{threat.dst_ip}</code>
                      </td>
                      <td>
                        <Badge bg="secondary">{threat.threat_type}</Badge>
                      </td>
                      <td>
                        <Badge bg={getSeverityBadge(threat.severity)}>
                          {threat.severity.toUpperCase()}
                        </Badge>
                      </td>
                      <td>
                        <span className="fw-bold">
                          {(threat.confidence * 100).toFixed(1)}%
                        </span>
                      </td>
                      <td>
                        <Button
                          variant="link"
                          size="sm"
                          onClick={() => {
                            navigator.clipboard.writeText(threat.src_ip);
                            toast.info('IP copied to clipboard');
                          }}
                          title="Copy Source IP"
                        >
                          <i className="fas fa-copy"></i>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="d-flex justify-content-center mt-4">
                  <Pagination>
                    <Pagination.First 
                      onClick={() => handlePageChange(1)}
                      disabled={currentPage === 1}
                    />
                    <Pagination.Prev 
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                    />
                    
                    {[...Array(Math.min(5, totalPages))].map((_, idx) => {
                      let pageNumber;
                      if (totalPages <= 5) {
                        pageNumber = idx + 1;
                      } else if (currentPage <= 3) {
                        pageNumber = idx + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNumber = totalPages - 4 + idx;
                      } else {
                        pageNumber = currentPage - 2 + idx;
                      }
                      
                      return (
                        <Pagination.Item
                          key={pageNumber}
                          active={pageNumber === currentPage}
                          onClick={() => handlePageChange(pageNumber)}
                        >
                          {pageNumber}
                        </Pagination.Item>
                      );
                    })}
                    
                    <Pagination.Next 
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    />
                    <Pagination.Last 
                      onClick={() => handlePageChange(totalPages)}
                      disabled={currentPage === totalPages}
                    />
                  </Pagination>
                </div>
              )}
            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}

export default Alerts;
