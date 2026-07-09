// Backend main.js - Express server for AI Email Assistant with Gemini AI
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const geminiService = require('./ai/gemini-simple');
const { getPrompt } = require('./ai/prompts');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from frontend directory
app.use(express.static(path.join(__dirname, '../frontend')));

// Basic route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// API routes
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'AI Email Assistant API',
        version: '1.0.0',
        aiProvider: 'Gemini AI',
        aiConfigured: geminiService.isConfigured,
        timestamp: new Date().toISOString()
    });
});

// Unified Analysis Endpoint
app.post('/api/analyze', async (req, res) => {
    const { email } = req.body;
    
    if (!email) {
        return res.status(400).json({ error: 'Email is required' });
    }
    
    try {
        const prompt = getPrompt('complete', {});
        const result = await geminiService.analyzeEmail(prompt, email, 'json', 'complete');
        res.json(result);
    } catch (error) {
        console.error('Complete analysis error:', error);
        res.status(500).json({ 
            error: 'Failed to analyze email',
            details: error.message 
        });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        error: 'Something went wrong!',
        message: err.message 
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`AI Email Assistant Server running on port ${PORT}`);
    console.log(`Frontend available at: http://localhost:${PORT}`);
    console.log(`API Health check: http://localhost:${PORT}/api/health`);
    console.log(`Gemini AI configured: ${geminiService.isConfigured ? '✅ Yes' : '❌ No (using mock responses)'}`);
});