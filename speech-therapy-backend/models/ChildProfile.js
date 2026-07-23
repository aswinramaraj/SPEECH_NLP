const mongoose = require('mongoose');

const ChildSchema = new mongoose.Schema({
  supabaseChildId: { type: String, required: true, unique: true },
  parentId:        { type: String, required: true },
  name:            { type: String, required: true },
  age:             { type: Number },
  level:           { type: String, default: 'easy' },
  totalScore:      { type: Number, default: 0 },
  totalAttempts:   { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('ChildProfile', ChildSchema);