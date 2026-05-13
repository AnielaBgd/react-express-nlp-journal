import { db } from "../config/db.js";

export const addTask = async (request, response) => {
    const { day, task } = request.body;
    const userId = parseInt(request.params.id); // Get from URL
    const validDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    if (!validDays.includes(day) || !task || task.trim() === '') {
        return response.status(400).json({ error: 'Invalid day or task' });
    }

    const q = "INSERT INTO planner (userId, day, task) VALUES (?, ?, ?)";
    db.query(q, [userId, day, task], (err, result) => {
        if (err) {
            console.error(err);
            return response.status(500).json({ error: 'Server error' });
        }
        response.status(201).json({ success: 'Successfully added new task!', taskId: result.insertId });
    });
};

export const getTasks = (request, response) => {
    const userId = parseInt(request.params.id);
    if (!userId) {
        return response.status(400).json({ error: 'userId cannot be empty' });
    }
    const q = "SELECT * FROM planner WHERE userId = (?) ORDER BY createdAt DESC";
    db.query(q, [userId], (err, result) => {
        if (err) {
            return response.status(500).json({ error: err.message });
        }

        response.status(200).json(result);
    });
}

export const updateTask = (request, response) => {
    const { id } = request.params;
    const { task } = request.body;

    if (!task || task.trim() === '') {
        return response.status(400).json({ error: 'Task cannot be empty' });
    }

    const q = "UPDATE planner SET task = ?, updatedAt = CURRENT_TIMESTAMP where id = ?";
    db.query(q, [task, id], (err, result) => {
        if (err) {
            return response.status(500).json({error: err.message})
        }
        response.status(200).json(result);
    });
};

export const deleteTask = (request, response) => {
    const { id } = request.params;

    const q = "DELETE FROM planner WHERE id = ?";
    db.query(q, [id], (err, result) => {
        if (err) {
            console.error(err);
            return response.status(500).json({ error: 'Server error' });
        }
        if (result.affectedRows === 0) {
            return response.status(404).json({ error: 'Task not found' });
        }
        response.status(200).json({ message: 'Task deleted successfully' });
    });
};
