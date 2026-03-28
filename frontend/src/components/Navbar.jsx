import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Navbar, Nav, Container, Badge } from 'react-bootstrap';
import { isConnected } from '../utils/socket';

function AppNavbar() {
  const location = useLocation();
  const [connectionStatus, setConnectionStatus] = useState(false);

  useEffect(() => {
    const checkConnection = () => {
      setConnectionStatus(isConnected());
    };

    // Check connection status every 5 seconds
    const interval = setInterval(checkConnection, 5000);
    checkConnection(); // Initial check

    return () => clearInterval(interval);
  }, []);

  return (
    <Navbar expand="lg" className="custom-navbar">
      <Container fluid>
        <Navbar.Brand as={Link} to="/" className="brand-logo">
          <span className="gradient-text">IntruDeteX</span>
          <Badge 
            bg={connectionStatus ? 'success' : 'danger'} 
            className="ms-2"
          >
            {connectionStatus ? 'Online' : 'Offline'}
          </Badge>
        </Navbar.Brand>
        
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            <Nav.Link 
              as={Link} 
              to="/" 
              className={location.pathname === '/' ? 'active' : ''}
            >
              <i className="fas fa-shield-alt me-2"></i>
              Dashboard
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/inspector" 
              className={location.pathname === '/inspector' ? 'active' : ''}
            >
              <i className="fas fa-search me-2"></i>
              Website Inspector
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/alerts" 
              className={location.pathname === '/alerts' ? 'active' : ''}
            >
              <i className="fas fa-bell me-2"></i>
              Alerts
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default AppNavbar;
