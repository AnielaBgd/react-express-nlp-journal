# E-Notes

A full-stack AI web application developed with React and Express, Natural Language Processing (NLP) models and Human-Computer Interaction principles.


## Overview

The primary objective of this project was to explore how Artificial intelligence can enhance the process of digital journaling by prioritizing user needs, usability and user experience. 

## Technical Stack
*   **Frontend:** React.js
*   **Backend:** Node.js, Express.js
*   **Database:** MySQL
*   **AI/ML Integration:** 
    *   Web Speech Recognition API (Voice-To-Text)
    *   Sentiment Analysis model (Xenova/distil-bert-uncased-finetuned-sst-2-english)
    *   Named Entity Recognition (Xenova/bert-base-NER)
    *   Summarization (Xenova/bart-large-cnn)

## Key Features
*   **Voice-Enabled Entry:** Real-time speech-to-text journaling and daily task writing.
*   **Sentiment Analysis:** Classifies the average sentiment of a note based on its content. It is also used to display a daily average sentiment based on users' notes.
*   **Entity Extraction:** Identifies and tags key entities (names and locations) within notes.
*   **Smart Summaries:** Generates concise summaries of lengthy entries for quick review.
