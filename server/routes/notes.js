import express from "express";
import { getNotes, getNote, addNote, deleteNote, addNoteToFavourites, editNote, getFavouriteNotes, getNotesForNotebook, getSentimentOverTime } from "../controllers/note.js";
import { analyzeSentiment } from "../controllers/sentiment.js";
import { summarizeNote } from "../controllers/summarize.js";

const router = express.Router();

router.get("/get-notes/:userId", getNotes);
router.get("/get-favourites/:userId", getFavouriteNotes);
router.get("/get-note/:id", getNote);
router.get("/get-notes-for-notebook/:id", getNotesForNotebook);
router.post("/add-note", addNote);
router.delete("/delete-note/:id", deleteNote);
router.put("/add-note-to-favourite/:id", addNoteToFavourites);
router.put("/edit-note", editNote);
router.get("/get-sentiment-overtime/:userId", getSentimentOverTime);

router.post("/sentiment", analyzeSentiment);
router.post("/summarize", summarizeNote)

export default router;