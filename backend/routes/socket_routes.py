from flask_socketio import emit, disconnect
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

def setup_socket_handlers(socketio, app):
    """Setup Socket.IO event handlers"""
    
    @socketio.on('connect')
    def handle_connect():
        logger.info(f"Client connected: {request.sid}")
        emit('status', {
            'message': 'Connected to IntruDeteX IDS',
            'timestamp': datetime.now().isoformat()
        })
    
    @socketio.on('disconnect')
    def handle_disconnect():
        logger.info(f"Client disconnected: {request.sid}")
    
    @socketio.on('subscribe_threats')
    def handle_subscribe_threats():
        """Subscribe to real-time threat updates"""
        logger.info(f"Client subscribed to threats: {request.sid}")
        emit('subscription_confirmed', {
            'type': 'threats',
            'message': 'Subscribed to threat updates'
        })
    
    @socketio.on('ping')
    def handle_ping():
        """Handle ping from client"""
        emit('pong', {'timestamp': datetime.now().isoformat()})
    
    def broadcast_threat(threat_data):
        """Broadcast new threat to all connected clients"""
        socketio.emit('new_threat', threat_data)
        logger.info(f"Threat broadcasted: {threat_data.get('threat_type', 'Unknown')}")
    
    def broadcast_ip_blocked(ip):
        """Broadcast IP blocked event"""
        socketio.emit('ip_blocked', {'ip': ip, 'timestamp': datetime.now().isoformat()})
        logger.info(f"IP blocked event broadcasted: {ip}")
    
    # Make functions available globally
    app.broadcast_threat = broadcast_threat
    app.broadcast_ip_blocked = broadcast_ip_blocked
