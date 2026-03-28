import os
from datetime import timedelta

class Config:
    # Flask settings
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    DEBUG = True
    
    # Network interface for packet capture (Windows format)
    NETWORK_INTERFACE = r"\Device\NPF_{YOUR-INTERFACE-GUID}"  # Update with actual GUID
    
    # ML Model paths
    MODEL_PATH = 'data/models/threat_model.pkl'
    SCALER_PATH = 'data/models/scaler.pkl'
    
    # Database settings (if using database later)
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or 'sqlite:///ids.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Email/SMS notification settings
    MAIL_SERVER = 'smtp.gmail.com'
    MAIL_PORT = 587
    MAIL_USE_TLS = True
    MAIL_USERNAME = os.environ.get('MAIL_USERNAME')
    MAIL_PASSWORD = os.environ.get('MAIL_PASSWORD')
    ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL') or 'admin@example.com'
    
    # API Keys for external services
    VIRUSTOTAL_API_KEY = os.environ.get('VIRUSTOTAL_API_KEY')
    SHODAN_API_KEY = os.environ.get('SHODAN_API_KEY')
    GEOIP_DB_PATH = 'data/GeoLite2-City.mmdb'
    
    # Security settings
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB
    RATELIMIT_STORAGE_URL = 'memory://'
    CORS_ORIGINS = ['http://localhost:3000', 'http://127.0.0.1:3000']
    
    # Logging
    LOG_LEVEL = 'INFO'
    LOG_FILE = 'data/logs/ids.log'
    
    # Threat detection settings
    THREAT_THRESHOLD = 0.7
    AUTO_BLOCK_THRESHOLD = 0.9
    MAX_ALERTS_PER_MINUTE = 100

class DevelopmentConfig(Config):
    DEBUG = True
    
class ProductionConfig(Config):
    DEBUG = False
    SECRET_KEY = os.environ.get('SECRET_KEY')
    
class TestingConfig(Config):
    TESTING = True
    WTF_CSRF_ENABLED = False

config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig,
    'default': DevelopmentConfig
}
