# Gemini AI Integration Guide

## 🚀 Quick Start with Gemini

### 1. Get Your Gemini API Key
```bash
# Visit: https://makersuite.google.com/app/apikey
# Click "Create API key"
# Copy your API key
```

### 2. Configure the Application
```bash
# Navigate to backend directory
cd backend

# Copy environment template
cp .env.example .env

# Edit .env file and add your API key
# Replace: GEMINI_API_KEY=your_gemini_api_key_here
# With:    GEMINI_API_KEY=your_actual_api_key_here
```

### 3. Start the Server
```bash
# Install dependencies (if not already done)
npm install

# Start the server
node main.js

# Expected output:
# ✅ Gemini AI service initialized
# Gemini AI configured: ✅ Yes
```

### 4. Test the Integration
```bash
# Test health endpoint
curl http://localhost:3000/api/health

# Test tone analysis
curl -X POST http://localhost:3000/api/analyze/tone \
  -H "Content-Type: application/json" \
  -d '{"email":"Hello team, please review the proposal."}'
```

## 🔧 Gemini Configuration Options

### Available Models
- `gemini-1.5-pro` (Recommended - most capable)
- `gemini-1.5-flash` (Faster, cheaper)
- `gemini-pro` (Legacy)

### Model Configuration
Edit `backend/ai/gemini.js` line 15:
```javascript
// Change model as needed
this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
```

## 📊 API Usage & Limits

### Gemini API Limits
- Free tier: 60 requests per minute
- Pay-as-you-go: $0.000125 per 1K characters input
- See: https://ai.google.dev/pricing

### Optimizing Usage
1. **Shorter emails** process faster and cost less
2. **Batch processing** for multiple emails
3. **Cache results** to avoid duplicate API calls

## 🐛 Troubleshooting

### Common Issues

#### 1. "Gemini API key not configured"
```bash
# Solution: Check .env file
cat backend/.env | grep GEMINI_API_KEY
# Should show your actual API key, not "your_gemini_api_key_here"
```

#### 2. "API key invalid"
```bash
# Solution: Generate new API key
# 1. Go to https://makersuite.google.com/app/apikey
# 2. Create new API key
# 3. Update .env file
```

#### 3. "Rate limit exceeded"
```bash
# Solution: Wait 1 minute or upgrade plan
# Free tier: 60 requests per minute
```

#### 4. "Model not found"
```bash
# Solution: Check model name
# Available models: gemini-1.5-pro, gemini-1.5-flash, gemini-pro
```

### Debug Mode
Enable debug logging in `backend/ai/gemini.js`:
```javascript
// Add to constructor
console.log('Gemini API Key:', apiKey ? 'Set' : 'Not set');
console.log('Model:', this.model ? 'Loaded' : 'Failed');
```

## 🔄 Switching Between Mock and Real AI

### Using Mock Data (Development)
```env
# In .env file
GEMINI_API_KEY=your_gemini_api_key_here
# Server will use mock responses
```

### Using Real Gemini AI (Production)
```env
# In .env file
GEMINI_API_KEY=your_actual_api_key_here
# Server will use real Gemini AI
```

### Fallback Behavior
- If API key is missing or invalid → Uses mock data
- If Gemini API fails → Falls back to mock data
- Frontend shows toast notifications for errors

## 📈 Performance Tips

### 1. Response Caching
```javascript
// Add caching in backend/ai/gemini.js
const cache = new Map();
const cacheKey = `${promptType}:${email.substring(0, 100)}`;
if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
}
```

### 2. Parallel Processing
The frontend makes parallel API calls for all 12 features. Consider:
- Adding delay between requests
- Implementing request queue
- Using batch API if available

### 3. Error Handling
- Network timeouts: 30 seconds
- Retry logic: 3 attempts
- Graceful degradation to mock data

## 🔍 Monitoring & Logs

### Server Logs
```bash
# View server logs
cd backend
tail -f server.log

# Check Gemini API calls
grep "Gemini" server.log
```

### API Response Times
Monitor in `backend/main.js`:
```javascript
console.time(`Gemini ${promptType}`);
const result = await analyzeWithGemini(promptType, email, params);
console.timeEnd(`Gemini ${promptType}`);
```

## 🎯 Advanced Configuration

### Custom Prompts
Edit `backend/ai/prompts.js` to modify:
- Response formats
- Analysis depth
- Language preferences

### Model Parameters
In `backend/ai/gemini.js`:
```javascript
this.model = this.genAI.getGenerativeModel({
    model: 'gemini-1.5-pro',
    generationConfig: {
        temperature: 0.7,
        topP: 0.8,
        topK: 40,
        maxOutputTokens: 2048,
    },
});
```

## 📚 Additional Resources

- [Gemini API Documentation](https://ai.google.dev/docs)
- [Gemini Models Overview](https://ai.google.dev/gemini-api/docs/models)
- [Pricing Calculator](https://cloud.google.com/vertex-ai/pricing)
- [API Status Dashboard](https://status.cloud.google.com/)

## ✅ Verification Checklist

- [ ] Gemini API key obtained
- [ ] `.env` file configured
- [ ] Server starts without errors
- [ ] Health endpoint shows "aiConfigured: true"
- [ ] Tone analysis returns real AI response
- [ ] All 12 features work correctly
- [ ] Error handling works (try invalid API key)
- [ ] Frontend displays AI results properly

## 🆘 Getting Help

### Common Questions
1. **Where do I get an API key?**
   - https://makersuite.google.com/app/apikey

2. **Is there a free tier?**
   - Yes, 60 requests per minute free

3. **Which model should I use?**
   - `gemini-1.5-pro` for best quality
   - `gemini-1.5-flash` for speed

4. **How much does it cost?**
   - $0.000125 per 1K characters input
   - First 60 requests/minute free

### Support
- GitHub Issues: Report bugs
- Google AI Support: API issues
- Community Forums: Development help

---

**Next Steps**: After configuring Gemini, test all 12 features with real emails to ensure everything works correctly.