import React, { useState, useEffect } from 'react'
import Navbar from '../Components/Navbar'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios'
import parse from 'html-react-parser'

const Notebook = () => {
  const params = useParams();
  const [notebook, setNotebook] = useState({})
  const [data, setData] = useState('')
  const [initialNotes, setInitialNotes] = useState([])
  const [notes, setNotes] = useState([])

  useEffect(() => {
    if (params.id) {
      axios.get(`/notebooks/get-notebook/${params.id}`)
        .then((response) => {
          setNotebook(response.data[0])
        })
        .catch(err => console.log(err))

      const fetchNotes = async () => {
        try {
          const res = await axios.get(`/notes/get-notes-for-notebook/${params.id}`);
          setNotes(res.data)
          setInitialNotes(res.data)
        } catch (err) {
          console.log(err);
        }
      };
      fetchNotes()
    }
  }, [params.id])

  const deleteNote = (noteId) => {
    axios.delete(`/notes/delete-note/${noteId}`)
    setNotes(notes.filter(note => note.id !== noteId))
  }

  const addNoteToFavourite = (e, noteId) => {
    axios.put(`/notes/add-note-to-favourite/${noteId}`)

    if (!e.target.classList.contains("favourite")) {
      e.target.classList.add("favourite")
    } else {
      e.target.classList.remove("favourite")
    }
  }

  const handleChange = (e) => {
    e.preventDefault()
    setData(e.target.value)
  }

   useEffect(() => {
      const keyword = data.trim().toLowerCase()
      if (keyword === '') {
        setNotes(initialNotes)
        return
      }
  
      const filtered = initialNotes.filter(note =>
        note.note_title.toLowerCase().includes(keyword)
      )
  
      setNotes(filtered)
    }, [data, initialNotes])

  return (
    <div className='container'>
      <Navbar />
      <div className='main-content'>
        <input className='search-bar' onChange={handleChange} placeholder='Search...' />
        <h1>{notebook.title}</h1>
        <div className='assistant-button'>
          <Link to="/notebooks">
            <i className='fa fa-arrow-left'></i>
          </Link>
        </div>
        <div className='card-container'>
          {notes.length ? (
            notes.map(note =>
              <div key={note.id} className='card-item' id={`card-item-${note.id}`}>
                <Link className='card-link-title' to={`/notes/${note.id}`}>
                  <h3 className='card-title' title="View note">{note.note_title}</h3>
                </Link>
                <div className='card-actions'>
                  <span id={`note-${note.id}`} >
                    <i onClick={(e) => addNoteToFavourite(e, note.id)} className={`fa fa-heart ${note.is_favourite ? 'favourite' : ''}`}></i>
                  </span>
                  <Link to={`/edit-note/${note.id}`}>
                    <i className='fa fa-edit'></i>
                  </Link>
                  <i onClick={() => deleteNote(note.id)} className='fa fa-trash'></i>
                </div>
                <div>
                  <div className='note-content'>
                    {note.note_content.length > 500 
                    ? parse(note.note_content.substring(0, 500) + ' ...')
                     : parse(note.note_content)}
                  </div>
                  {/* <h4 className='note-date'>Created at: {note.created_at.slice(0, 10).toString()}</h4>
                  {note.last_modified && <h4 className='note-second-date'>Last modified: {note.last_modified.slice(0, 10).toString()}</h4>} */}
                </div>

              </div>
            )
          )
            :
            (<p className='not-found'><i className='fa fa-info-circle'></i> No notes added yet.</p>)}
        </div>
      </div>
    </div>
  )
}

export default Notebook