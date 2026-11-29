const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { verifyToken } = require('../middleware/auth');

router.post('/', verifyToken, upload.array('files', 10), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No files were uploaded.' });
  }

  const urls = req.files.map(f => `/uploads/${f.filename}`);
  res.json({
    message: 'Files uploaded successfully.',
    urls
  });
});

module.exports = router;
