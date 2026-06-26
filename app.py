from flask import Flask
from flask_cors import CORS
from models.database import init_db
from routes.auth import auth_bp
from routes.loans import loans_bp

app = Flask(__name__)
CORS(app)

app.register_blueprint(auth_bp, url_prefix="/api/v1/auth")
app.register_blueprint(loans_bp, url_prefix="/api/v1/loans")

if __name__ == "__main__":
    init_db()
    app.run(debug=True, port=5000)
