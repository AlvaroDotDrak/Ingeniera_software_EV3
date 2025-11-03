from extensions import db
from werkzeug.security import generate_password_hash, check_password_hash
import enum
from datetime import datetime

class UserRole(enum.Enum):
    ADMIN = 'Admin'
    VENDEDOR = 'Vendedor'

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(64), index=True, unique=True)
    password_hash = db.Column(db.String(128))
    role = db.Column(db.Enum(UserRole), default=UserRole.VENDEDOR)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

class Product(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(128), index=True)
    stock = db.Column(db.Integer, default=0)
    precio_compra = db.Column(db.Float, default=0.0)
    precio_venta = db.Column(db.Float, default=0.0)

class Sale(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    product_id = db.Column(db.Integer, db.ForeignKey('product.id'))
    quantity = db.Column(db.Integer)
    total_price = db.Column(db.Float)
    sale_date = db.Column(db.DateTime, default=datetime.utcnow)
