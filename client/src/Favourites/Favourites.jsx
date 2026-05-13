import React, { useState,useContext, useEffect } from 'react'
import FavouriteNotebooks from '../Notebooks/FavoriteNotebooks.jsx'
import FavouriteNotes from '../Notes/FavouriteNotes'
import Navbar from '../Components/Navbar'
import '../Styles/App.css'

const Favourites = () => {
  return (
    <div className='container'>
      <Navbar />
      <div className='main-content'>
        <h1>Favourites</h1>
        <h2>Your favourite notebooks</h2>
        <FavouriteNotebooks />
        <h2>Your favourite notes</h2>
        <FavouriteNotes />
      </div> 
    </div>
  )
}

export default Favourites
