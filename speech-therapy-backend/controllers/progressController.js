const { supabaseAdmin } = require('../config/supabase');
const ChildProfile      = require('../models/ChildProfile');
const Attempt           = require('../models/Attempt');

exports.createChild = async (req, res) => {
  const { name, age, level } = req.body;
  try {
    // Save in Supabase (ACID source of truth)
    const { data, error } = await supabaseAdmin
      .from('child_profiles')
      .insert({ parent_id: req.user.id, name, age, level })
      .select().single();
    if (error) throw error;

    // Mirror in MongoDB (fast progress queries)
    await ChildProfile.create({
      supabaseChildId: data.id,
      parentId: req.user.id,
      name, age, level
    });
    res.json(data);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.getChildren = async (req, res) => {
  const { data } = await supabaseAdmin
    .from('child_profiles')
    .select('*').eq('parent_id', req.user.id);
  res.json(data);
};

exports.getHistory = async (req, res) => {
  const attempts = await Attempt
    .find({ supabaseChildId: req.params.childId })
    .sort({ createdAt: -1 }).limit(50);
  res.json(attempts);
};

exports.getWeakWords = async (req, res) => {
  const weak = await Attempt.aggregate([
    { $match:  { supabaseChildId: req.params.childId } },
    { $group:  { _id: '$targetWord',
        avgScore: { $avg: '$score' }, attempts: { $sum: 1 } }},
    { $match:  { avgScore: { $lt: 60 } } },
    { $sort:   { avgScore: 1 } }
  ]);
  res.json(weak);
};