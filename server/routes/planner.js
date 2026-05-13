import express from 'express'
import { addTask, getTasks, updateTask, deleteTask } from '../controllers/planner.js';

const router = express.Router();

router.post('/tasks/:id', addTask);
router.get('/tasks/:id', getTasks);
router.put('/tasks/:id', updateTask);
router.delete('/tasks/:id', deleteTask);

export default router;
