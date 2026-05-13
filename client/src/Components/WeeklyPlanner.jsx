import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import '../Styles/App.css'
import { FaMicrophone, FaMicrophoneSlash } from 'react-icons/fa'
import { AuthContext } from '../Context/authContext';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;


const WeeklyPlanner = () => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const [tasks, setTasks] = useState(days.reduce((acc, day) => ({ ...acc, [day]: [] }), {}));
  const [inputs, setInputs] = useState(days.reduce((acc, day) => ({ ...acc, [day]: '' }), {}));
  const [editIndex, setEditIndex] = useState({ day: null, index: null });

  const { currentUser } = useContext(AuthContext);

  useEffect(() => {
    if (!currentUser?.id) return;

    const fetchData = async () => {
      try {
        const res = await axios.get(`/planner/tasks/${currentUser.id}`);
        const groupedTasks = days.reduce((acc, day) => {
          acc[day] = res.data.filter(t => t.day === day);
          return acc;
        }, {});

        setTasks(groupedTasks);
      } catch (err) {
        console.error('Failed to fetch tasks:', err);
      }
    };

    fetchData();
  }, [currentUser?.id, tasks]);

  const handleInputChange = (day, value) => {
    setInputs(prev => ({ ...prev, [day]: value }));
  };

  const addTask = async (day) => {
    const taskText = inputs[day].trim();
    if (!taskText) return;

    const isEditing = editIndex.day === day && editIndex.index !== null;

    try {
      if (isEditing) {
        const taskToEdit = tasks[day][editIndex.index];
        const res = await axios.put(`/planner/tasks/${taskToEdit.id}`, { task: taskText });
        if (res.status === 200) {
          const updatedTasks = [...tasks[day]];
          updatedTasks[editIndex.index] = { ...updatedTasks[editIndex.index], task: taskText, updatedAt: new Date().toISOString() };
          setTasks({ ...tasks, [day]: updatedTasks });
          setInputs(prev => ({ ...prev, [day]: '' }));
          setEditIndex({ day: null, index: null });
        } else {
          console.error('Failed to update task');
        }
      } else {
        const res = await axios.post(`/planner/tasks/${currentUser.id}`, {
          day,
          task: taskText,
        });
        if (res.status === 201) {
          const newTask = res.data;
          setTasks(prev => ({
            ...prev,
            [day]: [...prev[day], newTask],
          }));
          setInputs(prev => ({ ...prev, [day]: '' }));
        } else {
          console.error('Failed to add task');
        }
      }
    } catch (err) {
      console.error('Error adding/updating task:', err.response?.data || err.message);
    }
  };

  const editTask = (day, index) => {
    const taskToEdit = tasks[day][index];
    setInputs(prev => ({ ...prev, [day]: taskToEdit.task || '' }));
    setEditIndex({ day, index });
  };

  const deleteTask = async (day, index) => {
    const taskToDelete = tasks[day][index];
    try {
      const res = await axios.delete(`/planner/tasks/${taskToDelete.id}`);
      if (res.status === 200) {
        const updatedTasks = tasks[day].filter((_, i) => i !== index);
        setTasks(prev => ({ ...prev, [day]: updatedTasks }));

        if (editIndex.day === day && editIndex.index === index) {
          setInputs(prev => ({ ...prev, [day]: '' }));
          setEditIndex({ day: null, index: null });
        }
      } else {
        console.error('Failed to delete task');
      }
    } catch (err) {
      console.error('Error deleting task:', err.response?.data || err.message);
    }
  };

  const startRecognition = (day) => {
    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInputs(prev => ({ ...prev, [day]: transcript }));
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
    };

    recognition.start();
  };

  return (
    <div className="weekly-planner">
      {days.map((day) => (
        <div
          key={day}
          className={`day-container ${day === 'Sunday' ? 'sunday-span' : ''}`}
        >
          <h2 className="day-title">{day}</h2>
          <div className="input-container-planner">
            <input
              type="text"
              value={inputs[day]}
              onChange={(e) => handleInputChange(day, e.target.value)}
              placeholder="Add task..."
              className="task-input"
            />
            <button onClick={() => startRecognition(day)} className="mic-button"><FaMicrophone /></button>
            <button
              onClick={() => addTask(day)}
              className="addTask-button"
            >
              {editIndex.day === day && editIndex.index !== null ? 'Update' : 'Add'}
            </button>
          </div>
          <ul className="task-list">
            {tasks[day].map((taskObj, index) => (
              <li key={taskObj.id} className="task-item">
                <span className="task-text">{taskObj.task}</span>
                <div className="task-buttons">
                  <button
                    onClick={() => editTask(day, index)}
                    className="editTask-button"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteTask(day, index)}
                    className="deleteTask-button"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

export default WeeklyPlanner;
