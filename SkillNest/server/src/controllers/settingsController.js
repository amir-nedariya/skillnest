const Setting = require("../models/Setting");

exports.getSettings = async (req, res) => {
  let settings = await Setting.findOne();
  if (!settings) settings = await Setting.create({});
  res.json(settings);
};

exports.updateSettings = async (req, res) => {
  let settings = await Setting.findOne();
  if (!settings) settings = await Setting.create({});

  const updated = await Setting.findByIdAndUpdate(settings._id, req.body, {
    new: true,
  });

  res.json(updated);
};