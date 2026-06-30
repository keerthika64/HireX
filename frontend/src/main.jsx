import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import { store } from './redux/store'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <BrowserRouter>
      <App />
      <Toaster position="top-right" toastOptions={{
        style: { background: '#1f2937', color: '#f9fafb', borderRadius: '10px' },
        success: { iconTheme: { primary: '#6366f1', secondary: '#fff' } }
      }} />
    </BrowserRouter>
  </Provider>
)
