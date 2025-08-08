const express = require('express');
const axios = require('axios');
const db = require('../database');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Get URL summary using Jina AI
async function getUrlSummary(url) {
  try {
    const response = await axios.post('https://r.jina.ai/', 
      { url }, 
      { 
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 10000
      }
    );
    return response.data.data?.content || 'No summary available';
  } catch (error) {
    console.error('Summary generation error:', error.message);
    return 'Summary not available';
  }
}

// Get website title and favicon
async function getUrlMetadata(url) {
  try {
    // Ensure URL has protocol
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    
    const response = await axios.get(url, {
      timeout: 5000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    const html = response.data;
    
    // Extract title
    const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : new URL(url).hostname;
    
    // Extract favicon
    const domain = new URL(url).origin;
    const favicon = `${domain}/favicon.ico`;
    
    return { title, favicon };
  } catch (error) {
    console.error('Metadata extraction error:', error.message);
    const domain = url.includes('://') ? new URL(url).hostname : url;
    return { title: domain, favicon: '' };
  }
}

// Create new bookmark
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { url } = req.body;
    const userId = req.user.userId;
    
    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }
    
    console.log(`Creating bookmark for URL: ${url}`);
    
    // Get metadata and summary concurrently
    const [metadata, summary] = await Promise.all([
      getUrlMetadata(url),
      getUrlSummary(url)
    ]);
    
    const { title, favicon } = metadata;
    
    db.run(
      'INSERT INTO bookmarks (user_id, url, title, favicon, summary) VALUES (?, ?, ?, ?, ?)',
      [userId, url, title, favicon, summary],
      function(err) {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ error: 'Failed to save bookmark' });
        }
        
        res.status(201).json({
          id: this.lastID,
          url,
          title,
          favicon,
          summary,
          message: 'Bookmark saved successfully'
        });
      }
    );
  } catch (error) {
    console.error('Bookmark creation error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all user bookmarks
router.get('/', authenticateToken, (req, res) => {
  const userId = req.user.userId;
  
  db.all(
    'SELECT * FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC',
    [userId],
    (err, bookmarks) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to fetch bookmarks' });
      }
      res.json(bookmarks);
    }
  );
});

// Delete bookmark
router.delete('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const userId = req.user.userId;
  
  db.run(
    'DELETE FROM bookmarks WHERE id = ? AND user_id = ?',
    [id, userId],
    function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to delete bookmark' });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Bookmark not found' });
      }
      
      res.json({ message: 'Bookmark deleted successfully' });
    }
  );
});

module.exports = router;
