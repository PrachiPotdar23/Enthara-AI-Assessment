const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    const errorMessage = payload.detail || payload.error || payload.message || JSON.stringify(payload) || 'Unknown API error'
    console.error('API error', errorMessage, payload)
    throw new Error(errorMessage)
  }

  return payload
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
