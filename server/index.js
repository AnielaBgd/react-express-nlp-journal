import express from "express";
import authRoutes from "./routes/auth.js";
import notebookRoutes from "./routes/notebooks.js";
import noteRoutes from "./routes/notes.js";
import plannerRoutes from "./routes/planner.js"
import cookieParser from "cookie-parser";
import { pipeline } from "@xenova/transformers";

const app = express();

app.use(express.json());
app.use(cookieParser());

const loadModel = async () => {
  const classifier = await pipeline('sentiment-analysis');
    app.locals.sentimentPipeline = classifier;
}

loadModel().then(() => {
  console.log('Sentiment model loaded');
}).catch(err => {
  console.error('Failed to load model:', err);
});

app.use("/api/auth", authRoutes);
app.use("/api/notebooks", notebookRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/planner", plannerRoutes)

app.listen(5000, () => {
    console.log("Connected!")
});



