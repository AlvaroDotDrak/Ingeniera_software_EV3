
from flask import Flask, request, jsonify
from flask_cors import CORS
from config import Config
from models import User, Product, Sale, UserRole
from extensions import db
import jwt
from datetime import datetime, timedelta
from functools import wraps
import logging
from logging.handlers import RotatingFileHandler
import click

app = Flask(__name__)
app.config.from_object(Config)
db.init_app(app)
CORS(app)

# Configure audit logging
audit_handler = RotatingFileHandler('audit_trail.log', maxBytes=10000, backupCount=1)
audit_handler.setLevel(logging.INFO)
audit_formatter = logging.Formatter('%(asctime)s:%(levelname)s:%(message)s')
audit_handler.setFormatter(audit_formatter)
audit_logger = logging.getLogger('audit')
audit_logger.addHandler(audit_handler)
audit_logger.setLevel(logging.INFO)

# Configure server logging
werkzeug_logger = logging.getLogger('werkzeug')
werkzeug_logger.setLevel(logging.INFO)
server_handler = RotatingFileHandler('server.log', maxBytes=10000, backupCount=1)
server_handler.setFormatter(logging.Formatter('%(asctime)s:%(levelname)s:%(message)s'))
werkzeug_logger.addHandler(server_handler)

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if 'x-access-token' in request.headers:
            token = request.headers['x-access-token']
        if not token:
            return jsonify({'message' : 'Token is missing!'}), 401
        try: 
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = User.query.get(data['user_id'])
        except:
            return jsonify({'message' : 'Token is invalid!'}), 401
        return f(current_user, *args, **kwargs)
    return decorated

def admin_required(f):
    @wraps(f)
    def decorated(current_user, *args, **kwargs):
        if current_user.role != UserRole.ADMIN:
            return jsonify({'message': 'Admin role required'}), 403
        return f(current_user, *args, **kwargs)
    return decorated

@app.cli.command("init-db")
def init_db():
    db.create_all()
    if not User.query.filter_by(username='admin').first():
        admin_user = User(username='admin', role=UserRole.ADMIN)
        admin_user.set_password('admin')
        db.session.add(admin_user)
        db.session.commit()
        print("Admin user created.")
    print("Database initialized.")


@app.route('/')
def hello_world():
    return 'Hello, World!'

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(username=data['username']).first()
    if user and user.check_password(data['password']):
        token = jwt.encode({
            'user_id': user.id,
            'exp' : datetime.utcnow() + timedelta(minutes=30)
        }, app.config['SECRET_KEY'], algorithm="HS256")
        return jsonify({'token': token, 'role': user.role.value})
    return jsonify({'message': 'Invalid credentials'}), 401

@app.route('/api/products', methods=['GET'])
@token_required
def get_products(current_user):
    products = Product.query.all()
    return jsonify([{'id': p.id, 'name': p.name, 'stock': p.stock, 'precio_compra': p.precio_compra, 'precio_venta': p.precio_venta} for p in products])

@app.route('/api/products', methods=['POST'])
@token_required
@admin_required
def create_product(current_user):
    data = request.get_json()
    new_product = Product(name=data['name'], stock=data['stock'], precio_compra=data['precio_compra'], precio_venta=data['precio_venta'])
    db.session.add(new_product)
    db.session.commit()
    audit_logger.info(f"Admin '{current_user.username}' created product '{new_product.name}'")
    return jsonify({'message': 'Product created'})

@app.route('/api/products/<int:id>', methods=['PUT'])
@token_required
@admin_required
def update_product(current_user, id):
    product = Product.query.get_or_404(id)
    data = request.get_json()
    product.name = data['name']
    product.stock = data['stock']
    product.precio_compra = data['precio_compra']
    product.precio_venta = data['precio_venta']
    db.session.commit()
    audit_logger.info(f"Admin '{current_user.username}' updated product '{product.name}'")
    return jsonify({'message': 'Product updated'})

@app.route('/api/products/<int:id>', methods=['DELETE'])
@token_required
@admin_required
def delete_product(current_user, id):
    product = Product.query.get_or_404(id)
    db.session.delete(product)
    db.session.commit()
    audit_logger.info(f"Admin '{current_user.username}' deleted product '{product.name}'")
    return jsonify({'message': 'Product deleted'})

@app.route('/api/products/<int:id>', methods=['GET'])
@token_required
def get_product(current_user, id):
    product = Product.query.get_or_404(id)
    return jsonify({'id': product.id, 'name': product.name, 'stock': product.stock, 'precio_compra': product.precio_compra, 'precio_venta': product.precio_venta})

@app.route('/api/sales', methods=['POST'])
@token_required
def create_sale(current_user):
    data = request.get_json()
    try:
        quantity = int(data['quantity'])
        if quantity <= 0:
            return jsonify({'message': 'Quantity must be positive'}), 400
    except (ValueError, TypeError):
        return jsonify({'message': 'Invalid quantity'}), 400

    product = Product.query.get_or_404(data['product_id'])
    if product.stock < quantity:
        return jsonify({'message': 'Not enough stock'}), 400
    product.stock -= quantity
    total_price = product.precio_venta * quantity
    new_sale = Sale(product_id=data['product_id'], quantity=quantity, total_price=total_price)
    db.session.add(new_sale)
    db.session.commit()
    audit_logger.info(f"User '{current_user.username}' registered sale of {quantity} of '{product.name}'")
    return jsonify({'message': 'Sale registered'})

@app.route('/api/reports/sales', methods=['GET'])
@token_required
@admin_required
def get_sales_report(current_user):
    sales = Sale.query.all()
    return jsonify([{'id': s.id, 'product_id': s.product_id, 'quantity': s.quantity, 'total_price': s.total_price, 'sale_date': s.sale_date} for s in sales])

@app.route('/api/reports/inventory', methods=['GET'])
@token_required
@admin_required
def get_inventory_report(current_user):
    products = Product.query.all()
    return jsonify([{'id': p.id, 'name': p.name, 'stock': p.stock, 'precio_compra': p.precio_compra, 'precio_venta': p.precio_venta} for p in products])

if __name__ == '__main__':
    app.run(debug=True)


