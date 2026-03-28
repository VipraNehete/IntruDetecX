import React from 'react';
import { Row, Col, Card } from 'react-bootstrap';

function ThreatStats({ stats }) {
  const statCards = [
    {
      title: 'Total Threats',
      value: stats.total_threats || 0,
      icon: 'fa-exclamation-triangle',
      color: 'primary',
      gradient: 'var(--gradient-primary)'
    },
    {
      title: 'High Severity',
      value: stats.high_severity || 0,
      icon: 'fa-fire',
      color: 'danger',
      gradient: 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)'
    },
    {
      title: 'Medium Severity',
      value: stats.medium_severity || 0,
      icon: 'fa-exclamation-circle',
      color: 'warning',
      gradient: 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)'
    },
    {
      title: 'Low Severity',
      value: stats.low_severity || 0,
      icon: 'fa-info-circle',
      color: 'success',
      gradient: 'linear-gradient(90deg, #10b981 0%, #059669 100%)'
    }
  ];

  return (
    <Row className="stats-row mb-4">
      {statCards.map((stat, index) => (
        <Col key={index} lg={3} md={6} className="mb-3">
          <Card className={`stat-card stat-card-${stat.color}`}>
            <Card.Body className="d-flex align-items-center">
              <div className="stat-icon me-3">
                <i className={`fas ${stat.icon}`} style={{ color: stat.gradient }}></i>
              </div>
              <div className="stat-content">
                <h3 className="stat-value mb-0" style={{ background: stat.gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  {stat.value}
                </h3>
                <p className="stat-title mb-0">{stat.title}</p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      ))}
    </Row>
  );
}

export default ThreatStats;
