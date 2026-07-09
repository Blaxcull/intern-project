// AI Email Assistant - Frontend JavaScript
// Main application logic for the AI Email Assistant

class EmailAssistant {
    constructor() {
        this.features = [
            {
                id: 'tone',
                title: 'Tone Detection',
                icon: 'fas fa-comment-dots',
                description: 'Analyze the tone of the email',
                color: 'bg-blue-100 text-blue-800'
            },
            {
                id: 'summary',
                title: 'Email Summary',
                icon: 'fas fa-file-alt',
                description: 'Summarize long emails into bullet points',
                color: 'bg-green-100 text-green-800'
            },
            {
                id: 'rewrite',
                title: 'Professional Rewrite',
                icon: 'fas fa-edit',
                description: 'Rewrite email in professional style',
                color: 'bg-purple-100 text-purple-800'
            },
            {
                id: 'reply',
                title: 'Smart Reply Generator',
                icon: 'fas fa-reply',
                description: 'Generate professional reply',
                color: 'bg-indigo-100 text-indigo-800'
            },
            {
                id: 'actions',
                title: 'Action Items',
                icon: 'fas fa-tasks',
                description: 'Extract actionable tasks',
                color: 'bg-yellow-100 text-yellow-800'
            },
            {
                id: 'dates',
                title: 'Date Extraction',
                icon: 'fas fa-calendar-alt',
                description: 'Find deadlines and meeting dates',
                color: 'bg-red-100 text-red-800'
            },
            {
                id: 'category',
                title: 'Email Category',
                icon: 'fas fa-tag',
                description: 'Classify email type',
                color: 'bg-pink-100 text-pink-800'
            }
        ];
        
        this.currentEmail = '';
        this.isAnalyzing = false;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.updateCharacterCount();
        this.generateFeatureCards();
    }
    
    bindEvents() {
        // Email input events
        const emailInput = document.getElementById('email-input');
        emailInput.addEventListener('input', () => {
            this.currentEmail = emailInput.value;
            this.updateCharacterCount();
        });
        
        // Paste button
        document.getElementById('paste-btn').addEventListener('click', () => {
            this.pasteFromClipboard();
        });
        
        // Sample button
        document.getElementById('sample-btn').addEventListener('click', () => {
            this.loadSampleEmail();
        });
        
        // Analyze button
        document.getElementById('analyze-btn').addEventListener('click', () => {
            this.analyzeEmail();
        });
        
        // Clear all button
        document.getElementById('clear-all-btn').addEventListener('click', () => {
            this.clearAllResults();
        });
        
        // Export all button
        document.getElementById('export-all-btn').addEventListener('click', () => {
            this.exportAllResults();
        });
    }
    
    updateCharacterCount() {
        const charCount = this.currentEmail.length;
        const charCountElement = document.getElementById('char-count');
        charCountElement.textContent = `${charCount} characters`;
        
        // Add warning if too long
        if (charCount > 10000) {
            charCountElement.classList.add('text-red-500', 'font-bold');
        } else if (charCount > 5000) {
            charCountElement.classList.add('text-yellow-500');
        } else {
            charCountElement.classList.remove('text-red-500', 'text-yellow-500', 'font-bold');
        }
    }
    
    async pasteFromClipboard() {
        try {
            const text = await navigator.clipboard.readText();
            document.getElementById('email-input').value = text;
            this.currentEmail = text;
            this.updateCharacterCount();
            this.showToast('Email pasted from clipboard!');
        } catch (err) {
            this.showToast('Unable to paste from clipboard. Please paste manually.', 'error');
        }
    }
    
    loadSampleEmail() {
        const sampleEmail = `Dear Team,

I hope this email finds you well. I'm writing to follow up on our discussion from yesterday's meeting regarding the upcoming Q3 project proposal.

As discussed, we need to review the attached proposal document by this Friday, March 15th, EOD. The proposal outlines our strategy for the new marketing campaign with a budget allocation of $50,000.

Could you please:
1. Review the proposal thoroughly
2. Provide feedback on the timeline and budget
3. Suggest any improvements or concerns
4. Confirm your availability for a follow-up meeting next Monday at 2 PM

I'm excited about this project and believe it has great potential for our team. Your input is valuable and will help us create a stronger final proposal.

Looking forward to your thoughts and feedback.

Best regards,
Alex Johnson
Project Manager
Innovate Solutions Inc.`;
        
        document.getElementById('email-input').value = sampleEmail;
        this.currentEmail = sampleEmail;
        this.updateCharacterCount();
        this.showToast('Sample email loaded!');
    }
    
    validateEmail() {
        if (!this.currentEmail.trim()) {
            this.showToast('Please enter an email to analyze', 'error');
            return false;
        }
        
        if (this.currentEmail.length > 10000) {
            this.showToast('Email is too long (max 10,000 characters)', 'error');
            return false;
        }
        
        if (this.currentEmail.length < 10) {
            this.showToast('Email is too short for meaningful analysis', 'error');
            return false;
        }
        
        return true;
    }
    
    async analyzeEmail() {
        if (!this.validateEmail()) return;
        
        if (this.isAnalyzing) {
            this.showToast('Analysis already in progress', 'warning');
            return;
        }
        
        this.isAnalyzing = true;
        this.showLoading(true);
        this.showResultsSection();
        
        try {
            const response = await fetch(
                "http://localhost:3000/api/analyze",
                {
                    method: "POST",
                    headers:{
                        "Content-Type":"application/json"
                    },
                    body: JSON.stringify({
                        email: this.currentEmail
                    })
                }
            );

            const result = await response.json();

            this.updateCard("tone", result.tone);
            this.updateCard("summary", result.summary);
            this.updateCard("rewrite", result.rewrite);
            this.updateCard("reply", result.reply);
            this.updateCard("actions", result.actions);
            this.updateCard("dates", result.dates);
            this.updateCard("category", result.category);
            
            this.showToast('Email analysis complete!');
            document.getElementById('export-all-btn').classList.remove('hidden');
        } catch (error) {
            console.error('Analysis error:', error);
            this.showToast('Analysis failed. Please try again.', 'error');
        } finally {
            this.isAnalyzing = false;
            this.showLoading(false);
        }
    }
    
    generateFeatureCards() {
        const grid = document.getElementById('results-grid');
        grid.innerHTML = '';
        
        this.features.forEach(feature => {
            const card = this.createFeatureCard(feature);
            grid.appendChild(card);
        });
    }
    
    createFeatureCard(feature) {
        const card = document.createElement('div');
        card.className = 'feature-card bg-white rounded-xl shadow-lg p-6 animate-fade-in';
        card.dataset.featureId = feature.id;
        
        card.innerHTML = `
            <div class="flex items-center justify-between mb-4">
                <div class="flex items-center">
                    <div class="${feature.color} p-3 rounded-lg mr-3">
                        <i class="${feature.icon} text-lg"></i>
                    </div>
                    <div>
                        <h3 class="font-bold text-lg">${feature.title}</h3>
                        <p class="text-sm text-gray-500">${feature.description}</p>
                    </div>
                </div>
                <button class="copy-btn p-2 text-gray-400 hover:text-primary transition" data-feature="${feature.id}">
                    <i class="fas fa-copy"></i>
                </button>
            </div>
            
            <div class="result-content ${feature.id}-result mb-4">
                <div class="text-center text-gray-400 py-8">
                    <i class="fas fa-spinner fa-spin text-2xl mb-2"></i>
                    <p>Click "Analyze" to see results</p>
                </div>
            </div>
            
            <div class="flex justify-between items-center">
                <div class="text-xs text-gray-500">
                    <i class="fas fa-bolt mr-1"></i> AI-Powered
                </div>
            </div>
        `;
        
        // Add event listeners
        card.querySelector('.copy-btn').addEventListener('click', (e) => {
            this.copyResult(feature.id);
        });
        
        return card;
    }
    
    updateCard(featureId, data) {
        const resultElement = document.querySelector(`.${featureId}-result`);
        if (!resultElement) return;
        
        // Format data based on feature type
        let formattedContent = '';
        
        switch(featureId) {
            case 'tone':
                formattedContent = `
                    <div class="space-y-3">
                        <div class="flex justify-between items-center">
                            <span class="font-medium">Detected Tone:</span>
                            <span class="font-bold text-lg text-blue-600">${data.type}</span>
                        </div>
                        <div class="mt-3">
                            <span class="font-medium block mb-1">Explanation:</span>
                            <p class="text-sm text-gray-600 bg-gray-50 p-3 rounded">${data.reason}</p>
                        </div>
                    </div>
                `;
                break;
                
            case 'summary':
                formattedContent = `
                    <div class="space-y-2">
                        <h4 class="font-medium mb-2">Key Points:</h4>
                        <ul class="space-y-1">
                            ${data.map(point => `
                                <li class="flex items-start">
                                    <i class="fas fa-check text-success mt-1 mr-2"></i>
                                    <span>${point}</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                `;
                break;
                
            case 'rewrite':
                formattedContent = `
                    <div class="space-y-3">
                        <div class="mb-3">
                            <div class="flex justify-between items-center mb-1">
                                <span class="font-medium">Professional Rewrite:</span>
                                <button class="copy-style-btn text-xs text-primary hover:underline" data-text="${data.replace(/"/g, '&quot;')}">
                                    <i class="fas fa-copy mr-1"></i> Copy
                                </button>
                            </div>
                            <div class="text-sm bg-gray-50 p-3 rounded max-h-32 overflow-y-auto">
                                ${data}
                            </div>
                        </div>
                    </div>
                `;
                break;
                
            case 'reply':
                formattedContent = `
                    <div class="space-y-3">
                        <div class="mb-3">
                            <div class="flex justify-between items-center mb-1">
                                <span class="font-medium">Smart Reply:</span>
                                <button class="copy-style-btn text-xs text-primary hover:underline" data-text="${data.replace(/"/g, '&quot;')}">
                                    <i class="fas fa-copy mr-1"></i> Copy
                                </button>
                            </div>
                            <div class="text-sm bg-gray-50 p-3 rounded max-h-24 overflow-y-auto">
                                ${data}
                            </div>
                        </div>
                    </div>
                `;
                break;
                
            case 'actions':
                formattedContent = `
                    <div class="space-y-2">
                        <h4 class="font-medium mb-2">Action Items:</h4>
                        <ul class="space-y-2">
                            ${data.map((action, index) => `
                                <li class="flex items-start bg-yellow-50 p-3 rounded">
                                    <span class="font-medium mr-2">${index + 1}.</span>
                                    <span>${action}</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                `;
                break;
                
            case 'dates':
                formattedContent = `
                    <div class="space-y-3">
                        <div>
                            <h4 class="font-medium mb-1">Dates Found:</h4>
                            ${data.length > 0 ? `
                                <ul class="space-y-1">
                                    ${data.map(item => `<li class="flex items-center"><i class="fas fa-calendar-day text-red-500 mr-2"></i>${item}</li>`).join('')}
                                </ul>
                            ` : `<p class="text-gray-500 text-sm">None found</p>`}
                        </div>
                    </div>
                `;
                break;
                
            case 'category':
                formattedContent = `
                    <div class="space-y-2">
                        <div class="flex justify-between">
                            <span class="font-medium">Category:</span>
                            <span class="font-bold">${data}</span>
                        </div>
                    </div>
                `;
                break;
        }
        
        resultElement.innerHTML = formattedContent;
        
        // Add copy event listeners to any copy-style buttons
        resultElement.querySelectorAll('.copy-style-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const text = e.target.dataset.text || e.target.closest('.copy-style-btn').dataset.text;
                this.copyToClipboard(text);
                this.showToast('Copied to clipboard!');
            });
        });
    }
    
    async copyResult(featureId) {
        const resultElement = document.querySelector(`.${featureId}-result`);
        if (!resultElement) return;
        
        const text = resultElement.innerText;
        await this.copyToClipboard(text);
        
        // Visual feedback
        const copyBtn = document.querySelector(`[data-feature="${featureId}"]`);
        const icon = copyBtn.querySelector('i');
        
        copyBtn.classList.add('copy-success');
        icon.className = 'fas fa-check';
        
        setTimeout(() => {
            copyBtn.classList.remove('copy-success');
            icon.className = 'fas fa-copy';
        }, 2000);
        
        this.showToast('Result copied to clipboard!');
    }
    
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            return true;
        }
    }
    
    exportAllResults() {
        let allContent = `AI Email Assistant - Complete Analysis\n`;
        allContent += `=======================================\n\n`;
        allContent += `Email Analyzed:\n${'-'.repeat(40)}\n${this.currentEmail}\n\n`;
        allContent += `Analysis Results:\n${'='.repeat(40)}\n\n`;
        
        this.features.forEach(feature => {
            const resultElement = document.querySelector(`.${feature.id}-result`);
            if (resultElement) {
                allContent += `${feature.title}\n${'-'.repeat(30)}\n`;
                allContent += `${resultElement.innerText}\n\n`;
            }
        });
        
        allContent += `\nGenerated: ${new Date().toLocaleString()}`;
        
        this.downloadText('email-analysis-complete.txt', allContent);
        this.showToast('All results exported!');
    }
    
    downloadText(filename, text) {
        const element = document.createElement('a');
        element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
        element.setAttribute('download', filename);
        element.style.display = 'none';
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    }
    
    clearAllResults() {
        if (!confirm('Clear all analysis results?')) return;
        
        this.features.forEach(feature => {
            const resultElement = document.querySelector(`.${feature.id}-result`);
            if (resultElement) {
                resultElement.innerHTML = `
                    <div class="text-center text-gray-400 py-8">
                        <i class="fas fa-spinner fa-spin text-2xl mb-2"></i>
                        <p>Click "Analyze" to see results</p>
                    </div>
                `;
            }
        });
        
        document.getElementById('export-all-btn').classList.add('hidden');
        this.showToast('All results cleared');
    }
    
    showLoading(show) {
        const spinner = document.getElementById('loading-spinner');
        const analyzeBtn = document.getElementById('analyze-btn');
        
        if (show) {
            spinner.classList.remove('hidden');
            analyzeBtn.disabled = true;
            analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-3"></i>Analyzing...';
        } else {
            spinner.classList.add('hidden');
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = '<i class="fas fa-robot mr-3"></i>Analyze Email with AI';
        }
    }
    
    showResultsSection() {
        document.getElementById('results-section').classList.remove('hidden');
    }
    
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toast-message');
        const icon = toast.querySelector('i');
        
        // Set message and icon
        toastMessage.textContent = message;
        
        // Set color based on type
        toast.classList.remove('bg-gray-800', 'bg-green-800', 'bg-red-800', 'bg-yellow-800');
        icon.classList.remove('text-success', 'text-danger', 'text-warning');
        
        switch(type) {
            case 'success':
                toast.classList.add('bg-gray-800');
                icon.className = 'fas fa-check-circle mr-3 text-success';
                break;
            case 'error':
                toast.classList.add('bg-red-800');
                icon.className = 'fas fa-exclamation-circle mr-3 text-white';
                break;
            case 'warning':
                toast.classList.add('bg-yellow-800');
                icon.className = 'fas fa-exclamation-triangle mr-3 text-white';
                break;
        }
        
        // Show toast
        toast.classList.remove('hidden', 'translate-y-4');
        toast.classList.add('toast-show');
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            toast.classList.add('translate-y-4');
            setTimeout(() => {
                toast.classList.add('hidden');
                toast.classList.remove('toast-show');
            }, 300);
        }, 3000);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.emailAssistant = new EmailAssistant();
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + Enter to analyze
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            window.emailAssistant.analyzeEmail();
        }
        
        // Escape to clear
        if (e.key === 'Escape') {
            document.getElementById('email-input').blur();
        }
    });
    
    // Add paste event to textarea
    document.getElementById('email-input').addEventListener('paste', (e) => {
        setTimeout(() => {
            window.emailAssistant.currentEmail = e.target.value;
            window.emailAssistant.updateCharacterCount();
        }, 0);
    });
    
    console.log('AI Email Assistant initialized!');
    console.log('Features available:', window.emailAssistant.features.map(f => f.title));
});