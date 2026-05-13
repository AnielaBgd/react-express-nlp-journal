import React, { useState, useEffect, useContext } from 'react'
import Navbar from '../Components/Navbar'
import { Link } from 'react-router-dom'
import { AuthContext } from '../Context/authContext'
import axios from 'axios'

const Notebooks = () => {
  const [notebooks, setNotebooks] = useState([])
  const [initialNotebooks, setInitialNotebooks] = useState([])
  const [data, setData] = useState('')
  const { currentUser } = useContext(AuthContext)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`/notebooks/${currentUser.id}`);
        setInitialNotebooks(res.data)
        setNotebooks(res.data)
        console.log("Notebooks res:", res.data);
      } catch (err) {
        console.log(err);
      }
    }
    fetchData()
  }, [currentUser.id])

  useEffect(() => {
    const keyword = data.trim().toLowerCase()
    if (keyword === '') {
      setNotebooks(initialNotebooks)
      return
    }

    const filtered = initialNotebooks.filter(notebook =>
      notebook.title.toLowerCase().includes(keyword) ||
      notebook.description.toLowerCase().includes(keyword)
    )

    setNotebooks(filtered)
  }, [data, initialNotebooks])

  const handleChange = (e) => {
    setData(e.target.value)
  }

  const addNotebookToFavourite = (e, notebookId) => {
    axios.put(`/notebooks/add-notebook-to-favourite/${notebookId}`)

    if (!e.target.classList.contains("favourite")) {
      e.target.classList.add("favourite")
    } else {
      e.target.classList.remove("favourite")
    }
  }

  const deleteNotebook = (notebookId) => {
    axios.delete(`/notebooks/${notebookId}`)
    setNotebooks(notebooks.filter(notebook => notebook.id !== notebookId))
  }

  return (
    <div className='container'>
      <Navbar />
      <div className='main-content'>
        <div className='search-bar-container'>
          <input
            className='search-bar'
            onChange={handleChange}
            value={data}
            placeholder='Search...'
          />
        </div>

        <h1>Your notebooks</h1>
        <div className='assistant-button'>
          <Link to="/add-notebook">
            <i className='fa fa-plus' title="Add notebook"></i>
          </Link>
        </div>
        <div className='card-container'>
          {notebooks.length ?
            notebooks.map(notebook =>
              <div key={notebook.id} className='card-item'>
                <p className='card-actions'>
                  <span id={`notebook-${notebook.id}`}>
                    <i
                      onClick={(e) => addNotebookToFavourite(e, notebook.id)}
                      className={`fa fa-heart ${notebook.is_favourite ? 'favourite' : ''}`}
                      title="Add to favourites"
                    ></i>
                  </span>
                  <Link to={`/edit-notebook/${notebook.id}`}>
                    <i className='fa fa-edit' title="Edit notebook"></i>
                  </Link>
                  <i
                    onClick={() => deleteNotebook(notebook.id)}
                    className='fa fa-trash'
                    title="Delete notebook"
                  ></i>
                </p>
                <Link to={`/notebook/${notebook.id}`} className='card-link-title'>
                  <h3 className='card-title'>{notebook.title}</h3>
                </Link>
                <p className='notebook-description'>
                  {notebook.description}
                </p>
                <h4>Created at: {notebook.created_at.slice(0, 10)}</h4>
                {notebook.updated_at &&
                  <h4>Updated at: {notebook.updated_at.slice(0, 10)}</h4>
                }
              </div>
            )
            :
            <p className='not-found'>
              <i className='fa fa-info-circle'></i> No notebooks added yet.
            </p>}
        </div>
      </div>
    </div>
  )
}

export default Notebooks
