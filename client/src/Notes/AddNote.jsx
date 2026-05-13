import React, { useState, useEffect, useContext } from 'react'
import Navbar from '../Components/Navbar'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { AuthContext } from '../Context/authContext'
import Tiptap from '../Components/Tiptap'

const AddNote = () => {
  const navigate = useNavigate()
  const [notebooks, setNotebooks] = useState([])
  const [notebook, setNotebook] = useState('')
  const [noteTitle, setNoteTitle] = useState('')
  const [noteEditorContent, setNoteEditorContent] = useState('')
  const [submitted, setIsSubmitted] = useState(false)
  const { currentUser } = useContext(AuthContext);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`/notebooks/${currentUser.id}`);
        setNotebooks(res.data);
      } catch (err) {
        console.log(err);
      }
    };
    if (currentUser?.id) {
      fetchData();
    }
  }, [currentUser]);

  useEffect(() => {
    if (notebooks.length > 0) {
      setNotebook(notebooks[0].id);
    }
  }, [notebooks]);

  const handleNotebookChange = (e) => {
    setNotebook(e.target.value)
  }

  const handleTitleChange = (e) => {
    setNoteTitle(e.target.value)
  }

  const handleEditorContent = (value) => {
    setNoteEditorContent(value)
  }

  const submitNote = (e) => {
    e.preventDefault();

    const formData = [
      {
        author: currentUser.id,
        notebookId: notebook,
        noteTitle: noteTitle,
        noteEditorContent: noteEditorContent,
      },
    ];
    console.log('Form data:', formData)

    setIsSubmitted(true);

    axios
      .post('/notes/add-note', formData)
      .then((response) => {
        setNoteTitle('');
        setNoteEditorContent('');
        setNotebook('');
        setIsSubmitted(false);
        navigate('/notes');

        navigate('/notes');
      })
      .catch((err) => {
        console.log(err);
        setIsSubmitted(false);
      });
  };

  return (
    <div className='container'>
      <Navbar />
      <div className='main-content'>
        <h1>Write a new note</h1>
        <div className='assistant-button'>
          <Link to="/notes">
            <i className='fa fa-arrow-left'></i>
          </Link>
        </div>
        <div className="editor">
          <Tiptap
            handleEditorContent={handleEditorContent}
            submitted={submitted} />
        </div>
        <form className="form-container" onSubmit={submitNote}>
          <div className="input-container">
            <h4>Title</h4>
            <input
              value={noteTitle}
              onChange={handleTitleChange}
              className="input-field"
              placeholder="Note title..."
              type="text"
              id="title"
              name="title"
              required
            />
          </div>
          <div className="input-container">
            <h4>Select notebook</h4>
            <select
              value={notebook}
              onChange={handleNotebookChange}
              className="input-field"
              required
            >
              {notebooks.map((nb) => (
                <option key={nb.id} value={nb.id}>
                  {nb.title}
                </option>
              ))}
            </select>
          </div>
          <div className="input-container">
            <button className="login-btn" type="submit"><i className="fa fa-paper-plane" aria-hidden="true"></i> Add note</button>
          </div>
        </form>

      </div>
    </div>
  )
}

export default AddNote
