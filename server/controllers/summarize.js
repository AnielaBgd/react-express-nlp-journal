import { pipeline } from '@xenova/transformers';

let summarizer = null;

const loadModel = async () => {
  if (!summarizer) {
    summarizer = await pipeline('summarization', 'Xenova/bart-large-cnn');
  }
};

export const summarizeNote = async (req, res) => {
  try {
    await loadModel();
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const output = await summarizer(text, {
      max_length: 250,
      min_length: 100,
      do_sample: false,
      num_beams: 8,
      length_penalty: 1.0,
      early_stopping: true,
    });

    const summary = output[0]?.summary_text || '';
    console.log(`Summary: ${summary}`);
    console.log(`Summary length (tokens): ${summary.split(' ').length}`);

    return res.json({ summary });

  } catch (err) {
    console.error('Summarization error:', err);

    if (!res.headersSent) {
      return res.status(500).json({ error: 'Failed to summarize text' });
    }
  }
};