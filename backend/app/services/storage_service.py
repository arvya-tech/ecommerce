import os
import uuid
from werkzeug.utils import secure_filename

# Determine base directory
BASE_DIR = os.path.abspath(os.path.dirname(os.path.dirname(__file__)))
UPLOAD_DIR = os.path.join(BASE_DIR, "static", "uploads", "products")

# Ensure the upload directory exists
os.makedirs(UPLOAD_DIR, exist_ok=True)

class StorageService:
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp', 'gif'}

    @classmethod
    def allowed_file(cls, filename):
        return '.' in filename and filename.rsplit('.', 1)[1].lower() in cls.ALLOWED_EXTENSIONS

    @classmethod
    def save_product_image(cls, file) -> str:
        """
        Saves an uploaded image locally and returns the public URL.
        """
        if not file or not cls.allowed_file(file.filename):
            raise ValueError("Invalid file or file type not allowed")

        # Create a unique filename
        ext = file.filename.rsplit('.', 1)[1].lower()
        unique_filename = f"{uuid.uuid4().hex}.{ext}"
        secure_name = secure_filename(unique_filename)
        
        file_path = os.path.join(UPLOAD_DIR, secure_name)
        
        # Save file to disk
        file.save(file_path)
        
        # Return logical path to be served by Flask
        return f"/static/uploads/products/{secure_name}"

storage_service = StorageService()
