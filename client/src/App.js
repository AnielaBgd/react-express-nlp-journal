import { useContext, useEffect, useState } from "react"
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { AuthContext } from './Context/authContext.js'
import Header from './Components/Header'
import Home from './Home/Home'
import Welcome from './Components/Welcome'
import Register from './Register/Register'
import Login from './Login/Login'
import Favourites from "./Favourites/Favourites.jsx"
import Notebooks from './Notebooks/Notebooks'
import AddNotebook from './Notebooks/AddNotebook.jsx'
import Notebook from './Notebooks/Notebook.jsx'
import EditNotebook from './Notebooks/EditNotebook.jsx'
import Notes from './Notes/Notes'
import AddNote from './Notes/AddNote.jsx'
import EditNote from "./Notes/EditNote.jsx"
import Note from "./Notes/Note.jsx"
import Footer from "./Components/Footer.jsx"
import './Styles/App.css'

function App() {

  const { currentUser } = useContext(AuthContext);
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
    <Router>
      <div className="App">
        <Header />
        <Routes>
          <Route path="/" element={currentUser ? <Home /> : <Welcome />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/favourites" element={<Favourites />} />
          <Route path="/notebooks" element={<Notebooks />} />
          <Route path="/add-notebook" element={<AddNotebook />}></Route>
          <Route path="/edit-notebook/:id" element={<EditNotebook />}></Route>
          <Route path="/notebook/:id" element={<Notebook />}></Route>

          <Route path="/notes" element={<Notes />} />
          <Route path="/notes/:id" element={<Note />} />
          <Route path="/edit-note/:id" element={<EditNote />} />
          <Route path="/add-note" element={<AddNote />} />

        </Routes>
        {isMobile ? <Footer /> : ""}
      </div>
    </Router>
  );
}

export default App;
