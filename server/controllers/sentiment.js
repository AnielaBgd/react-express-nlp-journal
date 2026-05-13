import { pipeline } from '@xenova/transformers';

let classifier = null;

const loadModel = async () => {
  if (!classifier) {
    classifier = await pipeline(
      'sentiment-analysis',
      'Xenova/distilbert-base-uncased-finetuned-sst-2-english'
    );
    console.log("Loaded distilbert sentiment model");
  }
};

export const analyzeSentiment = async (req, res) => {
  console.log('analyzeSentiment called');

  try {
    await loadModel();
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const result = await classifier(text);
    const { label, score } = result[0];

    res.json({ label, score });
  } catch (err) {
    console.error('Sentiment analysis error:', err);
    res.status(500).json({ error: 'Failed to analyze sentiment' });
  }
};

