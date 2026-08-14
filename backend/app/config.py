import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "super-secret-ecommerce-key-2026")
    SUPER_ADMIN_EMAIL = os.getenv("SUPER_ADMIN_EMAIL", "admin@ecommerce.com").lower()
    
    _raw_db_url = os.getenv(
        "DATABASE_URL", 
        "postgresql+psycopg://postgres:Arvya2025@localhost:5432/ecommerce"
    )
    if _raw_db_url.startswith("postgresql://"):
        DATABASE_URL = _raw_db_url.replace("postgresql://", "postgresql+psycopg://", 1)
    elif _raw_db_url.startswith("postgres://"):
        DATABASE_URL = _raw_db_url.replace("postgres://", "postgresql+psycopg://", 1)
    else:
        DATABASE_URL = _raw_db_url
    
    # SuperTokens Core URL
    SUPERTOKENS_CONNECTION_URI = os.getenv("SUPERTOKENS_CONNECTION_URI", "https://try.supertokens.io")
    SUPERTOKENS_API_KEY = os.getenv("SUPERTOKENS_API_KEY", "")
    SUPERTOKENS_APP_NAME = "MultiTenantEcommerce"
    SUPERTOKENS_API_DOMAIN = os.getenv("API_DOMAIN", "http://68.183.88.7:5010")
    SUPERTOKENS_WEBSITE_DOMAIN = os.getenv("WEBSITE_DOMAIN", "https://multitenant-e-commerce-rose.vercel.app")


    # Razorpay Gateway
    RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID", "rzp_test_mockKey12345")
    RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET", "mockSecretKey67890")
    
    # Frontend Base URL & CORS configuration
    FRONTEND_URL = os.getenv("FRONTEND_URL", "https://multitenant-e-commerce-rose.vercel.app")
    CORS_ORIGINS = os.getenv("CORS_ORIGINS", "")


    # Resend Email Integration
    RESEND_API_KEY = os.getenv("RESEND_API_KEY", "re_68xzcofc_Poqym5XrJteSBKbRdhBh97hX")
    FROM_EMAIL = os.getenv("FROM_EMAIL", "info@foundinglegals.com")

