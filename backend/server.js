const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Connect to MongoDB
mongoose.connect('mongodb://localhost/urlShortener', { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

// Define URL schema
const urlSchema = new mongoose.Schema({
  original_url: String,
  short_code: String,
  created_at: { type: Date, default: Date.now },
  visit_count: { type: Number, default: 0 }
});

const Url = mongoose.model('Url', urlSchema);

// Routes will go here

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
const shortid = require('shortid');

app.post('/api/shorten', async (req, res) => {
  const { original_url } = req.body;
  if (!original_url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  // Check if URL already exists
  let url = await Url.findOne({ original_url });
  if (url) {
    return res.json({ short_code: url.short_code });
  }

  // Create new short URL
  const short_code = shortid.generate();
  url = new Url({ original_url, short_code });
  await url.save();

  res.json({ short_code });
});
app.get('/:short_code', async (req, res) => {
  const { short_code } = req.params;
  const url = await Url.findOne({ short_code });

  if (url) {
    url.visit_count += 1;
    await url.save();
    return res.redirect(url.original_url);
  }
  return res.status(404).send('URL not found');
});
