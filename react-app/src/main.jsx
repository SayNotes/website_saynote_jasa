import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import {createBrowserRouter, RouterProvider} from "react-router-dom";
import ItemsPage from "./components/Layouts/ItemsLayout.jsx";
import ErrorPage from "./components/pages/error.jsx";
// import { useState } from 'react'
// import reactLogo from './assets/react.svg'
// import viteLogo from '/vite.svg'

const router = createBrowserRouter([
  {
    path: "/",
    element: <ItemsPage/>,
    errorElement: <ErrorPage />,
  },
  {
    path: "/home",
    element: <ItemsPage/>
  },
]);

createRoot(document.getElementById('root')).render(
  // <StrictMode>    
  //   <App />
  // </StrictMode>,
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
)
