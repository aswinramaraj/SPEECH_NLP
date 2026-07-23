const mongoose = require('mongoose');

const AttemptSchema = new mongoose.Schema({
  supabaseChildId: { type: String, required: true },
  parentId:        { type: String, required: true },
  targetWord:      { type: String, required: true },
  spokenText:      { type: String },
  targetPhonemes:  [String],
  spokenPhonemes:  [String],
  score:           { type: Number },
  grade:           { type: String },
  feedback:        { type: String },
  wrongPhonemes: [{
    position: Number,
    expected: String,
    got:      String
  }],
}, { timestamps: true });

module.exports = mongoose.model('Attempt', AttemptSchema);