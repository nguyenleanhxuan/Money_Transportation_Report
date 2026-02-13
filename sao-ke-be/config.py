import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

class Config:
    # MongoDB Configuration
    MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb+srv://anhxuan03102001:<db_password>@cluster0.tsrgiab.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0')
    MONGODB_DATABASE = os.getenv('MONGODB_DATABASE', 'saoke_db')
    MONGODB_COLLECTION = os.getenv('MONGODB_COLLECTION', 'transactions')
    
    # Flask Configuration
    FLASK_ENV = os.getenv('FLASK_ENV', 'development')
    FLASK_DEBUG = os.getenv('FLASK_DEBUG', 'True').lower() == 'true'
    PORT = int(os.getenv('PORT', 10000))
    
 