# AI Email Assistant

A modern web application that uses AI to analyze, rewrite, and enhance emails. Built with Node.js, Express.js, Tailwind CSS, and vanilla JavaScript.

## Features

### Core Analysis
- **Tone Detection**: Identifies email tone (Professional, Friendly, Formal, etc.)
- **Sentiment Analysis**: Detects positive/neutral/negative sentiment
- **Email Summary**: Summarizes long emails into 5 bullet points
- **Category Classification**: Classifies emails into business categories

### Enhancement Tools
- **Professional Rewrite**: Rewrites emails in 6 different styles
- **Smart Reply Generator**: Generates replies for common scenarios
- **Subject Generator**: Creates appropriate subject lines
- **Translation**: Translates emails to multiple languages

### Extraction Tools
- **Action Items**: Extracts actionable tasks from emails
- **Date Extraction**: Finds deadlines and meeting dates
- **Key Phrases**: Extracts important keywords
- **Length Analysis**: Analyzes readability and reading time

### Export Features
- Copy results to clipboard
- Export individual results as TXT files
- Export complete analysis as single TXT file
- PDF export capability

## Tech Stack

### Frontend
- HTML5
- Tailwind CSS (via CDN)
- Vanilla JavaScript (ES6+)
- Font Awesome icons
- html2pdf.js for PDF generation

### Backend
- Node.js with Express.js
- RESTful API design
- CORS enabled
- JSON responses

### Development
- Git for version control
- npm for package management
- Modular architecture
- Comprehensive error handling

## Project Structure

```
email-assistant/
├── frontend/
│   ├── index.html          # Main application
│   ├── style.css           # Custom CSS
│   └── script.js           # Frontend logic
├── backend/
│   ├── main.js             # Express server
│   ├── package.json        # Dependencies
│   ├── .env.example        # Environment template
│   └── public/             # Static files
├── README.md               # This file
└── .gitignore              # Git ignore rules
```

## Installation & Setup

### Prerequisites
- Node.js (v14+)
- npm or yarn
- Modern web browser

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd email-assistant
```

### Step 2: Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
```

### Step 3: Start the Server
```bash
# From backend directory
node main.js
# Or with nodemon for development
npm install -g nodemon
nodemon main.js
```

### Step 4: Access the Application
Open your browser and navigate to:
```
http://localhost:3000
```

## API Endpoints

All endpoints accept POST requests with JSON body containing `{ "email": "email text here" }`

### Analysis Endpoints
- `POST /api/analyze/tone` - Detect email tone
- `POST /api/analyze/summary` - Generate email summary
- `POST /api/analyze/rewrite` - Rewrite email in different styles
- `POST /api/generate/reply` - Generate smart replies
- `POST /api/extract/actions` - Extract action items
- `POST /api/extract/dates` - Extract dates and deadlines
- `POST /api/analyze/category` - Classify email category
- `POST /api/analyze/sentiment` - Analyze sentiment
- `POST /api/generate/subject` - Generate subject lines
- `POST /api/translate` - Translate email
- `POST /api/extract/keywords` - Extract keywords
- `POST /api/analyze/length` - Analyze length and readability

### Utility Endpoints
- `GET /api/health` - Health check endpoint
- `GET /` - Serve frontend application

## Usage Guide

### 1. Input Email
- Paste email into the textarea
- Use "Paste" button to paste from clipboard
- Use "Load Sample" for a demo email
- Character counter shows length (max 10,000 chars)

### 2. Analyze Email
- Click "Analyze Email with AI" button
- Or use Ctrl/Cmd + Enter shortcut
- Loading spinner shows during analysis
- Toast notifications confirm actions

### 3. View Results
- 12 feature cards display analysis results
- Each card shows AI-powered insights
- Results are formatted for easy reading
- Hover effects enhance usability

### 4. Use Results
- Click copy button on any card to copy results
- Use export button to download individual results
- Use "Export All" to download complete analysis
- Use "Clear All" to reset all results

### 5. Keyboard Shortcuts
- `Ctrl/Cmd + Enter`: Analyze email
- `Escape`: Clear focus from input
- Click buttons with mouse or use Tab navigation

## Development

### Adding New Features
1. Add feature definition in `frontend/script.js` (features array)
2. Create API endpoint in `backend/main.js`
3. Update card generation logic in JavaScript
4. Test with sample data first

### Modifying Styles
1. Use Tailwind CSS classes in HTML
2. Add custom styles in `frontend/style.css`
3. Update color themes in Tailwind config (in HTML)

## Gemini AI Setup

### Getting a Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API key"
4. Copy your API key

### Configuration
1. Copy `.env.example` to `.env`:
   ```bash
   cp backend/.env.example backend/.env
   ```

2. Edit `backend/.env` and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   ```

3. Restart the server:
   ```bash
   cd backend
   node main.js
   ```

### Testing Gemini Integration
After adding your API key, the server will show:
```
Gemini AI configured: ✅ Yes
```

The application will now use real Gemini AI responses instead of mock data.

## Configuration

### Environment Variables (`.env`)
```env
PORT=3000
NODE_ENV=development

# Google Gemini API (Required for real AI)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-pro
```

## Deployment

### Option 1: Local Deployment
```bash
# Run server in background
nohup node main.js > server.log 2>&1 &
```

### Option 2: PM2 (Production)
```bash
npm install -g pm2
pm2 start main.js --name "email-assistant"
pm2 save
pm2 startup
```

### Option 3: Docker (Coming Soon)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY . .
RUN npm install --production
EXPOSE 3000
CMD ["node", "main.js"]
```

## Performance Optimization

### Frontend
- Lazy loading for results
- Debounced API calls
- Cached responses
- Optimized images/icons

### Backend
- Response compression
- Request rate limiting
- Database connection pooling
- API response caching

## Security Considerations

### Implemented
- Input validation
- CORS configuration
- Error handling
- No sensitive data in logs

### Recommended Additions
- Rate limiting
- API authentication
- HTTPS enforcement
- Input sanitization

## Testing

### Manual Testing
1. Test all feature cards with sample email
2. Test copy functionality
3. Test export functionality
4. Test error handling
5. Test responsive design

### Automated Testing (Future)
```bash
# Add test framework
npm install --save-dev jest supertest
# Create test files
touch backend/__tests__/api.test.js
```

## Troubleshooting

### Common Issues

1. **Server won't start**
   - Check if port 3000 is available
   - Verify Node.js installation
   - Check `backend/package.json` dependencies

2. **API calls failing**
   - Check server is running
   - Verify CORS configuration
   - Check browser console for errors

3. **Frontend not loading**
   - Clear browser cache
   - Check console for JavaScript errors
   - Verify file paths are correct

4. **Copy/Export not working**
   - Check browser permissions
   - Verify JavaScript is enabled
   - Check console for errors

### Debugging
```bash
# Check server logs
tail -f backend/server.log

# Check Node.js version
node --version

# Check npm version
npm --version
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with clear commits
4. Test thoroughly
5. Submit pull request

## License

MIT License - See LICENSE file for details

## Support

For issues, questions, or feature requests:
1. Check the troubleshooting guide
2. Review the documentation
3. Create a GitHub issue

## Acknowledgments

- Built with ❤️ for email productivity
- Powered by modern web technologies
- Inspired by AI-powered productivity tools

## Future Enhancements

### Planned Features
- [ ] Real AI integration (OpenAI/Gemini)
- [ ] User authentication
- [ ] Email history/saved analyses
- [ ] Team collaboration features
- [ ] Browser extension
- [ ] Mobile app

### Technical Improvements
- [ ] Database integration (SQLite/PostgreSQL)
- [ ] Real-time WebSocket updates
- [ ] Advanced analytics dashboard
- [ ] API documentation (Swagger/OpenAPI)
- [ ] Unit and integration tests
- [ ] CI/CD pipeline

---

**Note**: This is version 1.0 with mock API responses. Real AI integration requires adding OpenAI/Gemini API calls to the backend.