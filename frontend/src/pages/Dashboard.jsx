import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Alert } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { startMonitoring, stopMonitoring, getThreats, getStats } from '../utils/api';
import { subscribeToThreats, subscribeToIPBlocks } from '../utils/socket';

import ThreatStats from '../components/ThreatStats';
import LiveFeed from '../components/LiveFeed';
import IPBlockList from '../components/IPBlockList';

function Dashboard() {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [threats, setThreats] = useState([]);
  const [blockedIPs, setBlockedIPs] = useState([]);
  const [stats, setStats] = useState({
    total_threats: 0,
    high_severity: 0,
    medium_severity: 0,
    low_severity: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch initial data
  useEffect(() => {
    fetchData();
    
    // Set up real-time subscriptions
    const unsubscribeThreats = subscribeToThreats(handleNewThreat);
    const unsubscribeBlocks = subscribeToIPBlocks(handleIPBlocked);
    
    return () => {
      unsubscribeThreats();
      unsubscribeBlocks();
    };
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [threatsData, statsData] = await Promise.all([
        getThreats({ limit: 100 }),
        getStats()
      ]);
      
      setThreats(threatsData.threats || []);
      setBlockedIPs(threatsData.blocked_ips || []);
      setIsMonitoring(threatsData.monitoring_status || false);
      setStats(statsData);
      
    } catch (error) {
      console.error('Failed to fetch data:', error);
      setError('Failed to load dashboard data');
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleNewThreat = (threat) => {
    setThreats(prev => [threat, ...prev.slice(0, 99)]); // Keep last 100
    
    // Update stats
    setStats(prev => ({
      ...prev,
      total_threats: prev.total_threats + 1,
      [`${threat.severity}_severity`]: prev[`${threat.severity}_severity`] + 1
    }));
    
    // Show notification
    const message = `${threat.threat_type} detected from ${threat.src_ip}`;
    
    if (threat.severity === 'high') {
      toast.error(message, { autoClose: 10000 });
    } else if (threat.severity === 'medium') {
      toast.warning(message);
    } else {
      toast.info(message);
    }
  };

  const handleIPBlocked = (data) => {
    setBlockedIPs(prev => [...prev, data.ip]);
    toast.success(`IP ${data.ip} has been blocked`);
  };

  const handleStartMonitoring = async () => {
    try {
      setLoading(true);
      await startMonitoring();
      setIsMonitoring(true);
      toast.success('Network monitoring started');
    } catch (error) {
      toast.error('Failed to start monitoring');
    } finally {
      setLoading(false);
    }
  };

  const handleStopMonitoring = async () => {
    try {
      setLoading(true);
      await stopMonitoring();
      setIsMonitoring(false);
      toast.info('Network monitoring stopped');
    } catch (error) {
      toast.error('Failed to stop monitoring');
    } finally {
      setLoading(false);
    }
  };

  if (loading && threats.length === 0) {
    return (
      <Container fluid className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading dashboard...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="dashboard-container fade-in">
      {/* Header Section */}
      <Row className="mb-4">
        <Col>
          <div className="dashboard-header">
            <h1 className="gradient-text">Real-Time Intrusion Detection</h1>
            <p className="text-muted">Monitor network threats and security events in real-time</p>
          </div>
        </Col>
        <Col xs="auto">
          <div className="control-buttons">
            {!isMonitoring ? (
              <Button 
                variant="success" 
                size="lg" 
                onClick={handleStartMonitoring}
                disabled={loading}
              >
                <i className="fas fa-play me-2"></i>
                {loading ? 'Starting...' : 'Start Monitoring'}
              </Button>
            ) : (
              <Button 
                variant="danger" 
                size="lg" 
                onClick={handleStopMonitoring}
                disabled={loading}
              >
                <i className="fas fa-stop me-2"></i>
                {loading ? 'Stopping...' : 'Stop Monitoring'}
              </Button>
            )}
          </div>
        </Col>
      </Row>

      {/* Error Alert */}
      {error && (
        <Row className="mb-4">
          <Col>
            <Alert variant="danger" onClose={() => setError(null)} dismissible>
              <i className="fas fa-exclamation-triangle me-2"></i>
              {error}
            </Alert>
          </Col>
        </Row>
      )}

      {/* Status Indicator */}
      <Row className="mb-4">
        <Col>
          <div className={`status-indicator ${isMonitoring ? 'active' : 'inactive'}`}>
            <div className="status-dot"></div>
            <span className="status-text">
              {isMonitoring ? 'Monitoring Active' : 'Monitoring Inactive'}
            </span>
          </div>
        </Col>
      </Row>

      {/* Statistics Cards */}
      <ThreatStats stats={stats} />

      {/* Main Content Grid */}
      <Row className="mt-4">
        <Col lg={8}>
          <LiveFeed threats={threats} />
        </Col>
        
        <Col lg={4}>
          <IPBlockList blockedIPs={blockedIPs} />
        </Col>
      </Row>
    </Container>
  );
}

export default Dashboard;
