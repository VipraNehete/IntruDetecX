from flask import Blueprint, jsonify, request
from datetime import datetime
import logging

from models.threat_detector import ThreatDetector
from models.website_inspector import WebsiteInspector
from utils.validators import validate_url, validate_ip
from utils.security import rate_limit

logger = logging.getLogger(__name__)
api_bp = Blueprint('api', __name__)

# Initialize models
threat_detector = ThreatDetector()
website_inspector = WebsiteInspector()

# Global state (in production, use Redis or database)
monitoring_active = False
threat_data = []
blocked_ips = set()

@api_bp.route('/start_monitoring', methods=['POST'])
@rate_limit(calls=10, period=60)  # 10 calls per minute
def start_monitoring():
    """Start network monitoring"""
    global monitoring_active
    try:
        if not monitoring_active:
            monitoring_active = True
            # Start monitoring thread here
            logger.info("Network monitoring started")
            return jsonify({
                "status": "success",
                "message": "Monitoring started",
                "timestamp": datetime.now().isoformat()
            })
        return jsonify({
            "status": "info",
            "message": "Monitoring already active"
        })
    except Exception as e:
        logger.error(f"Error starting monitoring: {e}")
        return jsonify({"error": str(e)}), 500

@api_bp.route('/stop_monitoring', methods=['POST'])
@rate_limit(calls=10, period=60)
def stop_monitoring():
    """Stop network monitoring"""
    global monitoring_active
    try:
        monitoring_active = False
        logger.info("Network monitoring stopped")
        return jsonify({
            "status": "success",
            "message": "Monitoring stopped",
            "timestamp": datetime.now().isoformat()
        })
    except Exception as e:
        logger.error(f"Error stopping monitoring: {e}")
        return jsonify({"error": str(e)}), 500

@api_bp.route('/threats', methods=['GET'])
def get_threats():
    """Get recent threat data"""
    try:
        # Filter by severity if provided
        severity = request.args.get('severity')
        limit = int(request.args.get('limit', 100))
        
        filtered_threats = threat_data
        if severity and severity != 'all':
            filtered_threats = [t for t in threat_data if t.get('severity') == severity]
            
        return jsonify({
            "threats": filtered_threats[-limit:],
            "total_threats": len(threat_data),
            "blocked_ips": list(blocked_ips),
            "monitoring_status": monitoring_active,
            "timestamp": datetime.now().isoformat()
        })
    except Exception as e:
        logger.error(f"Error fetching threats: {e}")
        return jsonify({"error": str(e)}), 500

@api_bp.route('/inspect_website', methods=['POST'])
@rate_limit(calls=20, period=60)  # 20 inspections per minute
def inspect_website():
    """Inspect a website for security information"""
    try:
        data = request.get_json()
        url = data.get('url')
        scan_type = data.get('scan_type', 'quick')
        
        if not url:
            return jsonify({"error": "URL is required"}), 400
            
        if not validate_url(url):
            return jsonify({"error": "Invalid URL format"}), 400
            
        # Perform website inspection
        result = website_inspector.inspect(url, scan_type)
        
        logger.info(f"Website inspection completed for: {url}")
        return jsonify(result)
        
    except Exception as e:
        logger.error(f"Website inspection error: {e}")
        return jsonify({"error": str(e)}), 500

@api_bp.route('/block_ip', methods=['POST'])
@rate_limit(calls=50, period=60)
def block_ip():
    """Block an IP address"""
    try:
        data = request.get_json()
        ip = data.get('ip')
        
        if not ip:
            return jsonify({"error": "IP address is required"}), 400
            
        if not validate_ip(ip):
            return jsonify({"error": "Invalid IP address format"}), 400
            
        blocked_ips.add(ip)
        
        logger.info(f"IP blocked: {ip}")
        return jsonify({
            "status": "success",
            "message": f"IP {ip} blocked",
            "timestamp": datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"IP blocking error: {e}")
        return jsonify({"error": str(e)}), 500

@api_bp.route('/unblock_ip', methods=['POST'])
@rate_limit(calls=50, period=60)
def unblock_ip():
    """Unblock an IP address"""
    try:
        data = request.get_json()
        ip = data.get('ip')
        
        if not ip:
            return jsonify({"error": "IP address is required"}), 400
            
        if ip in blocked_ips:
            blocked_ips.remove(ip)
            logger.info(f"IP unblocked: {ip}")
            return jsonify({
                "status": "success",
                "message": f"IP {ip} unblocked"
            })
        else:
            return jsonify({
                "status": "info",
                "message": f"IP {ip} was not blocked"
            })
            
    except Exception as e:
        logger.error(f"IP unblocking error: {e}")
        return jsonify({"error": str(e)}), 500

@api_bp.route('/stats', methods=['GET'])
def get_stats():
    """Get system statistics"""
    try:
        total_threats = len(threat_data)
        high_severity = len([t for t in threat_data if t.get('severity') == 'high'])
        medium_severity = len([t for t in threat_data if t.get('severity') == 'medium'])
        low_severity = len([t for t in threat_data if t.get('severity') == 'low'])
        
        return jsonify({
            "total_threats": total_threats,
            "high_severity": high_severity,
            "medium_severity": medium_severity,
            "low_severity": low_severity,
            "blocked_ips_count": len(blocked_ips),
            "monitoring_active": monitoring_active,
            "timestamp": datetime.now().isoformat()
        })
    except Exception as e:
        logger.error(f"Error fetching stats: {e}")
        return jsonify({"error": str(e)}), 500
