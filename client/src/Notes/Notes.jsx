import React, { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../Context/authContext'
import Navbar from '../Components/Navbar'
import parse from 'html-react-parser'
import { Link } from 'react-router-dom'
import axios from 'axios'

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [data, setData] = useState('');
  const [initialNotes, setInitialNotes] = useState([]);
  const { currentUser } = useContext(AuthContext);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (currentUser.id) {
          const res = await axios.get(`/notes/get-notes/${currentUser.id}`);
          setNotes(res.data);
          setInitialNotes(res.data);

          console.log("Notes: ", res.data)
        }
      } catch (err) {
        console.log(err);
      }
    };
    fetchData();
  }, [currentUser.id]);

  useEffect(() => {
    const keyword = data.trim().toLowerCase();
    if (keyword === '') {
      setNotes(initialNotes);
      return;
    }

    const filtered = initialNotes.filter(note =>
      note.note_title.toLowerCase().includes(keyword) ||
      note.note_content.toLowerCase().includes(keyword)
    );

    setNotes(filtered);
  }, [data, initialNotes]);

  const deleteNote = (noteId) => {
    axios.delete(`/notes/delete-note/${noteId}`);
    setNotes(notes.filter(note => note.id !== noteId));
  };

  const addNoteToFavourite = (e, noteId) => {
    axios.put(`/notes/add-note-to-favourite/${noteId}`);

    if (!e.target.classList.contains("favourite")) {
      e.target.classList.add("favourite");
    } else {
      e.target.classList.remove("favourite");
    }
  };

  const handleChange = (e) => {
    setData(e.target.value);
  };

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

        <h1>Your notes</h1>
        <div className='assistant-button'>
          <Link to="/add-note">
            <i className='fa fa-plus'></i>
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
                  <span id={`note-${note.id}`}>
                    <i
                      onClick={(e) => addNoteToFavourite(e, note.id)}
                      className={`fa fa-heart ${note.is_favourite ? 'favourite' : ''}`}
                      title="Add to favourites"
                    ></i>
                  </span>
                  <Link to={`/edit-note/${note.id}`}>
                    <i className='fa fa-edit' title="Edit note"></i>
                  </Link>
                  <i
                    onClick={() => deleteNote(note.id)}
                    className='fa fa-trash'
                    title="Delete note"
                  ></i>
                </div>
                <div>
                  <h3 className='notebook-title'>{note.notebook_title}</h3>
                  <div className='note-content'>
                    {note.note_content.length > 500
                      ? parse(note.note_content.substring(0, 500) + ' ...')
                      : parse(note.note_content)}
                  </div>
                  <h4 className='note-date'>Created at: {note.created_at.slice(0, 10)}</h4>
                  {note.last_modified &&
                    <h4 className='note-second-date'>
                      Last modified: {note.last_modified.slice(0, 10)}
                    </h4>
                  }
                </div>
              </div>
            )
          ) : (
            <p className='not-found'>
              <i className='fa fa-info-circle'></i> No notes added yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notes;
