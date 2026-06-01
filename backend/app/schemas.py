from datetime import datetime
from pydantic import BaseModel, EmailStr, Field, conint, constr

class ProductBase(BaseModel):
    name: constr(min_length=1, max_length=128)
    sku: constr(min_length=1, max_length=64)
    description: str | None = None
    price: float = Field(..., ge=0)
    stock: conint(ge=0)

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: constr(min_length=1, max_length=128) | None = None
    sku: constr(min_length=1, max_length=64) | None = None
    description: str | None = None
    price: float | None = Field(None, ge=0)
    stock: conint(ge=0) | None = None

class ProductRead(ProductBase):
    id: int

    class Config:
        orm_mode = True

class CustomerBase(BaseModel):
    name: constr(min_length=1, max_length=128)
    email: EmailStr

class CustomerCreate(CustomerBase):
    pass

class CustomerUpdate(BaseModel):
    name: constr(min_length=1, max_length=128) | None = None
    email: EmailStr | None = None

class CustomerRead(CustomerBase):
    id: int
    created_at: datetime

    class Config:
        orm_mode = True

class OrderItemCreate(BaseModel):
    product_id: int
    quantity: conint(gt=0)

class OrderItemRead(BaseModel):
    product_id: int
    quantity: int
    unit_price: float

    class Config:
        orm_mode = True

class OrderCreate(BaseModel):
    customer_id: int
    items: list[OrderItemCreate]

class OrderRead(BaseModel):
    id: int
    customer_id: int
    created_at: datetime
    total_amount: float
    items: list[OrderItemRead]

    class Config:
        orm_mode = True
