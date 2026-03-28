"""
IntruDeteX IDS - API Routes Package
Contains all API endpoints and Socket.IO handlers
"""

__version__ = "1.0.0"
__author__ = "IntruDeteX Team"

# Import routes for easy access
from .api_routes import api_bp
from .socket_routes import setup_socket_handlers

__all__ = ['api_bp', 'setup_socket_handlers']
