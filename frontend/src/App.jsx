import { useEffect, useMemo, useState } from 'react'
import { fetchCustomers, fetchOrders, fetchProducts, postCustomer, postOrder, postProduct } from './api'

const TABS = ['Products', 'Customers', 'Orders']

function App() {
  const [activeTab, setActiveTab] = useState('Products')
  const [products, setProducts] = useState([])
  const [customers, setCustomers] = useState([])
  const [orders, setOrders] = useState([])
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [loading, setLoading] = useState(false)

  const [productForm, setProductForm] = useState({ name: '', sku: '', description: '', price: '', stock: '' })
  const [customerForm, setCustomerForm] = useState({ name: '', email: '' })
  const [orderForm, setOrderForm] = useState({ customer_id: '', items: [{ product_id: '', quantity: '' }] })

  const loadData = async () => {
    setLoading(true)
    try {
      setProducts(await fetchProducts())
      setCustomers(await fetchCustomers())
      setOrders(await fetchOrders())
    } catch (err) {
      showMessage('Failed to load data', 'error')
    }
    setLoading(false)
  }

  const showMessage = (text, type = 'success') => {
    setMessage(text)
    setMessageType(type)
    setTimeout(() => setMessage(''), 4000)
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
    if (!productForm.name || !productForm.sku || !productForm.price || productForm.stock === '') {
      showMessage('Please fill in all required fields', 'error')
      return
    }

    try {
      await postProduct({
        name: productForm.name,
        sku: productForm.sku,
        description: productForm.description,
        price: Number(productForm.price),
        stock: Number(productForm.stock),
      })
      setProductForm({ name: '', sku: '', description: '', price: '', stock: '' })
      await loadData()
      showMessage('✓ Product saved successfully')
    } catch (error) {
      showMessage(error.message || 'Failed to save product', 'error')
    }
  }

  const handleSubmitCustomer = async (e) => {
    e.preventDefault()
    if (!customerForm.name || !customerForm.email) {
      showMessage('Please fill in all required fields', 'error')
      return
    }

    try {
      await postCustomer({
        name: customerForm.name,
        email: customerForm.email,
      })
      setCustomerForm({ name: '', email: '' })
      await loadData()
      showMessage('✓ Customer saved successfully')
    } catch (error) {
      showMessage(error.message || 'Failed to save customer', 'error')
    }
  }

  const handleSubmitOrder = async (e) => {
    e.preventDefault()
    if (!orderForm.customer_id || !orderForm.items[0].product_id) {
      showMessage('Please select customer and product', 'error')
      return
    }
    const payload = {
      customer_id: Number(orderForm.customer_id),
      items: orderForm.items.map((item) => ({
        product_id: Number(item.product_id),
        quantity: Number(item.quantity),
      })),
    }

    try {
      await postOrder(payload)
      setOrderForm({ customer_id: '', items: [{ product_id: '', quantity: '' }] })
      await loadData()
      showMessage('✓ Order placed successfully')
    } catch (error) {
      showMessage(error.message || 'Failed to place order', 'error')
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

  const removeOrderItem = (index) => {
    setOrderForm((current) => ({
      ...current,
      items: current.items.filter((_, i) => i !== index)
    }))
  }

  const content = {
    Products: (
      <section>
        <h2>📦 Products</h2>
        {products.length === 0 ? (
          <div className="empty-state">
            <p>No products yet. Add one to get started!</p>
          </div>
        ) : (
          <div className="grid">
            {products.map((product) => (
              <article key={product.id} className="card">
                <strong>{product.name}</strong>
                <p><strong>SKU:</strong> {product.sku}</p>
                <p><strong>Price:</strong> ${Number(product.price).toFixed(2)}</p>
                <p><strong>Stock:</strong> <span style={{color: product.stock > 0 ? '#48bb78' : '#f56565'}}>{product.stock} units</span></p>
                {product.description && <p><strong>Description:</strong> {product.description}</p>}
              </article>
            ))}
          </div>
        )}
        <form className="form" onSubmit={handleSubmitProduct}>
          <h3>➕ Add New Product</h3>
          <label><span>Product Name *</span><input value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} placeholder="e.g., Laptop" required /></label>
          <label><span>SKU *</span><input value={productForm.sku} onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })} placeholder="e.g., LAP-001" required /></label>
          <label><span>Price (USD) *</span><input type="number" step="0.01" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} placeholder="0.00" required /></label>
          <label><span>Stock Quantity *</span><input type="number" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} placeholder="0" required /></label>
          <label><span>Description</span><input value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} placeholder="Optional description" /></label>
          <button type="submit">Save Product</button>
        </form>
      </section>
    ),

    Customers: (
      <section>
        <h2>👥 Customers</h2>
        {customers.length === 0 ? (
          <div className="empty-state">
            <p>No customers yet. Add one to get started!</p>
          </div>
        ) : (
          <div className="grid">
            {customers.map((customer) => (
              <article key={customer.id} className="card">
                <strong>{customer.name}</strong>
                <p><strong>Email:</strong> {customer.email}</p>
                <p style={{color: '#718096', fontSize: '12px'}}>Added: {new Date(customer.created_at).toLocaleDateString()}</p>
              </article>
            ))}
          </div>
        )}
        <form className="form" onSubmit={handleSubmitCustomer}>
          <h3>➕ Add New Customer</h3>
          <label><span>Full Name *</span><input value={customerForm.name} onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })} placeholder="e.g., John Doe" required /></label>
          <label><span>Email Address *</span><input type="email" value={customerForm.email} onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })} placeholder="e.g., john@example.com" required /></label>
          <button type="submit">Save Customer</button>
        </form>
      </section>
    ),

    Orders: (
      <section>
        <h2>📋 Orders</h2>
        {orders.length === 0 ? (
          <div className="empty-state">
            <p>No orders yet. Create one to get started!</p>
          </div>
        ) : (
          <div className="grid">
            {orders.map((order) => (
              <article key={order.id} className="card">
                <strong>Order #{order.id}</strong>
                <p><strong>Customer ID:</strong> {order.customer_id}</p>
                <p><strong>Total:</strong> ${Number(order.total_amount).toFixed(2)}</p>
                <p><strong>Items:</strong> {order.items.length}</p>
                <p style={{color: '#718096', fontSize: '12px'}}>Placed: {new Date(order.created_at).toLocaleDateString()}</p>
              </article>
            ))}
          </div>
        )}
        <form className="form" onSubmit={handleSubmitOrder}>
          <h3>➕ Place New Order</h3>
          <label><span>Select Customer *</span>
            <select value={orderForm.customer_id} onChange={(e) => setOrderForm({ ...orderForm, customer_id: e.target.value })} required>
              <option value="">-- Choose a customer --</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>{customer.name} ({customer.email})</option>
              ))}
            </select>
          </label>
          <div style={{marginBottom: '16px'}}>
            <span style={{display: 'block', fontWeight: 600, marginBottom: '12px', color: '#2d3748'}}>Order Items *</span>
            {orderForm.items.map((item, index) => (
              <div key={index} className="order-item">
                <select value={item.product_id} onChange={(e) => updateOrderItem(index, 'product_id', e.target.value)} required>
                  <option value="">-- Choose product --</option>
                  {orderProducts.map((product) => (
                    <option key={product.id} value={product.id}>{product.label}</option>
                  ))}
                </select>
                <input type="number" placeholder="Qty" min="1" value={item.quantity} onChange={(e) => updateOrderItem(index, 'quantity', e.target.value)} required />
                {orderForm.items.length > 1 && (
                  <button type="button" style={{background: '#fc8181', padding: '10px'}} onClick={() => removeOrderItem(index)}>Remove</button>
                )}
              </div>
            ))}
          </div>
          <button type="button" onClick={addOrderItem}>+ Add Item</button>
          <button type="submit">Place Order</button>
        </form>
      </section>
    ),
  }

  return (
    <div className="page">
      <header className="hero">
        <div>
          <h1>📊 Inventory & Order Management</h1>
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
        {loading ? <div style={{textAlign: 'center', padding: '40px'}}><p className="loading">⏳ Loading...</p></div> : content[activeTab]}
      </main>
      {message && <div className="toast">{message}</div>}
    </div>
  )
}

export default App
