# AI Email Assistant - Production Deployment Guide

## 🚀 Quick Deployment Options

### Option 1: Local Deployment (Simple)
```bash
# Clone repository
git clone <your-repo-url>
cd email-assistant

# Start the application
./start.sh
```

### Option 2: PM2 (Production)
```bash
# Install PM2 globally
npm install -g pm2

# Start with PM2
cd backend
pm2 start main.js --name "email-assistant"

# Save PM2 configuration
pm2 save
pm2 startup

# Monitor
pm2 monit
```

### Option 3: Docker
```dockerfile
# Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY . .
RUN cd backend && npm install --production
EXPOSE 3000
CMD ["node", "backend/main.js"]
```

## 🔧 Production Configuration

### 1. Environment Variables
Create `backend/.env` with:
```env
PORT=3000
NODE_ENV=production
GEMINI_API_KEY=your_production_key_here
GEMINI_MODEL=gemini-1.5-pro

# Security
CORS_ORIGIN=https://yourapp.com
RATE_LIMIT_WINDOW=900000
RATE_LIMIT_MAX=100

# Logging
LOG_LEVEL=info
```

### 2. SSL/HTTPS (Required for production)
```bash
# Using nginx as reverse proxy
sudo apt install nginx
sudo certbot --nginx -d yourapp.com

# Nginx configuration
# /etc/nginx/sites-available/email-assistant
server {
    listen 80;
    server_name yourapp.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl;
    server_name yourapp.com;
    
    ssl_certificate /etc/letsencrypt/live/yourapp.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourapp.com/privkey.pem;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 📊 Performance Optimization

### 1. Caching
Add Redis for response caching:
```javascript
// backend/ai/gemini.js
const redis = require('redis');
const client = redis.createClient();

async function analyzeEmail(prompt, email, format, promptType) {
    const cacheKey = `analysis:${promptType}:${Buffer.from(email).toString('base64')}`;
    
    // Check cache first
    const cached = await client.get(cacheKey);
    if (cached) return JSON.parse(cached);
    
    // Call Gemini API
    const result = await geminiService.analyzeEmail(prompt, email, format, promptType);
    
    // Cache for 1 hour
    await client.setex(cacheKey, 3600, JSON.stringify(result));
    return result;
}
```

### 2. Rate Limiting
Install and configure rate limiting:
```bash
cd backend
npm install express-rate-limit
```

```javascript
// backend/main.js
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
});

app.use('/api/', limiter);
```

### 3. Compression
Enable response compression:
```bash
cd backend
npm install compression
```

```javascript
const compression = require('compression');
app.use(compression());
```

## 🔒 Security Hardening

### 1. Input Validation
```javascript
// Add to backend/main.js for each endpoint
const { body, validationResult } = require('express-validator');

app.post('/api/analyze/tone', [
    body('email').notEmpty().isLength({ max: 10000 }).escape(),
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    // ... existing code
});
```

### 2. Helmet.js
```bash
cd backend
npm install helmet
```

```javascript
const helmet = require('helmet');
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com"],
            scriptSrc: ["'self'", "https://cdn.tailwindcss.com"],
            fontSrc: ["'self'", "https://cdnjs.cloudflare.com"],
            imgSrc: ["'self'", "data:"],
        },
    },
}));
```

## 📈 Monitoring & Logging

### 1. Winston Logger
```bash
cd backend
npm install winston
```

```javascript
// backend/utils/logger.js
const winston = require('winston');

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.json(),
    transports: [
        new winston.transports.File({ filename: 'error.log', level: 'error' }),
        new winston.transports.File({ filename: 'combined.log' }),
    ],
});

if (process.env.NODE_ENV !== 'production') {
    logger.add(new winston.transports.Console({
        format: winston.format.simple(),
    }));
}

module.exports = logger;
```

### 2. Health Checks
```javascript
// Add to backend/main.js
app.get('/api/health/detailed', (req, res) => {
    const health = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        gemini: geminiService.isConfigured,
        endpoints: {
            total: 12,
            working: 12,
        }
    };
    res.json(health);
});
```

## 🚨 Error Handling

### 1. Global Error Handler
```javascript
// backend/main.js
app.use((err, req, res, next) => {
    logger.error('Unhandled error:', {
        error: err.message,
        stack: err.stack,
        url: req.url,
        method: req.method,
        ip: req.ip,
    });
    
    if (process.env.NODE_ENV === 'production') {
        res.status(500).json({
            error: 'Internal server error',
            requestId: req.id,
        });
    } else {
        res.status(500).json({
            error: err.message,
            stack: err.stack,
        });
    }
});
```

### 2. Circuit Breaker
```bash
cd backend
npm install opossum
```

```javascript
// backend/ai/gemini.js
const CircuitBreaker = require('opossum');

const breaker = new CircuitBreaker(geminiService.analyzeEmail.bind(geminiService), {
    timeout: 10000,
    errorThresholdPercentage: 50,
    resetTimeout: 30000,
});

// Use breaker.fire() instead of direct method call
```

## 🔄 CI/CD Pipeline

### GitHub Actions Example
```yaml
# .github/workflows/deploy.yml
name: Deploy AI Email Assistant

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        
    - name: Install dependencies
      run: |
        cd backend
        npm ci
        
    - name: Run tests
      run: |
        cd backend
        npm test
        
    - name: Deploy to server
      uses: appleboy/ssh-action@v0.1.5
      with:
        host: ${{ secrets.HOST }}
        username: ${{ secrets.USERNAME }}
        key: ${{ secrets.SSH_KEY }}
        script: |
          cd /var/www/email-assistant
          git pull origin main
          cd backend
          npm ci --production
          pm2 restart email-assistant
```

## 📊 Analytics (Optional)

### 1. Usage Tracking
```javascript
// backend/utils/analytics.js
class Analytics {
    constructor() {
        this.usage = {
            totalRequests: 0,
            byEndpoint: {},
            byHour: {},
        };
    }
    
    track(req) {
        this.usage.totalRequests++;
        
        const endpoint = req.path;
        this.usage.byEndpoint[endpoint] = (this.usage.byEndpoint[endpoint] || 0) + 1;
        
        const hour = new Date().getHours();
        this.usage.byHour[hour] = (this.usage.byHour[hour] || 0) + 1;
    }
    
    getReport() {
        return this.usage;
    }
}

module.exports = new Analytics();
```

### 2. Integration with Google Analytics
Add to frontend HTML:
```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

## 🎯 Production Checklist

- [ ] SSL/HTTPS configured
- [ ] Environment variables set
- [ ] Rate limiting enabled
- [ ] Error logging configured
- [ ] Monitoring set up
- [ ] Backup strategy in place
- [ ] Load testing completed
- [ ] Security audit performed
- [ ] Documentation updated
- [ ] Disaster recovery plan

## 🆘 Troubleshooting Production

### Common Issues & Solutions

1. **High CPU Usage**
   ```bash
   # Check processes
   top
   # Restart with lower priority
   nice -n 10 node main.js
   ```

2. **Memory Leaks**
   ```bash
   # Monitor memory
   pm2 monit
   # Increase memory limit
   node --max-old-space-size=4096 main.js
   ```

3. **API Rate Limits**
   ```javascript
   // Implement exponential backoff
   async function callWithRetry(fn, retries = 3) {
       for (let i = 0; i < retries; i++) {
           try {
               return await fn();
           } catch (err) {
               if (i === retries - 1) throw err;
               await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, i)));
           }
       }
   }
   ```

4. **Database Connection Issues**
   ```bash
   # Check connections
   netstat -an | grep :3000
   # Increase file descriptors
   ulimit -n 10000
   ```

## 📞 Support & Maintenance

### Regular Maintenance Tasks
- Weekly: Log rotation
- Monthly: Dependency updates
- Quarterly: Security audit
- Annually: Architecture review

### Monitoring Tools
- **Uptime**: UptimeRobot, Pingdom
- **Performance**: New Relic, Datadog
- **Errors**: Sentry, Rollbar
- **Logs**: Loggly, Papertrail

### Contact Information
- **Developer**: [Your Name/Team]
- **Support Email**: support@yourapp.com
- **Documentation**: https://docs.yourapp.com
- **Status Page**: https://status.yourapp.com

---

**Remember**: Always test in staging before deploying to production. Monitor closely after deployment and be prepared to rollback if needed.