import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Provider } from 'react-redux'
import { configureStore, createSlice } from '@reduxjs/toolkit'

// Import pages
import HomePage from './components/pages/HomePage.jsx'
import CartPage from './components/pages/CartPage.jsx'
import DashboardPage from './components/pages/DashboardPage.jsx'
import LoginPage from './components/pages/LoginPage.jsx'
import ErrorPage from './components/pages/ErrorPage.jsx'
import RegisterPage from './components/pages/RegisterPage.jsx'


const appSlice = createSlice({
  name: 'app',
  initialState: { value: 0 },
  reducers: {
    increment: (state) => { state.value += 1 },
    decrement: (state) => { state.value -= 1 },
  },
})

// ✅ masukkan slice ke store
const store = configureStore({
  reducer: {
    app: appSlice.reducer,
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="*" element={<ErrorPage />} />
        </Routes>
      </BrowserRouter>
    </Provider>
  </StrictMode>
)
