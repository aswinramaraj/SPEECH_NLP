const axios        = require('axios');
const FormData     = require('form-data');
const fs           = require('fs');
const Anthropic    = require('@anthropic-ai/sdk');
const Attempt      = require('../models/Attempt');
const ChildProfile = require('../models/ChildProfile');
const anthropic    = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

exports.checkPronunciation = async (req, res) => {
  const { targetWord, supabaseChildId } = req.body;
  const parentId  = req.user.id;
  const audioFile = req.file;
  try {
    // 1. Call Python ML (Phase 1 ngrok URL)
    const form = new FormData();
    form.append('target_word', targetWord);
    form.append('audio', fs.createReadStream(audioFile.path));
    const { data: ml } = await axios.post(
      `${process.env.ML_API_URL}/analyse/audio`,
      form, { headers: form.getHeaders() }
    );

    // 2. Claude — friendly feedback for child
    const msg = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514', max_tokens: 120,
      messages: [{ role: 'user', content:
        `Kind speech coach for kids aged 5-10.
Word: "${targetWord}", child said: "${ml.spoken}", score: ${ml.score}%.
Phoneme detail: ${ml.hint}.
One warm encouraging sentence max 15 words. Output sentence only.`
      }]
    });
    const feedback = msg.content[0].text;

    // 3. Save to MongoDB
    await Attempt.create({
      supabaseChildId, parentId, targetWord,
      spokenText: ml.spoken, score: ml.score,
      grade: ml.grade, feedback,
      targetPhonemes: ml.target_phonemes,
      spokenPhonemes: ml.spoken_phonemes,
      wrongPhonemes:  ml.wrong_phonemes
    });
    await ChildProfile.findOneAndUpdate(
      { supabaseChildId },
      { $inc: { totalScore: ml.score, totalAttempts: 1 } }
    );
    fs.unlinkSync(audioFile.path);

    res.json({ score: ml.score, grade: ml.grade, feedback,
               spokenText: ml.spoken, wrongPhonemes: ml.wrong_phonemes });
  } catch (e) {
    if (audioFile?.path) fs.unlinkSync(audioFile.path);
    res.status(500).json({ error: e.message });
  }
};