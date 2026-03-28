from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from flask_socketio import SocketIO, emit
from datetime import datetime
import threading
import os

# Try loading ML detectors
try:
    from models.threat_detector import ThreatDetector
    from models.flow_tracker import FlowTracker
    threat_detector = ThreatDetector()
    flow_tracker = FlowTracker()
    ML_AVAILABLE = True
except Exception as e:
    print(f"Warning: ML models not available: {e}")
    ML_AVAILABLE = False
    threat_detector = None
    flow_tracker = None

# Try loading Scapy
try:
    import scapy.all as scapy
    SCAPY_AVAILABLE = True
except ImportError:
    SCAPY_AVAILABLE = False

app = Flask(
    __name__,
    static_folder='../frontend/build',
    static_url_path=''
)

CORS(app, origins=[
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5000",
    "http://127.0.0.1:5000"
])

socketio = SocketIO(
    app,
    cors_allowed_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5000",
        "http://127.0.0.1:5000"
    ],
    async_mode='threading'
)

monitoring_active = False
threat_data = []
blocked_ips = set()
capture_thread = None

# ---- NETWORK PACKET CAPTURE & THREAT DETECTION ----
def packet_callback(packet):
    global threat_data, blocked_ips

    if not packet.haslayer(scapy.IP):
        return

    ip_layer = packet[scapy.IP]
    src_ip = ip_layer.src
    dst_ip = ip_layer.dst

    if src_ip.startswith('127.') or dst_ip.startswith('127.') or src_ip == '0.0.0.0':
        return

    if src_ip in blocked_ips:
        return

    protocol = ip_layer.proto
    proto_name = {1: 'ICMP', 6: 'TCP', 17: 'UDP'}.get(protocol, str(protocol))
    src_port = 0
    dst_port = 0
    if packet.haslayer(scapy.TCP):
        src_port = packet[scapy.TCP].sport
        dst_port = packet[scapy.TCP].dport
    elif packet.haslayer(scapy.UDP):
        src_port = packet[scapy.UDP].sport
        dst_port = packet[scapy.UDP].dport

    packet_info = {
        'src_ip': src_ip,
        'dst_ip': dst_ip,
        'src_port': src_port,
        'dst_port': dst_port,
        'protocol': proto_name,
        'length': len(packet),
        'timestamp': datetime.now().isoformat()
    }

    # ML-based detection
    if ML_AVAILABLE and flow_tracker and threat_detector:
        flow_features = flow_tracker.process_packet(packet_info)
        if flow_features:
            prediction = threat_detector.predict(flow_features)
            if prediction['is_threat']:
                threat = {
                    'timestamp': datetime.now().isoformat(),
                    'src_ip': src_ip,
                    'dst_ip': dst_ip,
                    'src_port': src_port,
                    'dst_port': dst_port,
                    'protocol': proto_name,
                    'threat_type': prediction['threat_type'],
                    'severity': prediction['severity'],
                    'confidence': prediction['confidence']
                }
                threat_data.append(threat)
                socketio.emit('new_threat', threat)
                # Auto-block if desired
                if prediction['severity'] == 'high' and prediction['confidence'] > 0.9:
                    blocked_ips.add(src_ip)
                    socketio.emit('ip_blocked', {
                        'ip': src_ip,
                        'timestamp': datetime.now().isoformat()
                    })
    else:
        # Fallback simple detection.
        if dst_port == 22 or dst_port == 3389:
            threat = {
                'timestamp': datetime.now().isoformat(),
                'src_ip': src_ip,
                'dst_ip': dst_ip,
                'src_port': src_port,
                'dst_port': dst_port,
                'protocol': proto_name,
                'threat_type': 'Brute Force Attempt',
                'severity': 'medium',
                'confidence': 0.7
            }
            threat_data.append(threat)
            socketio.emit('new_threat', threat)

def packet_capture_thread():
    global monitoring_active
    if not SCAPY_AVAILABLE:
        print("Scapy is not installed, cannot monitor.")
        return
    import scapy.all as scapy
    # Print interfaces (remove/comment after first run)
    print("Available interfaces:", scapy.get_if_list())
    # Set interface string to your actual network adapter if necessary
    interface = None  # Or e.g. "Wi-Fi", "Ethernet", or full GUID
    while monitoring_active:
        scapy.sniff(
            prn=packet_callback,
            store=False,
            iface=interface,
            timeout=2,
            stop_filter=lambda x: not monitoring_active
        )

# ---- API ROUTES ----
@app.route('/health')
def health_check():
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'version': '1.0.0'
    })

@app.route('/api/start_monitoring', methods=['POST'])
def start_monitoring():
    global monitoring_active, capture_thread
    if monitoring_active:
        return jsonify({"status": "info", "message": "Monitoring already active"})
    monitoring_active = True
    capture_thread = threading.Thread(target=packet_capture_thread, daemon=True)
    capture_thread.start()
    return jsonify({"status": "success", "message": "Monitoring started!"})

@app.route('/api/stop_monitoring', methods=['POST'])
def stop_monitoring():
    global monitoring_active
    monitoring_active = False
    return jsonify({"status": "success", "message": "Monitoring stopped!"})

@app.route('/api/threats', methods=['GET'])
def get_threats():
    return jsonify({
        "threats": threat_data[-100:],
        "total_threats": len(threat_data),
        "blocked_ips": list(blocked_ips),
        "monitoring_status": monitoring_active,
        "timestamp": datetime.now().isoformat()
    })

@app.route('/api/stats', methods=['GET'])
def get_stats():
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

@app.route('/api/block_ip', methods=['POST'])
def block_ip():
    data = request.get_json()
    ip = data.get('ip')
    if not ip:
        return jsonify({"error": "IP address is required"}), 400
    blocked_ips.add(ip)
    socketio.emit('ip_blocked', {'ip': ip, 'timestamp': datetime.now().isoformat()})
    return jsonify({"status": "success", "message": f"IP {ip} blocked"})

@app.route('/api/unblock_ip', methods=['POST'])
def unblock_ip():
    data = request.get_json()
    ip = data.get('ip')
    if ip in blocked_ips:
        blocked_ips.remove(ip)
        return jsonify({"status": "success", "message": f"IP {ip} unblocked"})
    return jsonify({"status": "info", "message": f"IP {ip} was not blocked"})

@app.route('/api/inspect_website', methods=['POST'])
def inspect_website():
    try:
        data = request.get_json()
        url = data.get('url')
        scan_type = data.get('scan_type', 'quick')
        if not url:
            return jsonify({"error": "URL is required"}), 400
        if not url.startswith('http://') and not url.startswith('https://'):
            url = 'https://' + url
        # Import inspector only when needed
        from models.website_inspector import WebsiteInspector
        inspector = WebsiteInspector()
        result = inspector.inspect(url, scan_type)
        return jsonify(result)
    except Exception as e:
        print(f"Website inspection error: {e}")
        return jsonify({"error": str(e)}), 500

# ---- SOCKETIO EVENTS ----
@socketio.on('connect')
def socket_connect():
    emit('status', {'message': 'Connected to IntruDeteX IDS', 'timestamp': datetime.now().isoformat()})

@socketio.on('disconnect')
def socket_disconnect():
    pass

@socketio.on('subscribe_threats')
def socket_subscribe_threats():
    emit('subscription_confirmed', {'type': 'threats', 'message': 'Subscribed to threat updates'})

# ---- REACT BUILD SERVE (MUST BE LAST) ----
@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_react(path):
    if path.startswith('api/') or path.startswith('socket.io/'):
        return jsonify({'error': 'Not found'}), 404
    build_dir = app.static_folder
    file_path = os.path.join(build_dir, path)
    if path and os.path.exists(file_path):
        return send_from_directory(build_dir, path)
    return send_from_directory(build_dir, 'index.html')

if __name__ == '__main__':
    socketio.run(app, debug=True, host='0.0.0.0', port=5000)
