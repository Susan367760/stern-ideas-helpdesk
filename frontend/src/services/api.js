
import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/'

const api = axios.create({
  baseURL: API_BASE_URL.endsWith('/')
    ? API_BASE_URL
    : `${API_BASE_URL}/`,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach the saved login token to protected API requests.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('helpdesk_token')

  if (token) {
    config.headers.Authorization = `Token ${token}`
  }

  return config
})

export default api
