// Gemini AI Service for Email Assistant
const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
    constructor() {
        // Get API key from environment
        const apiKey = process.env.GEMINI_API_KEY;
        const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
        
        console.log('🔧 Gemini Service Initialization:');
        console.log('   API Key present:', !!apiKey);
        console.log('   API Key format:', apiKey ? `Valid (${apiKey.substring(0, 10)}...)` : 'Not set');
        console.log('   Model:', modelName);
        
        // Accept both AIzaSy... and AQ... formats
        if (!apiKey || apiKey === 'your_actual_gemini_api_key_here') {
            console.warn('⚠️  Gemini API key not properly configured. Using mock responses.');
            console.warn('   Please get a valid API key from: https://aistudio.google.com/app/apikey');
            this.isConfigured = false;
            return;
        }
        
        try {
            this.genAI = new GoogleGenerativeAI(apiKey);
            // Use the configured model
            this.model = this.genAI.getGenerativeModel({ model: modelName });
            this.isConfigured = true;
            console.log('✅ Gemini AI service initialized successfully');
            console.log('   Model:', modelName, 'loaded');
            
            // Test the connection asynchronously
            this.testConnection().then(connected => {
                if (!connected) {
                    console.warn('⚠️  Gemini API connection test failed. Using mock responses.');
                    this.isConfigured = false;
                }
            });
            
        } catch (error) {
            console.error('❌ Failed to initialize Gemini AI:', error.message);
            console.error('   Please check your API key and internet connection');
            this.isConfigured = false;
        }
    }
        
        try {
            this.genAI = new GoogleGenerativeAI(apiKey);
            // Use the configured model
            this.model = this.genAI.getGenerativeModel({ model: modelName });
            this.isConfigured = true;
console.log('✅ Gemini AI service initialized successfully');
            console.log('   Model:', modelName, 'loaded');
            
            // Test the connection
            const connectionTest = await this.testConnection();
            if (!connectionTest) {
                console.warn('⚠️  Gemini API connection test failed. Using mock responses.');
                this.isConfigured = false;
            }
        } catch (error) {
            console.error('❌ Failed to initialize Gemini AI:', error.message);
            console.error('   Please check your API key and internet connection');
            this.isConfigured = false;
        }
    }
    
    async analyzeEmail(prompt, email, format = 'json', promptType = 'default') {
        if (!this.isConfigured) {
            console.log(`📝 Using mock response for: ${promptType}`);
            return this.getMockResponse(promptType);
        }
        
        try {
            const fullPrompt = `${prompt}\n\nEmail: "${email}"\n\nReturn the response in valid ${format} format only.`;
            
            console.log(`🔍 Calling Gemini API for: ${promptType}`);
            console.log(`   Email length: ${email.length} characters`);
            
            const result = await this.model.generateContent(fullPrompt);
            const response = await result.response;
            const text = response.text();
            
            console.log(`✅ Gemini API response received for: ${promptType}`);
            
            // Clean up the response
            let cleanedText = text.trim();
            
            // Remove markdown code blocks if present
            cleanedText = cleanedText.replace(/```json\n?|\n?```/g, '');
            cleanedText = cleanedText.replace(/```\n?/g, '');
            
            // Parse JSON if format is JSON
            if (format === 'json') {
                try {
                    const parsed = JSON.parse(cleanedText);
                    console.log(`   Parsed successfully: ${Object.keys(parsed).length} keys`);
                    return parsed;
                } catch (parseError) {
                    console.warn('Failed to parse JSON, returning text:', parseError.message);
                    console.warn('Raw response:', cleanedText.substring(0, 200) + '...');
                    return { result: cleanedText, error: 'Failed to parse JSON response' };
                }
            }
            
            return cleanedText;
            
        } catch (error) {
            console.error(`❌ Gemini API error for ${promptType}:`, error.message);
            console.error('   Error details:', error.response?.data || 'No additional details');
            
            // Check for specific error types
            if (error.message.includes('API key') || error.message.includes('authentication')) {
                console.error('   Authentication issue - please check your API key');
            } else if (error.message.includes('quota') || error.message.includes('rate limit')) {
                console.error('   Rate limit exceeded - try again later');
            } else if (error.message.includes('model')) {
                console.error('   Model not found - check GEMINI_MODEL in .env');
            }
            
            return this.getMockResponse(promptType, error);
        }
    }
    
    async testConnection() {
        if (!this.isConfigured) {
            console.log('⚠️  Gemini not configured, skipping connection test');
            return false;
        }
        
        try {
            console.log('🔧 Testing Gemini API connection...');
            // Simple test request
            const result = await this.model.generateContent('Say "Connection test successful"');
            const response = await result.response;
            const text = response.text();
            
            console.log('✅ Gemini API connection successful');
            console.log('   Test response:', text.substring(0, 50) + '...');
            return true;
        } catch (error) {
            console.error('❌ Gemini API connection failed:', error.message);
            
            // Provide helpful debugging info
            if (error.message.includes('404') || error.message.includes('not found')) {
                console.error('   Model not found. Trying alternative models...');
                console.error('   Common working models: gemini-pro, gemini-1.0-pro');
            }
            
            if (error.message.includes('API key') || error.message.includes('authentication')) {
                console.error('   Authentication issue. Please verify your API key.');
                console.error('   Get API key from: https://makersuite.google.com/app/apikey');
            }
            
            return false;
        }
    }
    
    getMockResponse(promptType, error = null) {
        console.log(`🔄 Falling back to mock data for: ${promptType}`);
        
        // Return mock responses based on prompt type
        const mockResponses = {
            'tone': {
                tone: 'Professional',
                confidence: 85,
                explanation: 'The email uses formal language with clear structure and professional tone.'
            },
            'summary': {
                summary: [
                    'Request for project proposal review',
                    'Deadline mentioned: end of week',
                    'Budget allocation discussed',
                    'Follow-up meeting suggested',
                    'Team collaboration emphasized'
                ]
            },
            'rewrite': {
                professional: 'Dear Team, Please review the attached proposal document...',
                friendly: 'Hey team, could you take a look at this proposal when you get a chance...',
                formal: 'To Whom It May Concern, We respectfully request your review...',
                polite: 'Would you be so kind as to review the attached proposal...',
                concise: 'Team: Please review proposal. Deadline: Friday.',
                persuasive: 'Reviewing this proposal will help us achieve our Q3 goals...'
            },
            'reply': {
                accept: 'Thank you for your email. I accept your proposal and look forward to collaborating...',
                decline: 'Thank you for reaching out. Unfortunately, I must decline at this time...',
                'need-info': 'Thank you for your email. Could you provide more details about...',
                'schedule-meeting': 'Thank you for your email. I\'d be happy to schedule a meeting...',
                'follow-up': 'Following up on our previous conversation regarding...',
                'custom': 'Thank you for your message. Regarding your inquiry...'
            },
            'actions': {
                actions: [
                    'Review project proposal',
                    'Provide feedback by Friday',
                    'Schedule follow-up meeting',
                    'Update budget spreadsheet'
                ]
            },
            'dates': {
                deadlines: ['Friday, March 15'],
                meetings: ['Monday, March 11 at 2 PM'],
                references: ['by end of week', 'next quarter']
            },
            'category': {
                category: 'Business',
                confidence: 92,
                subcategory: 'Project Collaboration'
            },
            'sentiment': {
                sentiment: 'Positive',
                confidence: 78,
                highlights: ['Appreciative language', 'Clear communication', 'Polite tone']
            },
            'subject': {
                subjects: [
                    'Project Proposal Review Request',
                    'Action Required: Budget Review',
                    'Meeting Follow-up and Next Steps'
                ]
            },
            'keywords': {
                keywords: ['proposal', 'deadline', 'budget', 'review', 'meeting', 'collaboration']
            },
            'complete': {
                tone: {
                    type: 'Professional',
                    reason: 'Uses formal language and clear structure.'
                },
                summary: [
                    'Request for project proposal review',
                    'Deadline: end of this week',
                    'Budget allocation of $50,000 mentioned',
                    'Team collaboration required for feedback',
                    'Follow-up meeting suggested for next Monday'
                ],
                rewrite: 'Dear Team,\n\nI hope this message finds you well. I am writing to follow up on our recent discussion regarding the Q3 project proposal that was circulated during yesterday\'s meeting.\n\nAs previously mentioned, we require a thorough review of the attached proposal document by this Friday, March 15th, end of day. The proposal outlines our strategic approach for the upcoming marketing campaign, with an allocated budget of $50,000.\n\nPlease provide your comprehensive feedback on the proposed timeline and budget allocations, along with any suggestions for improvements or areas of concern. Additionally, kindly confirm your availability for a follow-up meeting scheduled for next Monday at 2 PM.\n\nYour valuable insights are crucial for strengthening this proposal, and I look forward to incorporating your feedback into our final submission.\n\nBest regards,\nAlex Johnson\nProject Manager\nInnovate Solutions Inc.',
                reply: 'Dear Alex,\n\nThank you for your email regarding the Q3 project proposal. I have reviewed the attached document and am available to provide feedback by the Friday deadline.\n\nThe proposed budget allocation and timeline appear reasonable based on the campaign objectives outlined. I will schedule time to thoroughly examine the strategic components and prepare detailed feedback.\n\nI confirm my availability for the follow-up meeting on Monday at 2 PM. Please share the meeting details when available.\n\nI appreciate being included in this review process and look forward to collaborating with the team to strengthen the final proposal.\n\nSincerely,\n[Your Name]',
                actions: [
                    'Review project proposal document',
                    'Provide feedback on timeline and budget',
                    'Confirm availability for Monday meeting',
                    'Submit feedback by Friday EOD'
                ],
                dates: [
                    'Friday, March 15 (deadline)',
                    'Monday at 2 PM (follow-up meeting)'
                ],
                category: 'Business'
            },
            'default': {
                result: 'Mock response - Gemini API not properly configured',
                error: error ? error.message : 'API key missing or invalid',
                instructions: 'Please get a valid Gemini API key from https://makersuite.google.com/app/apikey'
            }
        };
        
        return mockResponses[promptType] || mockResponses.default;
    }
}

module.exports = new GeminiService();