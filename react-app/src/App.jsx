import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

import Header from './components/Header'
import Banner from './components/Banner'
import ListItem from './components/Blocks/ListItem'

function App() {
  return (
    <div className="min-h-screen bg-amber-50">
      <Header />
      <Banner />
      <ListItem />
    </div>
  );
}


 
export default App
