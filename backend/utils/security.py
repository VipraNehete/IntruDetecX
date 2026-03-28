import functools
import time
from collections import defaultdict
from flask import request, jsonify

# Rate limiting storage (use Redis in production)
rate_limit_storage = defaultdict(list)

def rate_limit(calls=100, period=60):
    """Rate limiting decorator"""
    def decorator(f):
        @functools.wraps(f)
        def wrapper(*args, **kwargs):
            client_id = request.remote_addr
            now = time.time()
            
            # Clean old entries
            rate_limit_storage[client_id] = [
                timestamp for timestamp in rate_limit_storage[client_id]
                if now - timestamp < period
            ]
            
            # Check rate limit
            if len(rate_limit_storage[client_id]) >= calls:
                return jsonify({
                    'error': 'Rate limit exceeded',
                    'retry_after': period
                }), 429
            
            # Add current request
            rate_limit_storage[client_id].append(now)
            
            return f(*args, **kwargs)
        return wrapper
    return decorator

def require_api_key(f):
    """Require API key for endpoint"""
    @functools.wraps(f)
    def wrapper(*args, **kwargs):
        api_key = request.headers.get('X-API-Key')
        
        if not api_key:
            return jsonify({'error': 'API key required'}), 401
            
        # Validate API key (implement your logic)
        if not validate_api_key(api_key):
            return jsonify({'error': 'Invalid API key'}), 401
            
        return f(*args, **kwargs)
    return wrapper

def validate_api_key(api_key):
    """Validate API key"""
    # Implement your API key validation logic
    return True  # Placeholder
