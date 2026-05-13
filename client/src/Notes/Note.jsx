import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Navbar from '../Components/Navbar'
import parse from 'html-react-parser'
import axios from 'axios'
import { pipeline } from '@xenova/transformers'

const Note = () => {
  const params = useParams();
  const [note, setNote] = useState({})

  const [people, setPeople] = useState([])
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)

  const [summary, setSummary] = useState('')
  const [summarizing, setSummarizing] = useState(false);

  useEffect(() => {
    if (params.id) {
      const fetchData = async () => {
        try {
          const res = await axios.get(`/notes/get-note/${params.id}`);
          console.log(res.data[0])
          setNote(res.data[0])
        } catch (err) {
          console.log(err);
        }
      };
      fetchData();
    }
  }, [params.id])

  useEffect(() => {
    const extractEntities = async () => {
      if (!note.note_content) return;

      setLoading(true)
      try {
        const ner = await pipeline('token-classification', 'Xenova/bert-base-NER', {
          aggregation_strategy: 'first', 
        })
        const result = await ner(note.note_content, { ignore_labels: ['O'] })

        const peopleSet = new Set()
        const locationsSet = new Set()

        result.forEach(({ word, entity }) => {
          const label = entity.replace(/^[BI]-/, '');
          if (label === 'PER')
            peopleSet.add(word);
          else
            if (label === 'LOC')
              locationsSet.add(word);
        });

        setPeople(Array.from(peopleSet))
        setLocations(Array.from(locationsSet))
      } catch (err) {
        console.log('NER error: ', err)
      } finally {
        setLoading(false)
      }
    }

    extractEntities()
  }, [note])

  const handleSummarize = async () => {
    if (!note.note_content) return;

    setSummarizing(true);
    setSummary('');

    try {
      const res = await axios.post('/notes/summarize', {
        text: note.note_content,
      });

      setSummary(res.data.summary || 'No summary generated.');
    } catch (err) {
      console.error('Summarization error:', err);
      setSummary('Could not generate summary.');
    } finally {
      setSummarizing(false);
    }
  };


  return (
    <div className='container'>
      <Navbar />
      <div className='main-content'>
        <div className='assistant-button'>
          <Link to="/notes">
            <i className='fa fa-arrow-left'></i>
          </Link>
        </div>
        <div className='note-container'>
          <div className='note-content'>
            <h1>{note.note_title}</h1>
            <h2 className='notebook-name'>{note.notebook_title}</h2>
            {parse(String(note.note_content))}
          </div>
        </div>
        <div className='entities-container'>
          <div className='people-list'>
            <strong>People mentioned:</strong>
            {loading ? <p>Loading...</p> : people.length > 0 ? (
              <ul>{people.map((person, i) => <li key={i}>{person}</li>)}</ul>
            ) : <p>None.</p>}
          </div>
          <div className='locations-list'>
            <strong>Locations mentioned:</strong>
            {loading ? <p>Loading...</p> : locations.length > 0 ? (
              <ul>{locations.map((location, i) => <li key={i}>{location}</li>)}</ul>
            ) : <p>None.</p>}
          </div>
        </div>
        <div className='summary-container'>
          <button onClick={handleSummarize} disabled={summarizing}>
            {summarizing ? 'Generating summary...' : 'Summarize'}
          </button>
          {summary && (
            <div className='summary-content'>
              <h3>Summary</h3>
              <p>{summary}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Note
