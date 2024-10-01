import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

import Header from './components/Header'
import Banner from './components/Banner'
import Category from './components/Category'


function App() {

  return (
    
    <div className="bg-amber-50 min-h-screen">
      <Header />
      <Banner />
      <Category />
    </div>
  )

}



export default App
