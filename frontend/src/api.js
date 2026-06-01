const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}))
    console.error('API error', payload)
    return null
  }
  return response.json()
}

export const fetchProducts = () => request('/products')
export const fetchCustomers = () => request('/customers')
export const fetchOrders = () => request('/orders')

export const postProduct = (data) => request('/products', {
  method: 'POST',
  body: JSON.stringify(data),
})

export const postCustomer = (data) => request('/customers', {
  method: 'POST',
  body: JSON.stringify(data),
})

export const postOrder = (data) => request('/orders', {
  method: 'POST',
  body: JSON.stringify(data),
})
