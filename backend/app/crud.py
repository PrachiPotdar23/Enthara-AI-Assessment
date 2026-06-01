from decimal import Decimal
from sqlalchemy.orm import Session
from sqlalchemy import select

from . import models, schemas


def get_products(db: Session, skip: int = 0, limit: int = 100):
    return db.scalars(select(models.Product).offset(skip).limit(limit)).all()


def get_product(db: Session, product_id: int):
    return db.get(models.Product, product_id)


def create_product(db: Session, product: schemas.ProductCreate):
    db_product = models.Product(**product.model_dump())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


def update_product(db: Session, product_id: int, product: schemas.ProductUpdate):
    db_product = get_product(db, product_id)
    if not db_product:
        return None
    update_data = product.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_product, field, value)
    db.commit()
    db.refresh(db_product)
    return db_product


def delete_product(db: Session, product_id: int):
    db_product = get_product(db, product_id)
    if not db_product:
        return False
    db.delete(db_product)
    db.commit()
    return True


def get_customers(db: Session, skip: int = 0, limit: int = 100):
    return db.scalars(select(models.Customer).offset(skip).limit(limit)).all()


def get_customer(db: Session, customer_id: int):
    return db.get(models.Customer, customer_id)


def create_customer(db: Session, customer: schemas.CustomerCreate):
    db_customer = models.Customer(**customer.model_dump())
    db.add(db_customer)
    db.commit()
    db.refresh(db_customer)
    return db_customer


def update_customer(db: Session, customer_id: int, customer: schemas.CustomerUpdate):
    db_customer = get_customer(db, customer_id)
    if not db_customer:
        return None
    update_data = customer.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_customer, field, value)
    db.commit()
    db.refresh(db_customer)
    return db_customer


def delete_customer(db: Session, customer_id: int):
    db_customer = get_customer(db, customer_id)
    if not db_customer:
        return False
    db.delete(db_customer)
    db.commit()
    return True


def get_orders(db: Session, skip: int = 0, limit: int = 100):
    return db.scalars(select(models.Order).offset(skip).limit(limit)).all()


def get_order(db: Session, order_id: int):
    return db.get(models.Order, order_id)


def create_order(db: Session, order: schemas.OrderCreate):
    if not order.items:
        raise ValueError("Order must contain at least one item")

    customer = get_customer(db, order.customer_id)
    if not customer:
        raise ValueError("Customer does not exist")

    product_ids = [item.product_id for item in order.items]
    products = db.scalars(select(models.Product).where(models.Product.id.in_(product_ids))).all()
    product_map = {product.id: product for product in products}

    line_items = []
    total_amount = Decimal("0.00")

    for item in order.items:
        product = product_map.get(item.product_id)
        if not product:
            raise ValueError(f"Product {item.product_id} not found")
        if item.quantity > product.stock:
            raise ValueError(f"Insufficient stock for product {product.name} ({product.sku})")
        if item.quantity <= 0:
            raise ValueError("Order item quantity must be positive")

        product.stock -= item.quantity
        line_total = Decimal(str(product.price)) * item.quantity
        total_amount += line_total
        line_items.append(models.OrderItem(
            product_id=product.id,
            quantity=item.quantity,
            unit_price=product.price,
        ))

    db_order = models.Order(customer_id=order.customer_id, total_amount=total_amount)
    db_order.items = line_items
    db.add(db_order)
    db.commit()
    db.refresh(db_order)
    return db_order
