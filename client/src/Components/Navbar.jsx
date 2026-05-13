import React, { useContext, useEffect,useState } from 'react'
import '../Styles/Navbar.css'
import { Link } from 'react-router-dom'
import { AuthContext } from '../Context/authContext'
import Footer from './Footer'


const Navbar = () => {
  const { currentUser, logout } = useContext(AuthContext);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener('resize', handleResize);

    // Call once to ensure state is accurate on first mount
    handleResize();

    // Cleanup on unmount
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="navbar">
      <h2>Welcome as {currentUser?.username}</h2>
      <div className="links">
        <Link to="/" className="link"><i className="fa fa-home"></i> Home</Link>
        <Link to="/favourites" className="link"><i className="fa fa-heart"></i> Favourites</Link>
        <Link onClick={logout} to="/" className="link">
          <span><i className="fa fa-sign-out"></i> Log Out</span>
        </Link>
      </div>
      {isMobile ? "" : <Footer />}
    </div>
  )
}

export default Navbar
