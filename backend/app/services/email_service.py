import json
import urllib.request
import urllib.error
import logging
from app.config import Config

logger = logging.getLogger(__name__)

def send_email_via_resend(to_email, subject, html_content):
    """
    Send emails via Resend HTTP API using standard urllib
    """
    api_key = Config.RESEND_API_KEY
    from_email = Config.FROM_EMAIL

    if not api_key:
        logger.warning("RESEND_API_KEY not configured. Skipping email dispatch.")
        return False

    url = "https://api.resend.com/emails"
    payload = {
        "from": from_email,
        "to": [to_email],
        "subject": subject,
        "html": html_content
    }

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "User-Agent": "OmniTrade-Ecommerce/1.0"
    }

    try:
        data = json.dumps(payload).encode('utf-8')
        req = urllib.request.Request(url, data=data, headers=headers, method='POST')
        with urllib.request.urlopen(req) as response:
            res_body = response.read().decode('utf-8')
            logger.info(f"Resend email sent successfully to {to_email}: {res_body}")
            print(f"Resend email sent successfully to {to_email}: {res_body}")
            return True
    except urllib.error.HTTPError as e:
        error_body = e.read().decode('utf-8')
        logger.error(f"Failed to send email via Resend to {to_email}: {e.code} - {error_body}")
        print(f"Failed to send email via Resend to {to_email}: {e.code} - {error_body}")
        return False
    except Exception as e:
        logger.error(f"Error sending email via Resend to {to_email}: {str(e)}")
        print(f"Error sending email via Resend to {to_email}: {str(e)}")
        return False
