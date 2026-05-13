import { request, response } from 'express';
import { db } from '../config/db.js';


export const addNote = async (request, response) => {
    const note_data = request.body;
    const created_at = new Date().toJSON().slice(0, 10).toString()

    const pipeline = request.app.locals.sentimentPipeline;
    const analysis = await pipeline(note_data[0].noteEditorContent);
    const { label, score } = analysis[0];

    let sentiment_label;

    if (label === 'POSITIVE') {
        sentiment_label = score > 0.95 ? 'Very Positive' : 'Positive';
    } else if (label === 'NEGATIVE') {
        sentiment_label = score > 0.95 ? 'Very Negative' : 'Negative';
    } else {
        sentiment_label = 'Neutral';
    }

    const q = "INSERT INTO notes(title, note_content, author, notebook_id, created_at, sentiment_score, sentiment_label) VALUES(?,?,?,?,?,?,?)";



    db.query(q,
        [note_data[0].noteTitle,
        note_data[0].noteEditorContent,
        note_data[0].author,
        note_data[0].notebookId,
            created_at,
            score,
            sentiment_label
        ],
        (err, result) => {
            if (err) {
                console.error('SQL error:', err);
                response.send({ 'error': err.message })
            } else {
                console.log('Result debug: ', result)
                response.send({ 'success': 'Successfully added new note!' })
            }
        })
};

export const getNotes = (request, response) => {
    const { userId } = request.params;

    const q = `SELECT nts.id, 
    nts.title as 'note_title',
    nts.note_content as 'note_content', 
    nts.is_favourite as 'is_favourite',
    nts.created_at as 'created_at',
    nts.last_modified as 'last_modified',
    nts.author as 'author',
    ntbks.title as 'notebook_title'
    FROM e_notes_2_db.notes AS nts
    JOIN e_notes_2_db.notebooks as ntbks
    ON nts.notebook_id = ntbks.id AND author = ?
    ORDER by nts.id DESC`;

    db.query(q, userId, (err, result) => {
        response.send(result);
    })
};

export const getFavouriteNotes = (request, response) => {
    const { userId } = request.params;

    const q = `SELECT nts.id, 
    nts.title as 'note_title',
    nts.note_content as 'note_content', 
    nts.is_favourite as 'is_favourite',
    nts.author as 'author',
    ntbks.title as 'notebook_title'
    FROM e_notes_2_db.notes AS nts
    JOIN e_notes_2_db.notebooks as ntbks
    ON nts.notebook_id = ntbks.id AND author = (?) AND nts.is_favourite = 1
    ORDER by nts.id DESC`;

    db.query(q, userId, (err, result) => {
        response.send(result);
    })
};

export const getNote = (request, response) => {
    const { id } = request.params;

    const q = `SELECT nts.id, 
    nts.title as 'note_title',
    nts.note_content as 'note_content',
    nts.is_favourite as 'is_favourite',
    nts.author as 'author',
    nts.notebook_id as 'notebook_id',
    ntbks.title as 'notebook_title'
    FROM e_notes_2_db.notes AS nts
    JOIN e_notes_2_db.notebooks as ntbks
    ON nts.notebook_id = ntbks.id AND nts.id = ? `

    db.query(q, id, (err, result) => {
        response.send(result)
    });
};

export const addNoteToFavourites = (request, response) => {
    const { id } = request.params;
    const q = 'SELECT * from notes where id = ?';

    db.query(q, id, (err, result) => {
        if (result[0].is_favourite === 1) {
            const sqlUpdateForZero = "UPDATE notes SET is_favourite = 0 WHERE id = ?"
            db.query(sqlUpdateForZero, id, (err, result) => {
                response.send(result)
            })
        } else {
            const sqlUpdateForOne = "UPDATE notes SET is_favourite = 1 WHERE id = ?"
            db.query(sqlUpdateForOne, id, (err, result) => {
                response.send(result)
            })
        }
    })
};

export const deleteNote = (request, response) => {
    const { id } = request.params;
    const q = "DELETE FROM notes WHERE id = ?";

    db.query(q, id, (err, result) => {
        response.send(result);
    })
};

export const editNote = async (request, response) => {
    const note_data = request.body;
    const last_modified = new Date().toJSON().slice(0, 10).toString();

    const pipeline = request.app.locals.sentimentPipeline;

    const analysis = await pipeline(note_data[0].noteEditorContent);
    const { label, score } = analysis[0];

    let sentiment_label;

    if (label === 'POSITIVE') {
        sentiment_label = score > 0.95 ? 'Very Positive' : 'Positive';
    } else if (label === 'NEGATIVE') {
        sentiment_label = score > 0.95 ? 'Very Negative' : 'Negative';
    } else {
        sentiment_label = 'Neutral';
    }


    const q = "UPDATE notes SET title = ?, note_content = ?, notebook_id = ?, last_modified = ?, sentiment_score = ?, sentiment_label = ? WHERE id = ?";
    db.query(q, [note_data[0].noteTitle, note_data[0].noteEditorContent, note_data[0].notebookId, last_modified, score, sentiment_label, note_data[0].note_id], (err, result) => {
        response.send(result);
    })
};

export const getSentimentOverTime = (request, response) => {
    const { userId } = request.params;

    const q = `
        SELECT 
            daily.created_at,
            AVG(daily.sentiment_score) as avg_score,
            (SELECT sentiment_label
            FROM notes as n2
            WHERE DATE(n2.created_at) = daily.created_at
            GROUP BY sentiment_label
            ORDER BY COUNT(*) DESC
            LIMIT 1) as sentiment_label
        FROM (
            SELECT DATE(created_at) AS created_at, sentiment_score
            FROM notes
            WHERE author = ?
        ) as daily
        GROUP BY daily.created_at
        ORDER BY daily.created_at ASC;
    `;

    db.query(q, [userId], (err, result) => {
        if (err) {
            console.error("Database error:", err);
            return response.status(500).json({ error: 'Database query failed' });
        }
        response.json(result);
    });
};

export const getNotesForNotebook = (request, response) => {
    const { id } = request.params;
    const q = `SELECT nts.id, 
    nts.title as 'note_title',
    nts.note_content as 'note_content', 
    nts.is_favourite as 'is_favourite'
    FROM e_notes_2_db.notes AS nts
    JOIN e_notes_2_db.notebooks as ntbks
    ON nts.notebook_id = ntbks.id WHERE nts.notebook_id = ?
    ORDER by nts.id DESC`

    db.query(q, id, (err, result) => {
        response.send(result)
    });

};


