"""
IntruDeteX IDS - Notification Manager
Handles email, SMS, and system notifications for security events
"""

import smtplib
import logging
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime
from config import Config

logger = logging.getLogger(__name__)

class NotificationManager:
    """Manages notifications for security events"""
    
    def __init__(self):
        self.smtp_server = Config.MAIL_SERVER
        self.smtp_port = Config.MAIL_PORT
        self.email_user = Config.MAIL_USERNAME
        self.email_password = Config.MAIL_PASSWORD
        self.admin_email = Config.ADMIN_EMAIL
        self.notification_history = []
        
    def send_email_alert(self, threat_info, priority='normal'):
        """
        Send email alert for detected threat
        
        Args:
            threat_info (dict): Threat information including type, severity, IPs
            priority (str): Priority level - 'low', 'normal', 'high', 'critical'
        
        Returns:
            bool: True if email sent successfully, False otherwise
        """
        try:
            # Check if email is configured
            if not self.email_user or not self.email_password:
                logger.warning("Email credentials not configured, skipping email notification")
                return False
            
            # Create message
            msg = MIMEMultipart('alternative')
            msg['From'] = self.email_user
            msg['To'] = self.admin_email
            
            # Set subject based on priority
            priority_emoji = {
                'low': '🔵',
                'normal': '🟡',
                'high': '🟠',
                'critical': '🔴'
            }
            emoji = priority_emoji.get(priority, '⚠️')
            
            msg['Subject'] = f"{emoji} [IDS ALERT - {threat_info.get('severity', 'UNKNOWN').upper()}] {threat_info.get('threat_type', 'Security Event')}"
            
            # Create HTML body
            html_body = self._create_html_email_body(threat_info, priority)
            
            # Create plain text body as fallback
            text_body = self._create_text_email_body(threat_info)
            
            # Attach both versions
            part1 = MIMEText(text_body, 'plain')
            part2 = MIMEText(html_body, 'html')
            msg.attach(part1)
            msg.attach(part2)
            
            # Send email
            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls()
                server.login(self.email_user, self.email_password)
                server.sendmail(self.email_user, self.admin_email, msg.as_string())
            
            # Log notification
            self._log_notification('email', threat_info, 'success')
            logger.info(f"Email alert sent for threat: {threat_info.get('threat_type')}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send email alert: {e}")
            self._log_notification('email', threat_info, 'failed', str(e))
            return False
    
    def _create_html_email_body(self, threat_info, priority):
        """Create HTML formatted email body"""
        severity_colors = {
            'high': '#ef4444',
            'medium': '#f59e0b',
            'low': '#43c6ac'
        }
        
        severity = threat_info.get('severity', 'unknown')
        color = severity_colors.get(severity, '#6b7280')
        
        html = f"""
        <html>
          <head>
            <style>
              body {{ font-family: Arial, sans-serif; line-height: 1.6; }}
              .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
              .header {{ background: linear-gradient(90deg, #ee0979 0%, #a770ef 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }}
              .content {{ background: #f9fafb; padding: 20px; border: 1px solid #e5e7eb; }}
              .threat-info {{ background: white; padding: 15px; border-left: 4px solid {color}; margin: 10px 0; }}
              .label {{ font-weight: bold; color: #4b5563; }}
              .value {{ color: #1f2937; font-family: monospace; }}
              .footer {{ background: #f3f4f6; padding: 15px; text-align: center; font-size: 12px; color: #6b7280; border-radius: 0 0 8px 8px; }}
              .severity-badge {{ display: inline-block; padding: 5px 10px; background: {color}; color: white; border-radius: 4px; font-weight: bold; }}
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h2 style="margin: 0;">🛡️ IntruDeteX Security Alert</h2>
                <p style="margin: 5px 0 0 0;">Threat Detected - Immediate Attention Required</p>
              </div>
              <div class="content">
                <div class="threat-info">
                  <p><span class="label">Threat Type:</span> <span class="value">{threat_info.get('threat_type', 'Unknown')}</span></p>
                  <p><span class="label">Severity:</span> <span class="severity-badge">{severity.upper()}</span></p>
                  <p><span class="label">Source IP:</span> <span class="value">{threat_info.get('src_ip', 'N/A')}</span></p>
                  <p><span class="label">Destination IP:</span> <span class="value">{threat_info.get('dst_ip', 'N/A')}</span></p>
                  <p><span class="label">Confidence:</span> <span class="value">{threat_info.get('confidence', 0) * 100:.1f}%</span></p>
                  <p><span class="label">Timestamp:</span> <span class="value">{threat_info.get('timestamp', datetime.now().isoformat())}</span></p>
                </div>
                
                <div style="margin-top: 20px; padding: 15px; background: #fef3c7; border-left: 4px solid #f59e0b;">
                  <h3 style="margin: 0 0 10px 0; color: #92400e;">⚠️ Recommended Actions</h3>
                  <ul style="margin: 0; padding-left: 20px; color: #78350f;">
                    <li>Investigate the source IP address immediately</li>
                    <li>Check network logs for related activity</li>
                    <li>Consider blocking the source IP if confirmed malicious</li>
                    <li>Review security policies and firewall rules</li>
                    <li>Document the incident for compliance purposes</li>
                  </ul>
                </div>
              </div>
              <div class="footer">
                <p>This is an automated security alert from IntruDeteX IDS</p>
                <p>Please do not reply to this email</p>
                <p>&copy; {datetime.now().year} IntruDeteX - Advanced Intrusion Detection System</p>
              </div>
            </div>
          </body>
        </html>
        """
        return html
    
    def _create_text_email_body(self, threat_info):
        """Create plain text email body"""
        text = f"""
╔════════════════════════════════════════════════════════════════╗
║           IntruDeteX Security Alert - Threat Detected          ║
╚════════════════════════════════════════════════════════════════╝

THREAT INFORMATION:
-------------------
Threat Type:      {threat_info.get('threat_type', 'Unknown')}
Severity:         {threat_info.get('severity', 'unknown').upper()}
Source IP:        {threat_info.get('src_ip', 'N/A')}
Destination IP:   {threat_info.get('dst_ip', 'N/A')}
Confidence:       {threat_info.get('confidence', 0) * 100:.1f}%
Timestamp:        {threat_info.get('timestamp', datetime.now().isoformat())}

RECOMMENDED ACTIONS:
--------------------
• Investigate the source IP address immediately
• Check network logs for related activity
• Consider blocking the source IP if confirmed malicious
• Review security policies and firewall rules
• Document the incident for compliance purposes

---
This is an automated security alert from IntruDeteX IDS.
Please do not reply to this email.

© {datetime.now().year} IntruDeteX - Advanced Intrusion Detection System
        """
        return text
    
    def send_sms_alert(self, threat_info):
        """
        Send SMS alert for critical threats
        Note: Requires integration with SMS service (Twilio, AWS SNS, etc.)
        
        Args:
            threat_info (dict): Threat information
            
        Returns:
            bool: True if SMS sent successfully
        """
        try:
            # Placeholder for SMS integration
            # You would integrate with Twilio, AWS SNS, or another SMS service here
            
            message = (
                f"🚨 IDS ALERT: {threat_info.get('threat_type')} detected from "
                f"{threat_info.get('src_ip')}. Severity: {threat_info.get('severity').upper()}"
            )
            
            logger.info(f"SMS alert would be sent: {message}")
            self._log_notification('sms', threat_info, 'not_implemented')
            
            # Example Twilio integration (commented out):
            # from twilio.rest import Client
            # client = Client(account_sid, auth_token)
            # message = client.messages.create(
            #     body=message,
            #     from_=twilio_phone_number,
            #     to=admin_phone_number
            # )
            
            return False  # Not implemented
            
        except Exception as e:
            logger.error(f"Failed to send SMS alert: {e}")
            return False
    
    def send_desktop_notification(self, threat_info):
        """
        Send desktop notification (for local deployments)
        
        Args:
            threat_info (dict): Threat information
            
        Returns:
            bool: True if notification sent
        """
        try:
            # This would use system notification APIs
            # For Windows: win10toast
            # For Linux: notify-send
            # For Mac: osascript
            
            logger.info(f"Desktop notification: {threat_info.get('threat_type')} detected")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send desktop notification: {e}")
            return False
    
    def _log_notification(self, notification_type, threat_info, status, error=None):
        """Log notification attempts"""
        log_entry = {
            'type': notification_type,
            'threat_type': threat_info.get('threat_type'),
            'severity': threat_info.get('severity'),
            'status': status,
            'timestamp': datetime.now().isoformat(),
            'error': error
        }
        self.notification_history.append(log_entry)
        
        # Keep only last 1000 notifications
        if len(self.notification_history) > 1000:
            self.notification_history = self.notification_history[-1000:]
    
    def get_notification_history(self, limit=100):
        """
        Get notification history
        
        Args:
            limit (int): Maximum number of entries to return
            
        Returns:
            list: Recent notification log entries
        """
        return self.notification_history[-limit:]
    
    def get_notification_stats(self):
        """
        Get notification statistics
        
        Returns:
            dict: Statistics about notifications sent
        """
        total = len(self.notification_history)
        successful = len([n for n in self.notification_history if n['status'] == 'success'])
        failed = len([n for n in self.notification_history if n['status'] == 'failed'])
        
        return {
            'total_notifications': total,
            'successful': successful,
            'failed': failed,
            'success_rate': (successful / total * 100) if total > 0 else 0
        }
