import { useEffect, useMemo, useState } from 'react'
import { fetchCustomers, fetchOrders, fetchProducts, postCustomer, postOrder, postProduct } from './api'

const TABS = ['Products', 'Customers', 'Orders']

function App() {
  const [activeTab, setActiveTab] = useState('Products')
  const [products, setProducts] = useState([])
  const [customers, setCustomers] = useState([])
  const [orders, setOrders] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const [productForm, setProductForm] = useState({ name: '', sku: '', description: '', price: '', stock: '' })
  const [customerForm, setCustomerForm] = useState({ name: '', email: '' })
  const [orderForm, setOrderForm] = useState({ customer_id: '', items: [{ product_id: '', quantity: '' }] })

  const loadData = async () => {
    setLoading(true)
    setProducts(await fetchProducts())
    setCustomers(await fetchCustomers())
    setOrders(await fetchOrders())
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  const orderProducts = useMemo(() => products.map((product) => ({
    id: product.id,
    label: `${product.name} (${product.sku}) - ${product.stock} in stock`,
  })), [products])

  const handleSubmitProduct = async (e) => {
    e.preventDefault()
    const created = await postProduct({
      name: productForm.name,
      sku: productForm.sku,
      description: productForm.description,
      price: Number(productForm.price),
      stock: Number(productForm.stock),
    })
    if (created) {
      setProductForm({ name: '', sku: '', description: '', price: '', stock: '' })
      loadData()
      setMessage('Product saved successfully')
    }
  }

  const handleSubmitCustomer = async (e) => {
    e.preventDefault()
    const created = await postCustomer({
      name: customerForm.name,
      email: customerForm.email,
    })
    if (created) {
      setCustomerForm({ name: '', email: '' })
      loadData()
      setMessage('Customer saved successfully')
    }
  }

  const handleSubmitOrder = async (e) => {
    e.preventDefault()
    const payload = {
      customer_id: Number(orderForm.customer_id),
      items: orderForm.items.map((item) => ({
        product_id: Number(item.product_id),
        quantity: Number(item.quantity),
      })),
    }
    const created = await postOrder(payload)
    if (created) {
      setOrderForm({ customer_id: '', items: [{ product_id: '', quantity: '' }] })
      loadData()
      setMessage('Order placed successfully')
    }
  }

  const updateOrderItem = (index, field, value) => {
    setOrderForm((current) => {
      const items = [...current.items]
      items[index] = { ...items[index], [field]: value }
      return { ...current, items }
    })
  }

  const addOrderItem = () => {
    setOrderForm((current) => ({ ...current, items: [...current.items, { product_id: '', quantity: '' }] }))
  }

  const content = {
    Products: (
      <section>
        <h2>Products</h2>
        <div className="grid">
          {products.map((product) => (
            <article key={product.id} className="card">
              <strong>{product.name}</strong>
              <p>SKU: {product.sku}</p>
              <p>Stock: {product.stock}</p>
              <p>Price: ${Number(product.price).toFixed(2)}</p>
            </article>
          ))}
        </div>
        <form className="form" onSubmit={handleSubmitProduct}>
          <h3>Add Product</h3>
          <label>Name<input value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} required /></label>
          <label>SKU<input value={productForm.sku} onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })} required /></label>
          <label>Description<input value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} /></label>
          <label>Price<input type="number" step="0.01" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} required /></label>
          <label>Stock<input type="number" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} required /></label>
          <button type="submit">Save Product</button>
        </form>
      </section>
    ),

    Customers: (
      <section>
        <h2>Customers</h2>
        <div className="grid">
          {customers.map((customer) => (
            <article key={customer.id} className="card">
              <strong>{customer.name}</strong>
              <p>{customer.email}</p>
            </article>
          ))}
        </div>
        <form className="form" onSubmit={handleSubmitCustomer}>
          <h3>Add Customer</h3>
          <label>Name<input value={customerForm.name} onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })} required /></label>
          <label>Email<input type="email" value={customerForm.email} onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })} required /></label>
          <button type="submit">Save Customer</button>
        </form>
      </section>
    ),

    Orders: (
      <section>
        <h2>Orders</h2>
        <div className="grid">
          {orders.map((order) => (
            <article key={order.id} className="card">
              <strong>Order #{order.id}</strong>
              <p>Customer: {order.customer_id}</p>
              <p>Total: ${Number(order.total_amount).toFixed(2)}</p>
              <p>Items: {order.items.length}</p>
            </article>
          ))}
        </div>
        <form className="form" onSubmit={handleSubmitOrder}>
          <h3>Place Order</h3>
          <label>Customer
            <select value={orderForm.customer_id} onChange={(e) => setOrderForm({ ...orderForm, customer_id: e.target.value })} required>
              <option value="">Select customer</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>{customer.name}</option>
              ))}
            </select>
          </label>
          {orderForm.items.map((item, index) => (
            <div key={index} className="order-item">
              <select value={item.product_id} onChange={(e) => updateOrderItem(index, 'product_id', e.target.value)} required>
                <option value="">Select product</option>
                {orderProducts.map((product) => (
                  <option key={product.id} value={product.id}>{product.label}</option>
                ))}
              </select>
              <input type="number" placeholder="Quantity" min="1" value={item.quantity} onChange={(e) => updateOrderItem(index, 'quantity', e.target.value)} required />
            </div>
          ))}
          <button type="button" onClick={addOrderItem}>Add Item</button>
          <button type="submit">Place Order</button>
        </form>
      </section>
    ),
  }

  return (
    <div className="page">
      <header className="hero">
        <div>
          <h1>Inventory & Order Management</h1>
          <p>Manage products, customers, inventory, and orders from a single dashboard.</p>
        </div>
      </header>
      <nav className="tabs">
        {TABS.map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={activeTab === tab ? 'active' : ''}>
            {tab}
          </button>
        ))}
      </nav>
      <main>
        {loading ? <p>Loading…</p> : content[activeTab]}
      </main>
      {message && <div className="toast">{message}</div>}
    </div>
  )
}

export default App
