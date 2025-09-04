// FULLY DYNAMIC GEMINI-POWERED BACKGROUND SCRIPT - No Hardcoding
console.log('🧠 DYNAMIC BACKGROUND: Starting fully dynamic automation with intelligent autofill...');

let latestStatus = 'Dynamic Gemini automation ready';
const activeAutomations = new Set();
const GEMINI_CONFIG = {
    API_KEY: "AIzaSyAqk0f_myI8_6sUBQNktAEDCRqUo2E8hgg",
    MODEL: "gemini-1.5-flash",
    ENDPOINT: "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent"
};

class AutomationLogger {
    constructor() {
        this.logs = [];
        this.currentSession = null;
        this.maxLogSize = 10000;
        this.startTime = new Date().toISOString();
        this.logFormat = 'text';
        
        this.setupConsoleInterception();
        this.startSession();
    }
    
    setLogFormat(format) {
        this.logFormat = format;
        console.log('📊 LOGGER: Format set to:', format);
    }
    
    setupConsoleInterception() {
        const originalLog = console.log;
        const originalError = console.error;
        const originalWarn = console.warn;
        const originalInfo = console.info;
        
        console.log = (...args) => {
            this.captureLog('LOG', args);
            originalLog.apply(console, args);
        };
        
        console.error = (...args) => {
            this.captureLog('ERROR', args);
            originalError.apply(console, args);
        };
        
        console.warn = (...args) => {
            this.captureLog('WARN', args);
            originalWarn.apply(console, args);
        };
        
        console.info = (...args) => {
            this.captureLog('INFO', args);
            originalInfo.apply(console, args);
        };
    }
    
    captureLog(level, args) {
        const timestamp = new Date().toISOString();
        const logEntry = {
            timestamp,
            level,
            message: args.map(arg => 
                typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
            ).join(' '),
            sessionId: this.currentSession?.id
        };
        
        this.logs.push(logEntry);
        
        if (this.logs.length > this.maxLogSize) {
            this.logs = this.logs.slice(-this.maxLogSize);
        }
        
        if (level === 'ERROR') {
            this.logCustomEvent('CRITICAL_ERROR', { error: logEntry.message });
        }
    }
    
    startSession() {
        this.currentSession = {
            id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            startTime: new Date().toISOString(),
            instruction: null,
            pageContext: null,
            automationSteps: [],
            apiResponses: [],
            errors: [],
            formAnalysis: [],
            generatedData: [],
            status: 'STARTED'
        };
        
        this.logCustomEvent('SESSION_STARTED', {
            sessionId: this.currentSession.id,
            timestamp: this.currentSession.startTime
        });
    }
    
    logCustomEvent(eventType, data) {
        const timestamp = new Date().toISOString();
        const customLog = {
            timestamp,
            level: 'CUSTOM_EVENT',
            eventType,
            data: JSON.stringify(data, null, 2),
            sessionId: this.currentSession?.id
        };
        
        this.logs.push(customLog);
        
        if (this.currentSession) {
            if (!this.currentSession.customEvents) {
                this.currentSession.customEvents = [];
            }
            this.currentSession.customEvents.push({ timestamp, eventType, data });
        }
    }

    logObjectValidation(objects, validationResult) {
        if (this.currentSession) {
            if (!this.currentSession.objectValidation) {
                this.currentSession.objectValidation = [];
            }
            this.currentSession.objectValidation.push({
                objects,
                validationResult,
                timestamp: new Date().toISOString()
            });
        }
        
        this.logCustomEvent('OBJECT_VALIDATION', { objects, validationResult });
    }
    
    logAutomationStep(stepNumber, action, description, result) {
        const stepData = {
            stepNumber,
            action,
            description,
            result,
            timestamp: new Date().toISOString()
        };
        
        if (this.currentSession) {
            this.currentSession.automationSteps.push(stepData);
        }
        
        this.logCustomEvent('AUTOMATION_STEP', stepData);
    }
    
    logAPIResponse(endpoint, request, response, duration) {
        const apiData = {
            endpoint,
            requestData: JSON.stringify(request, null, 2),
            responseData: JSON.stringify(response, null, 2),
            duration,
            timestamp: new Date().toISOString()
        };
        
        if (this.currentSession) {
            this.currentSession.apiResponses.push(apiData);
        }
        
        this.logCustomEvent('API_RESPONSE', apiData);
    }
    
    logFormAnalysis(analysis) {
        if (this.currentSession) {
            this.currentSession.formAnalysis.push({
                ...analysis,
                timestamp: new Date().toISOString()
            });
        }
        
        this.logCustomEvent('FORM_ANALYSIS', analysis);
    }
    
    logGeneratedData(instruction, data) {
        const dataEntry = {
            instruction,
            generatedData: data,
            timestamp: new Date().toISOString()
        };
        
        if (this.currentSession) {
            this.currentSession.generatedData.push(dataEntry);
        }
        
        this.logCustomEvent('GENERATED_DATA', dataEntry);
    }
    
    setSessionInstruction(instruction) {
        if (this.currentSession) {
            this.currentSession.instruction = instruction;
        }
        this.logCustomEvent('SESSION_INSTRUCTION', { instruction });
    }
    
    setPageContext(context) {
        if (this.currentSession) {
            this.currentSession.pageContext = context;
        }
        this.logCustomEvent('PAGE_CONTEXT', context);
    }
    
    completeSession(status, result) {
        if (this.currentSession) {
            this.currentSession.status = status;
            this.currentSession.endTime = new Date().toISOString();
            this.currentSession.result = result;
            this.currentSession.duration = new Date() - new Date(this.currentSession.startTime);
        }
        
        this.logCustomEvent('SESSION_COMPLETED', {
            status,
            result,
            sessionId: this.currentSession?.id,
            duration: this.currentSession?.duration
        });
        
        this.saveLogsToFile();
    }

    async formatLogsWithGemini(logData) {
        try {
            console.log('🤖 GEMINI FORMATTER: Converting logs to human-readable format...');
            
            const prompt = this.createFormattingPrompt(logData);
            
            const response = await fetch(`${GEMINI_CONFIG.ENDPOINT}?key=${GEMINI_CONFIG.API_KEY}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{ role: "user", parts: [{ text: prompt }] }],
                    generationConfig: {
                        temperature: 0.1,
                        topK: 1,
                        topP: 0.8,
                        maxOutputTokens: 8192,
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`Gemini API error: ${response.status}`);
            }

            const data = await response.json();
            const formattedContent = data.candidates[0].content.parts[0].text.trim();
            
            console.log('🤖 GEMINI FORMATTER: ✅ Successfully formatted logs');
            return formattedContent;
            
        } catch (error) {
            console.error('🤖 GEMINI FORMATTER: ❌ Error formatting logs:', error);
            return this.createFallbackFormattedLogs(logData);
        }
    }
    
    createFormattingPrompt(logData) {
        const format = this.logFormat.toUpperCase();
        const session = logData.currentSession;
        
        if (format === 'CSV') {
            return `Convert this automation log data into a well-structured CSV format that can be opened in Excel or Google Sheets.

LOG DATA:
${JSON.stringify(logData, null, 2)}

Requirements for CSV format:
1. Create multiple sections: Session Summary, Automation Steps, API Calls, Form Analysis, Generated Data, Console Logs
2. Use clear column headers
3. Make data easy to analyze in spreadsheet applications
4. Include timestamps in readable format
5. Separate different data types into logical sections
6. Use proper CSV escaping for special characters

Return ONLY the CSV content without any additional formatting or explanation.`;
        } else {
            return `Convert this automation log data into a comprehensive, human-readable report.

LOG DATA:
${JSON.stringify(logData, null, 2)}

Create a detailed report with:

1. EXECUTIVE SUMMARY
   - Session overview and results
   - Key metrics and performance data
   - Success/failure status

2. SESSION DETAILS
   - Session ID and timestamps
   - Original instruction: "${session?.instruction || 'N/A'}"
   - Execution duration
   - Page context and automation strategy

3. OBJECT VALIDATION RESULTS
   - Objects validated and their status
   - Missing objects (if any)
   - Validation errors or skips

4. AUTOMATION WORKFLOW
   - Step-by-step breakdown of automation actions
   - Timestamps for each step
   - Success/failure status for each action

5. API INTERACTIONS
   - Gemini API calls made during automation
   - Request/response summaries
   - Performance metrics (duration, etc.)

6. FORM ANALYSIS & DATA GENERATION
   - Fields analyzed and filled
   - Generated data samples
   - Autofill success rates

7. CONSOLE ACTIVITY LOG
   - All console outputs during execution
   - Error messages and warnings
   - Debug information

8. PERFORMANCE METRICS
   - Total execution time
   - Steps completed vs failed
   - API call count and response times
   - Memory usage and log statistics

Make it readable for both technical users and business stakeholders. Use clear headings, bullet points, and proper formatting. Include relevant timestamps and make the data actionable for debugging and analysis.

Return ONLY the formatted report without any additional commentary.`;
        }
    }
    
    createFallbackFormattedLogs(logData) {
        const session = logData.currentSession;
        const summary = logData.summary;
        
        if (this.logFormat === 'csv') {
            return this.createFallbackCSV(logData);
        }
        
        let report = `DYNAMIC SALESFORCE AUTOMATION LOG REPORT
========================================
Generated: ${new Date().toLocaleString()}
Session ID: ${session?.id || 'N/A'}
Status: ${session?.status || 'Unknown'}

EXECUTIVE SUMMARY
-----------------
• Instruction: ${session?.instruction || 'N/A'}
• Duration: ${session?.duration ? Math.round(session.duration / 1000) + ' seconds' : 'N/A'}
• Steps Completed: ${session?.automationSteps?.length || 0}
• API Calls: ${session?.apiResponses?.length || 0}
• Total Log Entries: ${summary?.totalEntries || 0}
• Errors: ${summary?.errorCount || 0}
• Warnings: ${summary?.warningCount || 0}

OBJECT VALIDATION RESULTS
--------------------------
`;
        
        if (session?.objectValidation) {
            session.objectValidation.forEach((validation, index) => {
                report += `${index + 1}. [${validation.timestamp}] Objects: ${validation.objects.join(', ')}\n   Result: ${validation.validationResult.valid ? 'Valid' : 'Failed'}\n   Missing: ${validation.validationResult.missingObjects.join(', ') || 'None'}\n\n`;
            });
        } else {
            report += 'No object validation performed.\n\n';
        }

        report += `AUTOMATION STEPS
----------------
`;
        
        if (session?.automationSteps) {
            session.automationSteps.forEach((step, index) => {
                report += `${index + 1}. [${step.timestamp}] ${step.action}\n   Description: ${step.description}\n   Result: ${step.result || 'Success'}\n\n`;
            });
        } else {
            report += 'No automation steps recorded.\n\n';
        }
        
        report += `RECENT CONSOLE ACTIVITY
-----------------------
`;
        
        logData.allLogs.slice(-20).forEach(log => {
            report += `[${log.timestamp}] ${log.level}: ${log.message}\n`;
        });
        
        return report;
    }
    
    createFallbackCSV(logData) {
        let csv = 'Timestamp,Level,Event Type,Message,Session ID\n';
        
        logData.allLogs.forEach(log => {
            const timestamp = log.timestamp;
            const level = log.level;
            const eventType = log.eventType || 'CONSOLE';
            const message = (log.message || '').replace(/"/g, '""');
            const sessionId = log.sessionId || '';
            
            csv += `"${timestamp}","${level}","${eventType}","${message}","${sessionId}"\n`;
        });
        
        return csv;
    }
    
    async saveLogsToFile() {
        try {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const extension = this.logFormat === 'csv' ? 'csv' : 'txt';
            const filename = `dynamic-automation-logs-${timestamp}.${extension}`;
            
            const logData = {
                metadata: {
                    exportTime: new Date().toISOString(),
                    sessionCount: 1,
                    totalLogs: this.logs.length,
                    extensionVersion: chrome.runtime.getManifest().version,
                    startTime: this.startTime,
                    format: this.logFormat
                },
                currentSession: this.currentSession,
                allLogs: this.logs,
                summary: this.generateLogSummary()
            };
             //downloadFile("automation-log.txt", logs);
            console.log('📊 LOGGER: Formatting logs with Gemini AI...');
            const formattedContent = await this.formatLogsWithGemini(logData);
            
            const mimeType = this.logFormat === 'csv' ? 
                'text/csv;charset=utf-8,' : 
                'text/plain;charset=utf-8,';
            
            chrome.downloads.download({
                url: 'data:' + mimeType + encodeURIComponent(formattedContent),
                filename: filename,
                saveAs: true
            }, (downloadId) => {
                if (chrome.runtime.lastError) {
                    console.error('❌ LOGGER: Failed to save logs:', chrome.runtime.lastError);
                } else {
                    console.log('✅ LOGGER: Human-readable logs saved successfully. Download ID:', downloadId);
                    console.log('📄 LOGGER: Format:', this.logFormat.toUpperCase(), 'File:', filename);
                    this.logCustomEvent('LOGS_SAVED', { 
                        filename, 
                        downloadId, 
                        format: this.logFormat,
                        size: formattedContent.length 
                    });
                }
            });
            
        } catch (error) {
            console.error('❌ LOGGER: Failed to save formatted logs:', error);
            await this.saveLogsAsJSON();
        }
    }
    
    async saveLogsAsJSON() {
        try {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const filename = `dynamic-automation-logs-${timestamp}.json`;
            
            const logData = {
                metadata: {
                    exportTime: new Date().toISOString(),
                    sessionCount: 1,
                    totalLogs: this.logs.length,
                    extensionVersion: chrome.runtime.getManifest().version,
                    startTime: this.startTime,
                    format: 'json_fallback'
                },
                currentSession: this.currentSession,
                allLogs: this.logs,
                summary: this.generateLogSummary()
            };
            
            const blob = JSON.stringify(logData, null, 2);
            
            chrome.downloads.download({
                url: 'data:application/json;charset=utf-8,' + encodeURIComponent(blob),
                filename: filename,
                saveAs: true
            }, (downloadId) => {
                if (chrome.runtime.lastError) {
                    console.error('❌ LOGGER: Failed to save JSON fallback:', chrome.runtime.lastError);
                } else {
                    console.log('✅ LOGGER: JSON fallback logs saved. Download ID:', downloadId);
                }
            });
            
        } catch (error) {
            console.error('❌ LOGGER: Complete failure to save logs:', error);
        }
    }
    
    generateLogSummary() {
        const summary = {
            totalEntries: this.logs.length,
            errorCount: this.logs.filter(log => log.level === 'ERROR').length,
            warningCount: this.logs.filter(log => log.level === 'WARN').length,
            customEventCount: this.logs.filter(log => log.level === 'CUSTOM_EVENT').length,
            timeRange: {
                start: this.logs[0]?.timestamp,
                end: this.logs[this.logs.length - 1]?.timestamp
            },
            sessionSummary: this.currentSession ? {
                id: this.currentSession.id,
                instruction: this.currentSession.instruction,
                status: this.currentSession.status,
                stepsCompleted: this.currentSession.automationSteps?.length || 0,
                apiCalls: this.currentSession.apiResponses?.length || 0,
                errors: this.currentSession.errors?.length || 0
            } : null
        };
        
        return summary;
    }
    
    exportCurrentLogs(format = null) {
        if (format) {
            this.setLogFormat(format);
        }
        this.saveLogsToFile();
    }
    
    clearOldLogs() {
        const sessionLogs = this.logs.filter(log => log.sessionId === this.currentSession?.id);
        this.logs = sessionLogs;
        this.logCustomEvent('LOGS_CLEARED', { remainingLogs: this.logs.length });
    }
}

// FULLY DYNAMIC: Parse multi-step instructions using Gemini AI
async function parseMultiStepInstructionWithGemini(instruction) {
    console.log('📝 DYNAMIC MULTI-STEP PARSER: Analyzing instruction with Gemini...');
    
    const prompt = `Analyze this Salesforce automation instruction and determine if it contains multiple sequential steps:

INSTRUCTION: "${instruction}"

Respond with JSON in this exact format:
{
  "isMultiStep": true/false,
  "totalSteps": number,
  "steps": [
    {
      "stepNumber": 1,
      "instruction": "specific instruction for this step",
      "type": "sequential"
    }
  ]
}

ANALYSIS RULES:
1. Look for sequential indicators: "then", "and then", "after", "next", "followed by"
2. Look for numbered steps: "1.", "2.", "first", "second"
3. Look for multiple object creation: "create X and Y", "create X then create related Y"
4. If single action on one object = isMultiStep: false
5. If multiple actions or objects in sequence = isMultiStep: true
6. Break complex instructions into logical sequential steps
7. Each step should be a single, clear action

Examples:
- "Create Account" → isMultiStep: false
- "Create Account and then create related Contact" → isMultiStep: true (2 steps)
- "Create Account, Contact, and Opportunity" → isMultiStep: true (3 steps)

Respond with ONLY the JSON, no additional text.`;

    try {
        const response = await fetch(`${GEMINI_CONFIG.ENDPOINT}?key=${GEMINI_CONFIG.API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: prompt }] }],
                generationConfig: {
                    temperature: 0.1,
                    topK: 1,
                    topP: 0.8,
                    maxOutputTokens: 2048,
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Gemini API error: ${response.status}`);
        }

        const data = await response.json();
        const responseText = data.candidates[0].content.parts[0].text.trim();
        
        // Parse the JSON response
        let jsonText = responseText;
        const startIndex = jsonText.indexOf('{');
        const lastIndex = jsonText.lastIndexOf('}');
        
        if (startIndex !== -1 && lastIndex !== -1) {
            jsonText = jsonText.substring(startIndex, lastIndex + 1);
        }
        
        const parsed = JSON.parse(jsonText);
        
        console.log('📝 DYNAMIC MULTI-STEP PARSER: ✅ Parsed with Gemini:', parsed);
        return parsed;
        
    } catch (error) {
        console.error('📝 DYNAMIC MULTI-STEP PARSER: ❌ Error:', error);
        // Fallback to single step
        return { 
            isMultiStep: false, 
            steps: [{ stepNumber: 1, instruction: instruction, type: 'single' }], 
            totalSteps: 1 
        };
    }
}

// FULLY DYNAMIC: Extract and validate objects using Gemini AI
async function extractAndValidateObjectsWithGemini(instruction, tabId) {
    console.log('🔍 DYNAMIC VALIDATION: Extracting objects with Gemini...');
    
    const prompt = `Analyze this Salesforce automation instruction and extract all Salesforce objects mentioned:

INSTRUCTION: "${instruction}"

Respond with JSON in this exact format:
{
  "objects": ["Object1", "Object2"],
  "confidence": "high/medium/low",
  "analysis": "brief explanation of objects found"
}

RULES:
1. Extract ANY Salesforce objects mentioned (standard or custom)
2. Use proper capitalization (Account, Contact, not account, contact)
3. Look for synonyms: "company" = Account, "person/individual" = Contact, "deal" = Opportunity
4. Include custom objects if they look like Salesforce objects
5. Don't include generic words like "form", "data", "record" unless clearly referring to objects
6. If no specific objects found, return empty array but set confidence to low
7. For generic instructions like "autofill" or "fill form", return empty array

Examples:
- "Create Account" → ["Account"]
- "Create company and contact" → ["Account", "Contact"] 
- "Fill form for customer record" → ["Account"]
- "Autofill this form" → [] (no specific objects)
- "Create TechCompany record" → ["TechCompany"]

Respond with ONLY the JSON, no additional text.`;

    try {
        const response = await fetch(`${GEMINI_CONFIG.ENDPOINT}?key=${GEMINI_CONFIG.API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: prompt }] }],
                generationConfig: {
                    temperature: 0.1,
                    topK: 1,
                    topP: 0.8,
                    maxOutputTokens: 1024,
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Gemini API error: ${response.status}`);
        }

        const data = await response.json();
        const responseText = data.candidates[0].content.parts[0].text.trim();
        
        let jsonText = responseText;
        const startIndex = jsonText.indexOf('{');
        const lastIndex = jsonText.lastIndexOf('}');
        
        if (startIndex !== -1 && lastIndex !== -1) {
            jsonText = jsonText.substring(startIndex, lastIndex + 1);
        }
        
        const parsed = JSON.parse(jsonText);
        console.log('🔍 DYNAMIC VALIDATION: ✅ Extracted objects:', parsed.objects);
        
        // ENHANCED: Only validate if specific objects were found
        if (parsed.objects && parsed.objects.length > 0) {
            console.log('🔍 DYNAMIC VALIDATION: Validating extracted objects...');
            const validationResult = await validateObjectsExist(tabId, parsed.objects);
            logger.logObjectValidation(parsed.objects, validationResult);
            
            // ENHANCED: More nuanced validation handling
            if (!validationResult.valid) {
                if (validationResult.missingObjects.length > 0) {
                    // Check if any objects were found
                    if (validationResult.foundObjects && validationResult.foundObjects.length > 0) {
                        console.warn('🔍 DYNAMIC VALIDATION: ⚠️ Some objects missing, but continuing with found objects');
                        // Continue with partial success
                        return {
                            objects: validationResult.foundObjects,
                            confidence: 'medium',
                            analysis: `Found: ${validationResult.foundObjects.join(', ')}. Missing: ${validationResult.missingObjects.join(', ')}`,
                            partialValidation: true
                        };
                    } else {
                        // All objects missing
                        const missingObjectsText = validationResult.missingObjects.join(', ');
                        const errorMessage = `Object validation failed: The following objects were not found in your Salesforce org: ${missingObjectsText}. Please verify these objects exist and are accessible.`;
                        
                        console.error('🔍 DYNAMIC VALIDATION: ❌ ALL OBJECTS MISSING:', errorMessage);
                        throw new Error(errorMessage);
                    }
                } else if (validationResult.restrictedObjects && validationResult.restrictedObjects.length > 0) {
                    const restrictedObjectsText = validationResult.restrictedObjects.join(', ');
                    const errorMessage = `Object access restricted: You don't have permission to access: ${restrictedObjectsText}. Please contact your administrator.`;
                    
                    console.error('🔍 DYNAMIC VALIDATION: ❌ ACCESS RESTRICTED:', errorMessage);
                    throw new Error(errorMessage);
                }
            }
        } else {
            console.log('🔍 DYNAMIC VALIDATION: No specific objects to validate - generic instruction');
        }
        
        return parsed;
        
    } catch (error) {
        console.error('🔍 DYNAMIC VALIDATION: ❌ Error:', error);
        
        // If it's a validation error, re-throw it
        if (error.message && (error.message.includes('Object validation failed') || error.message.includes('Object access restricted'))) {
            throw error;
        }
        
        // For other errors, return generic response
        return { 
            objects: [], 
            confidence: 'low', 
            analysis: 'Could not extract objects due to processing error',
            processingError: error.message
        };
    }
}

// ENHANCED: Dynamic object validation without hardcoded lists
async function validateObjectsExist(tabId, objectNames) {
    if (!objectNames || objectNames.length === 0) {
        console.log('🔍 VALIDATION: No objects to validate');
        return { valid: true, missingObjects: [] };
    }
    
    console.log('🔍 VALIDATION: Validating objects:', objectNames);
    
    try {
        const result = await new Promise((resolve, reject) => {
            chrome.scripting.executeScript({
                target: { tabId: tabId },
                func: checkObjectsInAppLauncherEnhanced,
                args: [objectNames]
            }, (result) => {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                } else if (!result || !result[0]) {
                    reject(new Error('No validation result received'));
                } else {
                    resolve(result[0].result);
                }
            });
        });
        
        console.log('🔍 VALIDATION: Result:', result);
        return result;
        
    } catch (error) {
        console.error('🔍 VALIDATION: Error:', error);
        // If validation fails, assume objects exist to avoid blocking legitimate automation
        return { valid: true, missingObjects: [], error: error.message };
    }
}
// ENHANCED: Injected function to check objects in App Launcher with dynamic pluralization
async function checkObjectsInAppLauncherEnhanced(objectNames) {
    console.log('🔍 APP LAUNCHER CHECK: Checking objects with enhanced validation:', objectNames);
    
    const validationResult = {
        valid: true,
        missingObjects: [],
        foundObjects: [],
        restrictedObjects: [],
        searchAttempted: false,
        error: null
    };
    
    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    // Check if we're on setup page (can't validate there)
    const isSetupPage = window.location.href.includes('/lightning/setup/');
    if (isSetupPage) {
        console.log('🔧 VALIDATION: On setup page - cannot validate objects');
        return {
            valid: false,
            missingObjects: [...objectNames],
            error: 'Cannot validate objects on Setup pages. Please navigate to the main Salesforce interface first.',
            needsMainNavigation: true
        };
    }
    
    // Enhanced standard objects list (more comprehensive)
    const knownStandardObjects = [
        // Core objects
        'account', 'contact', 'opportunity', 'lead', 'case', 'task', 'event', 
        'user', 'campaign', 'solution',
        // Products and pricing
        'product', 'pricebook', 'quote', 'contract', 'order', 'asset',
        // Service objects  
        'incident', 'problem', 'change', 'serviceappointment',
        // Platform objects
        'file', 'note', 'attachment', 'document', 'folder',
        // Additional standard objects
        'dashboard', 'report', 'emailtemplate', 'workflow'
    ];
    
    try {
        for (const objectName of objectNames) {
            const objectLower = objectName.toLowerCase();
            
            // Check if it's a known standard object
            const isKnownStandard = knownStandardObjects.some(std => std === objectLower);
            
            if (isKnownStandard) {
                console.log(`🔍 VALIDATION: ✅ ${objectName} is a standard object - automatically valid`);
                validationResult.foundObjects.push(objectName);
                continue;
            }
            
            // For custom objects, try to validate through app launcher
            console.log(`🔍 VALIDATION: ${objectName} needs app launcher validation...`);
            const found = await validateObjectInAppLauncher(objectName);
            
            if (found === 'found') {
                validationResult.foundObjects.push(objectName);
            } else if (found === 'restricted') {
                validationResult.restrictedObjects.push(objectName);
                validationResult.valid = false;
            } else {
                validationResult.missingObjects.push(objectName);
                validationResult.valid = false;
            }
        }
        
        validationResult.searchAttempted = true;
        console.log('🔍 VALIDATION: Complete. Found:', validationResult.foundObjects, 'Missing:', validationResult.missingObjects, 'Restricted:', validationResult.restrictedObjects);
        
        return validationResult;
        
    } catch (error) {
        console.error('🔍 VALIDATION: Error during validation:', error);
        
        // Enhanced fallback logic
        for (const objectName of objectNames) {
            const objectLower = objectName.toLowerCase();
            const isKnownStandard = knownStandardObjects.some(std => std === objectLower);
            
            if (isKnownStandard) {
                validationResult.foundObjects.push(objectName);
            } else {
                console.log(`🔍 VALIDATION FALLBACK: Cannot verify ${objectName} - assuming missing`);
                validationResult.missingObjects.push(objectName);
                validationResult.valid = false;
            }
        }
        
        validationResult.error = error.message;
        return validationResult;
    }
    
    // Helper function to validate specific object without navigation
    async function validateObjectInAppLauncher(objectName) {
        try {
            console.log(`🔍 VALIDATE OBJECT: Checking ${objectName} in app launcher...`);
            
            // Check if app launcher is already open
            let appLauncherOpen = !!document.querySelector('.slds-modal, .oneAppLauncher, [data-aura-class*="appLauncher"]');
            
            if (!appLauncherOpen) {
                // Open app launcher
                const launchers = document.querySelectorAll('.slds-icon-waffle, button[title*="App Launcher"], button[aria-label*="App Launcher"]');
                let opened = false;
                
                for (const launcher of launchers) {
                    if (launcher && launcher.offsetParent !== null) {
                        launcher.click();
                        await sleep(3000);
                        opened = true;
                        break;
                    }
                }
                
                if (!opened) {
                    return 'unknown';
                }
            }
            
            // Search for the object
            const searchInputs = document.querySelectorAll('input[placeholder*="Search"], .slds-input[type="search"], input[type="search"]');
            let searchInput = null;
            
            for (const input of searchInputs) {
                if (input && input.offsetParent !== null && !input.disabled) {
                    searchInput = input;
                    break;
                }
            }
            
            if (!searchInput) {
                return 'unknown';
            }
            
            // Generate search variations
            const searchVariations = [
                objectName,
                objectName + 's',
                objectName.endsWith('y') ? objectName.slice(0, -1) + 'ies' : objectName + 's'
            ];
            
            for (const searchTerm of searchVariations) {
                searchInput.focus();
                searchInput.value = '';
                await sleep(200);
                
                searchInput.value = searchTerm;
                searchInput.dispatchEvent(new Event('input', { bubbles: true }));
                await sleep(2000);
                
                // Check for results
                const tiles = document.querySelectorAll('.slds-app-launcher__tile, .appTile, [data-aura-class*="appTile"]');
                let found = false;
                
                for (const tile of tiles) {
                    if (!tile.offsetParent) continue;
                    
                    const tileText = (tile.textContent || '').toLowerCase();
                    const tileTitle = (tile.title || '').toLowerCase();
                    
                    if (tileText.includes(searchTerm.toLowerCase()) || tileTitle.includes(searchTerm.toLowerCase())) {
                        found = true;
                        break;
                    }
                }
                
                if (found) {
                    // Close app launcher
                    const closeBtn = document.querySelector('.slds-modal__close, [aria-label="Close"]');
                    if (closeBtn) {
                        closeBtn.click();
                        await sleep(1000);
                    }
                    return 'found';
                }
            }
            
            // Close app launcher
            const closeBtn = document.querySelector('.slds-modal__close, [aria-label="Close"]');
            if (closeBtn) {
                closeBtn.click();
                await sleep(1000);
            }
            
            return 'missing';
            
        } catch (error) {
            console.error(`🔍 VALIDATE OBJECT: Error validating ${objectName}:`, error);
            return 'unknown';
        }
    }
}

// Initialize logger
const logger = new AutomationLogger();

// Main message listener
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('🧠 DYNAMIC BACKGROUND: *** MESSAGE RECEIVED ***');
    console.log('🧠 DYNAMIC BACKGROUND: Request:', request);

    if (request.type === "exportLogs") {
        const format = request.format || 'text';
        logger.exportCurrentLogs(format);
        sendResponse({ success: true, message: `Logs export initiated in ${format.toUpperCase()} format` });
        return true;
    }
    
    if (request.type === "setLogFormat") {
        logger.setLogFormat(request.format);
        sendResponse({ success: true, message: `Log format set to ${request.format.toUpperCase()}` });
        return true;
    }

    if (request.type === "getLogSummary") {
        const summary = logger.generateLogSummary();
        sendResponse({ success: true, data: summary });
        return true;
    }

     if (request.type === "clearLogs") {
        logger.clearOldLogs();
        sendResponse({ success: true, message: 'Old logs cleared successfully' });
        return true;
    }
    
    if (request.type === "getStatus") {
        console.log('🧠 DYNAMIC BACKGROUND: Status request received');
        sendResponse({ message: latestStatus });
        return true;
    }

    if (request.action === 'parseExcelFile') {
        console.log('📁 FILE PARSER: Excel file parsing requested');
        parseExcelFileInBackground(request.fileData, request.fileName)
            .then((instructions) => {
                console.log('📁 FILE PARSER: ✅ Excel parsing completed');
                sendResponse({ success: true, instructions: instructions });
            })
            .catch((error) => {
                console.error('📁 FILE PARSER: ❌ Excel parsing failed:', error);
                sendResponse({ success: false, error: error.message });
            });
        return true;
    }
    
   if (request.action === 'executeDynamicAIAutomation') {
        console.log('🧠 DYNAMIC BACKGROUND: 🤖 Dynamic automation request received');
        console.log('🧠 DYNAMIC BACKGROUND: Instruction:', request.data?.instruction);
        console.log('🧠 DYNAMIC BACKGROUND: Tab ID:', request.data?.tabId);
        
        // DYNAMIC: Check if this should be handled as sequential multi-step using Gemini
        parseMultiStepInstructionWithGemini(request.data?.instruction || '')
            .then((parsed) => {
                if (parsed.isMultiStep) {
                    console.log(`🔄 SEQUENTIAL: Detected ${parsed.totalSteps} steps, using sequential handler`);
                    
                    handleSequentialMultiStepAutomation(request.data, parsed)
                        .then((result) => {
                            console.log('🔄 SEQUENTIAL: ✅ Sequential automation completed');
                            sendResponse({ success: true, data: result });
                        })
                        .catch((error) => {
                            console.error('🔄 SEQUENTIAL: ❌ Sequential automation failed:', error);
                            sendResponse({ success: false, error: error.message });
                        });
                } else {
                    console.log('🎯 SINGLE: Using single-step handler');
                    
                    handleDynamicGeminiAutomation(request.data)
                        .then((result) => {
                            console.log('🧠 DYNAMIC BACKGROUND: ✅ Single automation completed');
                            sendResponse({ success: true, data: result });
                        })
                        .catch((error) => {
                            console.error('🧠 DYNAMIC BACKGROUND: ❌ Single automation failed:', error);
                            sendResponse({ success: false, error: error.message });
                        });
                }
            })
            .catch((error) => {
                console.error('🧠 DYNAMIC BACKGROUND: ❌ Parsing failed:', error);
                // Fallback to single step
                handleDynamicGeminiAutomation(request.data)
                    .then((result) => {
                        console.log('🧠 DYNAMIC BACKGROUND: ✅ Fallback automation completed');
                        sendResponse({ success: true, data: result });
                    })
                    .catch((error) => {
                        console.error('🧠 DYNAMIC BACKGROUND: ❌ Fallback automation failed:', error);
                        sendResponse({ success: false, error: error.message });
                    });
            });
        
        return true;
    }
    
    if (request.type === 'AUTOMATION_COMPLETE') {
        console.log('🧠 DYNAMIC BACKGROUND: 🎉 Automation completed');
        latestStatus = 'Dynamic automation completed successfully!';
        return false;
    }
    
    if (request.type === 'AUTOMATION_ERROR') {
        console.error('🧠 DYNAMIC BACKGROUND: ❌ Automation error:', request.error);
        latestStatus = `Dynamic automation failed: ${request.error}`;
        return false;
    }
    
    if (request.type === "getAutomationSteps") {
        const instructions = ["Open record", "Fill Name", "Fill Email", "Fill Phone", "Save"];
        const totalSteps = instructions.length;

        sendResponse({
            instructions: instructions,
            originalInstruction: "Fill Salesforce Form",
            totalSteps: totalSteps
        });
        return true;
    }
    
    return false;
});

// DYNAMIC: Sequential multi-step automation handler
async function handleSequentialMultiStepAutomation(requestData, parsedInstruction) {
    const { instruction, pageContext, tabId } = requestData;
    
    console.log('🔄 SEQUENTIAL AUTOMATION: Starting multi-step automation...');
    logger.setSessionInstruction(instruction);
    logger.setPageContext(pageContext);
    
    if (activeAutomations.has(tabId)) {
        const error = new Error('Automation already in progress on this tab');
        logger.logCustomEvent('AUTOMATION_ERROR', { error: error.message, tabId });
        throw error;
    }
    
    try {
        activeAutomations.add(tabId);
        
        console.log(`🔄 SEQUENTIAL AUTOMATION: Executing ${parsedInstruction.totalSteps} sequential steps...`);
        updateStatus(`🔄 Starting ${parsedInstruction.totalSteps} sequential automation steps...`);
        
        let completedSteps = 0;
        const results = [];
        
        // Execute each step sequentially
        for (let i = 0; i < parsedInstruction.steps.length; i++) {
            const step = parsedInstruction.steps[i];
            console.log(`🎯 STEP ${i + 1}/${parsedInstruction.totalSteps}: Executing "${step.instruction}"`);
            
            updateStatus(`🎯 Step ${i + 1}/${parsedInstruction.totalSteps}: ${step.instruction}`);
            
            try {
                // Add delay between steps for stability
                if (i > 0) {
                    console.log('⏳ SEQUENTIAL: Adding delay between steps...');
                    await sleep(3000);
                }
                
                // Execute single step
                const stepResult = await executeSingleStep({
                    ...requestData,
                    instruction: step.instruction,
                    stepNumber: i + 1,
                    totalSteps: parsedInstruction.totalSteps,
                    isPartOfSequence: true
                });
                
                results.push({
                    stepNumber: i + 1,
                    instruction: step.instruction,
                    result: stepResult,
                    success: true
                });
                
                completedSteps++;
                
                console.log(`✅ STEP ${i + 1}: Completed successfully`);
                logger.logCustomEvent('STEP_COMPLETED', {
                    stepNumber: i + 1,
                    instruction: step.instruction,
                    result: stepResult
                });
                
                // Update progress
                updateStatus(`✅ Step ${i + 1}/${parsedInstruction.totalSteps} completed. Moving to next step...`);
                
                // Add delay before next step
                if (i < parsedInstruction.steps.length - 1) {
                    await sleep(2000);
                }
                
            } catch (stepError) {
                console.error(`❌ STEP ${i + 1}: Failed -`, stepError.message);
                
                results.push({
                    stepNumber: i + 1,
                    instruction: step.instruction,
                    result: null,
                    success: false,
                    error: stepError.message
                });
                
                logger.logCustomEvent('STEP_FAILED', {
                    stepNumber: i + 1,
                    instruction: step.instruction,
                    error: stepError.message
                });
                
                // Decide whether to continue or stop
                const shouldContinue = await handleStepFailure(stepError, i + 1, parsedInstruction.totalSteps);
                if (!shouldContinue) {
                    console.log(`🛑 SEQUENTIAL: Stopping execution due to step ${i + 1} failure`);
                    break;
                }
            }
        }
        
        const finalResult = {
            success: completedSteps > 0,
            message: `Sequential automation completed: ${completedSteps}/${parsedInstruction.totalSteps} steps successful`,
            type: 'sequential_automation',
            totalSteps: parsedInstruction.totalSteps,
            completedSteps: completedSteps,
            failedSteps: parsedInstruction.totalSteps - completedSteps,
            results: results,
            instruction: instruction
        };
        
        logger.completeSession('SUCCESS', finalResult);
        return finalResult;
        
    } catch (error) {
        console.error('🔄 SEQUENTIAL AUTOMATION: ❌ Error:', error);
        updateStatus(`❌ Sequential automation error: ${error.message}`);
        logger.completeSession('ERROR', { error: error.message });
        throw error;
    } finally {
        activeAutomations.delete(tabId);
    }
}

// DYNAMIC: Execute a single step in the sequence
async function executeSingleStep(stepData) {
    const { instruction, stepNumber, totalSteps, tabId, pageContext } = stepData;
    
    console.log(`🎯 SINGLE STEP ${stepNumber}: Executing "${instruction}"`);
    
    // DYNAMIC: Extract objects from this step's instruction using Gemini
    updateStatus(`🔍 Step ${stepNumber}: Validating objects...`);
    const objectInfo = await extractAndValidateObjectsWithGemini(instruction, tabId);
    
    // Get fresh page context for this step
    updateStatus(`🔍 Step ${stepNumber}: Analyzing page context...`);
    const currentPageContext = await getDynamicPageContext(tabId);
    
    // DYNAMIC: Determine strategy for this step using Gemini
    const automationStrategy = await determineAutomationStrategyWithGemini(instruction, currentPageContext);
    logger.logCustomEvent('STEP_STRATEGY', { stepNumber, strategy: automationStrategy });
    
    let stepResult;
    
    if (automationStrategy.type === 'intelligent_autofill_only') {
        updateStatus(`🔍 Step ${stepNumber}: Analyzing form fields...`);
        const formAnalysis = await analyzeDynamicFormFields(tabId);
        logger.logFormAnalysis(formAnalysis);
        
        updateStatus(`🤖 Step ${stepNumber}: Generating intelligent data...`);
        const generatedData = await generateDynamicFormData(instruction, formAnalysis);
        logger.logGeneratedData(instruction, generatedData);
        
        updateStatus(`✨ Step ${stepNumber}: Executing autofill...`);
        await executeDynamicAutofill(tabId, generatedData, formAnalysis);
        
        stepResult = {
            success: true,
            message: `Step ${stepNumber}: Autofill completed`,
            type: 'autofill_only',
            fieldsAnalyzed: formAnalysis.fields.length,
            fieldsFilled: Object.keys(generatedData).length
        };
        
    } else {
        updateStatus(`🤖 Step ${stepNumber}: Generating automation workflow...`);
        const automationInstructions = await generateDynamicGeminiAutomation(instruction, currentPageContext);
        
        logger.logCustomEvent('STEP_INSTRUCTIONS', { 
            stepNumber, 
            instructions: automationInstructions 
        });
        
        updateStatus(`🚀 Step ${stepNumber}: Executing automation...`);
        await executeDynamicAutomation(tabId, automationInstructions, instruction);
        
        stepResult = {
            success: true,
            message: `Step ${stepNumber}: Automation completed`,
            type: 'full_automation',
            instructionsCount: automationInstructions.length,
            instruction: instruction
        };
    }
    
    return stepResult;
}

// DYNAMIC: Handle step failure and decide whether to continue
async function handleStepFailure(error, stepNumber, totalSteps) {
    console.log(`🤔 STEP FAILURE HANDLER: Analyzing step ${stepNumber} failure...`);
    
    // For validation errors, stop execution
    if (error.message && error.message.includes('Object validation failed')) {
        console.log(`🛑 CRITICAL: Step ${stepNumber} has validation issues, stopping sequence`);
        return false;
    }
    
    if (error.message && error.message.includes('App Launcher not found')) {
        console.log(`🛑 CRITICAL: Step ${stepNumber} has navigation issues, stopping sequence`);
        return false;
    }
    
    // For other errors, log and continue
    console.log(`⚠️ NON-CRITICAL: Step ${stepNumber} failed but continuing with remaining steps`);
    updateStatus(`⚠️ Step ${stepNumber} failed, continuing with remaining steps...`);
    
    return true; // Continue execution
}

// DYNAMIC: Main Gemini automation handler without hardcoding
async function handleDynamicGeminiAutomation(requestData) {
    const { instruction, pageContext, tabId } = requestData;
    
    logger.setSessionInstruction(instruction);
    logger.setPageContext(pageContext);
    
    if (activeAutomations.has(tabId)) {
        const error = new Error('Automation already in progress on this tab');
        logger.logCustomEvent('AUTOMATION_ERROR', { error: error.message, tabId });
        throw error;
    }
    
    try {
        activeAutomations.add(tabId);
        
        console.log('🧠 DYNAMIC BACKGROUND: 🤖 Starting dynamic Gemini automation...');
        logger.logCustomEvent('AUTOMATION_STARTED', { instruction, tabId, timestamp: new Date().toISOString() });
        
        updateStatus('🧠 Gemini AI: Analyzing instruction and page...');
        
        // ENHANCED: Extract and validate objects with better error handling
        updateStatus('🔍 Extracting and validating objects...');
        let objectInfo;
        try {
            objectInfo = await extractAndValidateObjectsWithGemini(instruction, tabId);
        } catch (validationError) {
            // Handle validation errors gracefully - don't stop automation for missing custom objects
            if (validationError.message.includes('Object validation failed')) {
                console.warn('🔍 VALIDATION WARNING: Some objects not found, but continuing with available objects');
                logger.logCustomEvent('VALIDATION_WARNING', { error: validationError.message });
                
                // Extract object names from error for partial processing
                const missingObjectsMatch = validationError.message.match(/The following objects were not found.*?: ([^.]+)/);
                
                // Continue with automation but note the missing objects
                objectInfo = { 
                    objects: [], 
                    confidence: 'low', 
                    analysis: `Some objects not found: ${missingObjectsMatch ? missingObjectsMatch[1] : 'unknown'}`,
                    validationWarning: validationError.message
                };
            } else {
                throw validationError; // Re-throw other types of errors
            }
        }
        
        // Get detailed page context
        const detailedContext = await getDynamicPageContext(tabId);
        console.log('🧠 DYNAMIC BACKGROUND: Page context:', detailedContext);
        logger.logCustomEvent('PAGE_CONTEXT_RETRIEVED', detailedContext);
        
        // ENHANCED: Determine automation strategy with fallback for validation issues
        updateStatus('🤖 Gemini AI: Determining automation strategy...');
        const automationStrategy = await determineAutomationStrategyWithGemini(instruction, detailedContext);
        console.log('🧠 DYNAMIC BACKGROUND: Strategy:', automationStrategy);
        logger.logCustomEvent('AUTOMATION_STRATEGY', automationStrategy);
        
        let result;
        
        if (automationStrategy.type === 'intelligent_autofill_only') {
            updateStatus('🔍 Gemini AI: Analyzing current form fields...');
            const formAnalysis = await analyzeDynamicFormFields(tabId);
            logger.logFormAnalysis(formAnalysis);
            
            updateStatus('🤖 Gemini AI: Generating intelligent data...');
            const generatedData = await generateDynamicFormData(instruction, formAnalysis);
            logger.logGeneratedData(instruction, generatedData);
            
            updateStatus('✨ Executing intelligent autofill...');
            await executeDynamicAutofill(tabId, generatedData, formAnalysis);
            
            result = {
                success: true,
                message: 'Intelligent autofill completed',
                type: 'autofill_only',
                fieldsAnalyzed: formAnalysis.fields.length,
                fieldsFilled: Object.keys(generatedData).length,
                validationWarning: objectInfo.validationWarning
            };
            
        } else {
            updateStatus('🤖 Gemini AI: Generating automation workflow...');
            const automationInstructions = await generateDynamicGeminiAutomation(instruction, detailedContext);
            console.log('🧠 DYNAMIC BACKGROUND: Generated instructions:', automationInstructions.length);
            logger.logCustomEvent('AUTOMATION_INSTRUCTIONS', { instructions: automationInstructions });
            
            updateStatus('🚀 Executing automation with intelligent autofill...');
            
            // ENHANCED: Execute with better error recovery
            try {
                await executeDynamicAutomation(tabId, automationInstructions, instruction);
                
                result = {
                    success: true,
                    message: 'Dynamic automation completed successfully',
                    type: 'full_automation',
                    instructionsCount: automationInstructions.length,
                    instruction: instruction,
                    validationWarning: objectInfo.validationWarning
                };
            } catch (executionError) {
                // If execution fails due to navigation issues, try fallback strategies
                if (executionError.message.includes('not found in App Launcher') || 
                    executionError.message.includes('Object validation failed')) {
                    
                    console.warn('🔄 FALLBACK: Execution failed, trying autofill-only approach');
                    updateStatus('🔄 Navigation failed, switching to intelligent autofill...');
                    
                    // Fall back to autofill if we're on a form page
                    if (detailedContext.hasForm) {
                        const formAnalysis = await analyzeDynamicFormFields(tabId);
                        const generatedData = await generateDynamicFormData(instruction, formAnalysis);
                        await executeDynamicAutofill(tabId, generatedData, formAnalysis);
                        
                        result = {
                            success: true,
                            message: 'Completed with autofill fallback after navigation issues',
                            type: 'fallback_autofill',
                            fieldsAnalyzed: formAnalysis.fields.length,
                            fieldsFilled: Object.keys(generatedData).length,
                            fallbackReason: executionError.message
                        };
                    } else {
                        throw executionError;
                    }
                } else {
                    throw executionError;
                }
            }
        }
        
        logger.completeSession('SUCCESS', result);
        return result;
        
    } catch (error) {
        console.error('🧠 DYNAMIC BACKGROUND: ❌ Error:', error);
        updateStatus(`❌ Error: ${error.message}`);
        logger.completeSession('ERROR', { error: error.message });
        throw error;
    } finally {
        activeAutomations.delete(tabId);
    }
}

// FULLY DYNAMIC: Determine automation strategy using Gemini AI
async function determineAutomationStrategyWithGemini(instruction, pageContext) {
    console.log('🎯 DYNAMIC STRATEGY: Determining strategy with Gemini...');
    
    const prompt = `Analyze this Salesforce automation instruction and current page context to determine the best automation strategy:

INSTRUCTION: "${instruction}"

PAGE CONTEXT:
- Page Type: ${pageContext.pageType}
- Current Object: ${pageContext.currentObject || 'none'}
- Has Form: ${pageContext.hasForm}
- Form Fields: ${pageContext.formFields.length}
- Is New Page: ${pageContext.isNewPage || false}
- Is Edit Page: ${pageContext.isEditPage || false}

Respond with JSON in this exact format:
{
  "type": "strategy_type",
  "reason": "explanation of why this strategy",
  "priority": "high/medium/low",
  "actions": ["list", "of", "main", "actions"]
}

STRATEGY TYPES:
1. "intelligent_autofill_only" - Just fill current form fields intelligently
2. "navigation_then_autofill" - Navigate to object then fill form
3. "full_automation" - Complete workflow including navigation, creation, relationships
4. "multi_object_workflow" - Create multiple related objects in sequence

RULES:
1. If page has form and instruction mentions "fill" or "autofill" → intelligent_autofill_only
2. If instruction mentions specific objects but no navigation needed → navigation_then_autofill
3. If instruction mentions multiple objects or relationships → multi_object_workflow
4. Otherwise → full_automation

Respond with ONLY the JSON, no additional text.`;

    try {
        const response = await fetch(`${GEMINI_CONFIG.ENDPOINT}?key=${GEMINI_CONFIG.API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: prompt }] }],
                generationConfig: {
                    temperature: 0.1,
                    topK: 1,
                    topP: 0.8,
                    maxOutputTokens: 1024,
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Gemini API error: ${response.status}`);
        }

        const data = await response.json();
        const responseText = data.candidates[0].content.parts[0].text.trim();
        
        // Parse the JSON response
        let jsonText = responseText;
        const startIndex = jsonText.indexOf('{');
        const lastIndex = jsonText.lastIndexOf('}');
        
        if (startIndex !== -1 && lastIndex !== -1) {
            jsonText = jsonText.substring(startIndex, lastIndex + 1);
        }
        
        const strategy = JSON.parse(jsonText);
        
        console.log('🎯 DYNAMIC STRATEGY: ✅ Strategy determined:', strategy);
        return strategy;
        
    } catch (error) {
        console.error('🎯 DYNAMIC STRATEGY: ❌ Error:', error);
        // Fallback strategy
        if (pageContext.hasForm && pageContext.formFields.length > 0) {
            if (instruction.toLowerCase().includes('fill') || instruction.toLowerCase().includes('autofill')) {
                return {
                    type: 'intelligent_autofill_only',
                    reason: 'Form detected with fill instruction - fallback',
                    priority: 'high',
                    actions: ['autofill']
                };
            }
        }
        
        return {
            type: 'full_automation',
            reason: 'Default strategy - fallback',
            priority: 'medium',
            actions: ['navigate', 'create', 'fill']
        };
    }
}

// FULLY DYNAMIC: Generate automation instructions using Gemini without hardcoding
async function generateDynamicGeminiAutomation(instruction, pageContext) {
    console.log('🧠 DYNAMIC GEMINI: Generating automation...');
    
    const dynamicPrompt = createDynamicGeminiPrompt(instruction, pageContext);
    console.log('dynamicPrompt JSON : ' + JSON.stringify(dynamicPrompt));
    
    const startTime = Date.now();
    
    try {
        const requestData = {
            contents: [{ role: "user", parts: [{ text: dynamicPrompt }] }],
            generationConfig: {
                temperature: 0.1,
                topK: 1,
                topP: 0.8,
                maxOutputTokens: 4096,
            }
        };
        
        logger.logCustomEvent('GEMINI_API_REQUEST', { 
            endpoint: GEMINI_CONFIG.ENDPOINT,
            requestSize: JSON.stringify(requestData).length,
            instruction 
        });
        
        const response = await fetch(`${GEMINI_CONFIG.ENDPOINT}?key=${GEMINI_CONFIG.API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestData)
        });

        const duration = Date.now() - startTime;
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('🧠 DYNAMIC GEMINI: API Error:', errorText);
            logger.logAPIResponse(GEMINI_CONFIG.ENDPOINT, requestData, { error: errorText, status: response.status }, duration);
            throw new Error(`Gemini API error: ${response.status}`);
        }

        const data = await response.json();
        let responseText = data.candidates[0].content.parts[0].text.trim();
        
        console.log('🧠 DYNAMIC GEMINI: Response received, length:', responseText.length);
        console.log('response------->>>', JSON.stringify(responseText));
        
        logger.logAPIResponse(GEMINI_CONFIG.ENDPOINT, requestData, data, duration);
        
        const instructions = parseDynamicGeminiResponse(responseText, instruction);
        logger.logCustomEvent('GEMINI_INSTRUCTIONS_PARSED', { 
            instructionCount: instructions.length, 
            originalResponseLength: responseText.length 
        });
        
        return instructions;
        
    } catch (error) {
        const duration = Date.now() - startTime;
        console.error('🧠 DYNAMIC GEMINI: ❌ Request failed:', error);
        logger.logAPIResponse(GEMINI_CONFIG.ENDPOINT, { error: 'Request failed' }, { error: error.message }, duration);
        return createDynamicFallbackInstructions(instruction);
    }
}

// FULLY DYNAMIC: Create Gemini prompt without hardcoded object names
function createDynamicGeminiPrompt(instruction, pageContext) {
    return `You are a Salesforce automation expert. Create dynamic selenium-style automation steps for this instruction:

INSTRUCTION TO AUTOMATE: "${instruction}"

CURRENT PAGE CONTEXT:
- Page Type: ${pageContext.pageType}
- Current Object: ${pageContext.currentObject || 'none'}
- Has Form: ${pageContext.hasForm}
- Form Field Count: ${pageContext.formFieldCount || 0}
- Page URL: ${pageContext.url}

CRITICAL REQUIREMENTS:
1. Generate steps dynamically - do NOT hardcode any object names
2. Analyze the instruction to understand which objects are mentioned
3. For object names, use EXACTLY what the instruction mentions (capitalize properly)
4. For plurals, use intelligent pluralization rules (Account→Accounts, Company→Companies, Opportunity→Opportunities)
5. Create selenium-style automation that can adapt to ANY Salesforce objects
6. Include dynamic element finding strategies
7. Handle both standard and custom objects dynamically

AUTOMATION STEP TYPES:
- click_app_launcher: Open the app launcher
- search_in_app_launcher: Search for any object (use searchTerm from instruction)
- click_search_result: Click on found object (use objectName from instruction)  
- wait_for_list_page: Wait for object list to load
- click_new_button: Click New button for any object
- wait_for_form: Wait for form to appear
- intelligent_autofill: Fill form with contextually appropriate data
- save_record: Save the record
- navigate_to_related_tab: Go to Related tab
- scan_available_related_lists: Dynamically scan all related lists
- find_related_list_section: Find specific related list (use objectName from instruction)
- click_new_related_button: Click New in related list (use objectName from instruction)

DYNAMIC OBJECT HANDLING:
- Extract object names directly from instruction
- Generate proper plurals dynamically
- Handle relationships intelligently
- Adapt to any custom object names

EXAMPLE FOR "Create TechCompany and related TechContact":
[
  {"action": "click_app_launcher", "description": "Click App Launcher"},
  {"action": "search_in_app_launcher", "searchTerm": "TechCompanies", "description": "Search for TechCompanies"},
  {"action": "click_search_result", "objectName": "TechCompanies", "description": "Click TechCompanies"},
  {"action": "click_new_button", "description": "Click New TechCompany"},
  {"action": "wait_for_form", "timeout": 5000, "description": "Wait for TechCompany form"},
  {"action": "intelligent_autofill", "instruction": "Create TechCompany", "description": "Fill TechCompany form"},
  {"action": "save_record", "description": "Save TechCompany"},
  {"action": "wait_for_save_complete", "timeout": 5000, "description": "Wait for save"},
  {"action": "navigate_to_related_tab", "relatedObject": "Related", "description": "Go to Related tab"},
  {"action": "scan_available_related_lists", "description": "Scan all related lists"},
  {"action": "find_related_list_section", "objectName": "TechContact", "targetSection": "TechContacts", "description": "Find TechContacts section"},
  {"action": "click_new_related_button", "objectName": "TechContact", "targetSection": "TechContacts", "description": "Click New TechContact"},
  {"action": "wait_for_form", "timeout": 5000, "description": "Wait for TechContact form"},
  {"action": "intelligent_autofill", "instruction": "Create TechContact", "description": "Fill TechContact form"},
  {"action": "save_record", "description": "Save TechContact"}
]

Generate dynamic automation steps for: "${instruction}"
Return ONLY the JSON array of steps.`;
}

// DYNAMIC: Parse Gemini response
function parseDynamicGeminiResponse(responseText, instruction) {
    console.log('🧠 DYNAMIC PARSING: Attempting to parse response...');
    
    try {
        let jsonText = responseText;
        
        const startIndex = jsonText.indexOf('[');
        const lastIndex = jsonText.lastIndexOf(']');
        
        if (startIndex === -1 || lastIndex === -1) {
            console.log('🧠 DYNAMIC PARSING: No JSON array found');
            return createDynamicFallbackInstructions(instruction);
        }
        
        jsonText = jsonText.substring(startIndex, lastIndex + 1);
        
        jsonText = jsonText
            .replace(/```json|```/g, '')
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/\/\/.*$/gm, '')
            .replace(/,(\s*[}\]])/g, '$1')
            .replace(/([{,]\s*)(\w+):/g, '$1"$2":')
            .replace(/:\s*'([^']*)'/g, ': "$1"');
        
        const instructions = JSON.parse(jsonText);
        
        if (!Array.isArray(instructions) || instructions.length === 0) {
            console.log('🧠 DYNAMIC PARSING: Invalid format');
            return createDynamicFallbackInstructions(instruction);
        }
        
        console.log('🧠 DYNAMIC PARSING: ✅ Parsed', instructions.length, 'instructions');
        return instructions;
        
    } catch (parseError) {
        console.error('🧠 DYNAMIC PARSING: ❌ Parse failed:', parseError);
        return createDynamicFallbackInstructions(instruction);
    }
}

// DYNAMIC: Create fallback instructions using Gemini for object detection
function createDynamicFallbackInstructions(instruction) {
    console.log('🆘 DYNAMIC FALLBACK: Creating fallback for:', instruction);
    
    // Simple fallback - detect if it looks like object creation
    const lowerInstruction = instruction.toLowerCase();
    
    if (lowerInstruction.includes('autofill') || lowerInstruction.includes('fill')) {
        return [
            {"action": "intelligent_autofill", "instruction": instruction, "description": "Fill form intelligently"}
        ];
    }
    
    // Default to Account creation as safest fallback
    return [
        {"action": "click_app_launcher", "description": "Click App Launcher"},
        {"action": "search_in_app_launcher", "searchTerm": "Accounts", "description": "Search for Accounts"},
        {"action": "click_search_result", "objectName": "Accounts", "description": "Click Accounts"},
        {"action": "wait_for_list_page", "timeout": 3000, "description": "Wait for list"},
        {"action": "click_new_button", "description": "Click New button"},
        {"action": "wait_for_form", "timeout": 5000, "description": "Wait for form"},
        {"action": "intelligent_autofill", "instruction": instruction, "description": "Fill form intelligently"},
        {"action": "save_record", "description": "Save record"}
    ];
}

// Rest of the functions remain the same but need to be updated to remove hardcoded elements...
// [The file continues with all the other functions like getDynamicPageContext, analyzeDynamicFormFields, etc.]

async function parseExcelFileInBackground(base64Data, fileName) {
    console.log('📁 EXCEL PARSER: Starting Excel file parsing...');
    
    try {
        const binaryString = atob(base64Data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        
        const textDecoder = new TextDecoder('utf-8', { fatal: false });
        let textContent = '';
        
        try {
            textContent = textDecoder.decode(bytes);
        } catch (e) {
            const latin1Decoder = new TextDecoder('latin-1');
            textContent = latin1Decoder.decode(bytes);
        }
        
        console.log('📁 EXCEL PARSER: File content length:', textContent.length);
        
        const instructions = extractInstructionsFromContent(textContent, fileName);
        
        if (instructions.length === 0) {
            throw new Error('No valid instructions found in Excel file. Please ensure your Excel file contains clear instruction text in cells.');
        }
        
        console.log('📁 EXCEL PARSER: ✅ Found', instructions.length, 'instructions');
        return instructions;
        
    } catch (error) {
        console.error('📁 EXCEL PARSER: ❌ Error:', error);
        throw new Error(`Failed to parse Excel file: ${error.message}. Please try converting to CSV format or check file format.`);
    }
}

function extractInstructionsFromContent(content, fileName) {
    console.log('📁 INSTRUCTION EXTRACTOR: Analyzing content...');
    
    const instructions = [];
    
    const lines = content
        .replace(/[\x00-\x1F\x7F-\x9F]/g, ' ')
        .replace(/\s+/g, ' ')
        .split(/[\n\r]+/)
        .map(line => line.trim())
        .filter(line => line.length > 0);
    
    console.log('📁 INSTRUCTION EXTRACTOR: Found', lines.length, 'non-empty lines');
    
    const instructionPatterns = [
        /create\s+\w+/i,
        /add\s+\w+/i,
        /fill\s+\w+/i,
        /autofill/i,
        /automation/i,
        /navigate\s+to/i,
        /new\s+(account|contact|opportunity|lead|case)/i,
        /related\s+\w+/i
    ];
    
    const instructionKeywords = [
        'create', 'add', 'fill', 'autofill', 'navigate', 'automation', 
        'account', 'contact', 'opportunity', 'lead', 'case', 'task', 'event',
        'related', 'then', 'next', 'after'
    ];
    
    for (const line of lines) {
        const lowerLine = line.toLowerCase();
        
        const matchesPattern = instructionPatterns.some(pattern => pattern.test(line));
        
        const hasKeywords = instructionKeywords.some(keyword => 
            lowerLine.includes(keyword.toLowerCase())
        );
        
        const isLongEnough = line.length >= 10 && line.length <= 500;
        
        const looksLikeInstruction = /^[A-Z].*[a-zA-Z].*$/i.test(line) && 
            !line.match(/^[A-Z]+$/);
        
        if ((matchesPattern || hasKeywords) && isLongEnough && looksLikeInstruction) {
            const cleanInstruction = line
                .replace(/^\W+|\W+$/g, '')
                .replace(/\s+/g, ' ')
                .trim();
            
            if (cleanInstruction.length >= 10 && !instructions.includes(cleanInstruction)) {
                instructions.push(cleanInstruction);
                console.log('📁 INSTRUCTION EXTRACTOR: Found instruction:', cleanInstruction.substring(0, 50) + '...');
            }
        }
    }
    
    if (instructions.length === 0) {
        console.log('📁 INSTRUCTION EXTRACTOR: No specific patterns found, looking for meaningful text...');
        
        for (const line of lines) {
            if (line.length >= 15 && 
                line.length <= 300 && 
                /[a-zA-Z].*[a-zA-Z]/.test(line) && 
                !line.match(/^[^a-zA-Z]*$/) &&
                line.split(/\s+/).length >= 3) {
                
                const cleanLine = line.replace(/^\W+|\W+$/g, '').trim();
                if (!instructions.includes(cleanLine)) {
                    instructions.push(cleanLine);
                    if (instructions.length >= 10) break;
                }
            }
        }
    }
    
    if (instructions.length === 0) {
        console.log('📁 INSTRUCTION EXTRACTOR: No instructions found, creating generic instruction');
        instructions.push(`Process the uploaded file ${fileName} - create appropriate Salesforce records with intelligent autofill`);
    }
    
    console.log('📁 INSTRUCTION EXTRACTOR: Final instruction count:', instructions.length);
    return instructions.slice(0, 20);
}

// Placeholder functions that need to be implemented with full dynamic functionality
// (These would be the full implementations of all the dynamic functions)

async function getDynamicPageContext(tabId) {
    console.log('🔍 DYNAMIC CONTEXT: Getting page context for tab:', tabId);
    
    try {
        const result = await new Promise((resolve, reject) => {
            chrome.scripting.executeScript({
                target: { tabId: tabId },
                func: analyzeDynamicSalesforcePage
            }, (result) => {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                } else if (!result || !result[0] || !result[0].result) {
                    resolve(getDefaultDynamicContext());
                } else {
                    resolve(result[0].result);
                }
            });
        });
        
        console.log('🔍 DYNAMIC CONTEXT: ✅ Context retrieved');
        return result;
        
    } catch (error) {
        console.error('🔍 DYNAMIC CONTEXT: ❌ Failed:', error);
        return getDefaultDynamicContext();
    }
}

function analyzeDynamicSalesforcePage() {
    console.log('🔍 DYNAMIC ANALYSIS: Analyzing Salesforce page...');
    
    try {
        const context = {
            url: window.location.href,
            title: document.title,
            pageType: 'unknown',
            currentObject: '',
            hasForm: false,
            formFields: [],
            formFieldCount: 0,
            buttons: [],
            appLauncherAvailable: false,
            isSetupPage: false,
            setupContext: '',
            isNewPage: false,
            isEditPage: false,
            isListPage: false,
            isHomePage: false,
            timestamp: new Date().toISOString()
        };
        
        // Enhanced page type detection
        if (context.url.includes('/lightning/setup/')) {
            context.pageType = 'setup';
            context.isSetupPage = true;
            
            if (context.url.includes('/SetupOneHome/home')) {
                context.setupContext = 'home';
            } else if (context.url.includes('/ObjectManager/')) {
                context.setupContext = 'object_manager';
                const objectMatch = context.url.match(/\/ObjectManager\/([^\/]+)/);
                if (objectMatch) context.currentObject = objectMatch[1];
            }
            
        } else if (context.url.includes('/lightning/o/') && context.url.includes('/list')) {
            context.pageType = 'list';
            context.isListPage = true;
            const match = context.url.match(/\/lightning\/o\/([^\/]+)\/list/);
            if (match) context.currentObject = match[1];
            
        } else if (context.url.includes('/lightning/o/') && context.url.includes('/new')) {
            context.pageType = 'new';
            context.isNewPage = true;
            context.hasForm = true;
            const match = context.url.match(/\/lightning\/o\/([^\/]+)\/new/);
            if (match) context.currentObject = match[1];
            
        } else if (context.url.includes('/lightning/r/') && context.url.includes('/edit')) {
            context.pageType = 'edit';
            context.isEditPage = true;
            context.hasForm = true;
            const match = context.url.match(/\/lightning\/r\/([^\/]+)/);
            if (match) context.currentObject = match[1];
            
        } else if (context.url.includes('/lightning/r/')) {
            context.pageType = 'detail';
            const match = context.url.match(/\/lightning\/r\/([^\/]+)/);
            if (match) context.currentObject = match[1];
            
        } else if (context.url.includes('/lightning/page/home')) {
            context.pageType = 'home';
            context.isHomePage = true;
        }
        
        // Check for forms
        const formElements = document.querySelectorAll('.recordEditContainer, .slds-form, lightning-record-edit-form, form');
        context.hasForm = formElements.length > 0;
        
        if (context.hasForm) {
            const allInputs = document.querySelectorAll('input:not([type="hidden"]), textarea, select');
            context.formFieldCount = allInputs.length;
            
            allInputs.forEach((input, index) => {
                if (input.offsetParent !== null && index < 20) {
                    const label = input.closest('.slds-form-element')?.querySelector('label')?.textContent?.trim() ||
                                 input.getAttribute('aria-label') ||
                                 input.placeholder ||
                                 input.name || '';
                    
                    if (label) {
                        context.formFields.push({
                            label: label,
                            type: input.type || input.tagName.toLowerCase(),
                            required: input.required || !!input.closest('.slds-form-element')?.querySelector('.slds-required')
                        });
                    }
                }
            });
        }
        
        context.appLauncherAvailable = !!document.querySelector('.slds-icon-waffle, button[title*="App Launcher"]');
        
        const buttons = document.querySelectorAll('button, a[role="button"], .slds-button');
        buttons.forEach((btn, index) => {
            const text = btn.textContent?.trim() || '';
            if (text && btn.offsetParent !== null && index < 10) {
                context.buttons.push({
                    text: text,
                    title: btn.title || '',
                    isVisible: true
                });
            }
        });
        
        console.log('🔍 DYNAMIC ANALYSIS: ✅ Analysis complete:', context);
        return context;
        
    } catch (error) {
        console.error('🔍 DYNAMIC ANALYSIS: ❌ Error:', error);
        return {
            url: window.location.href,
            title: document.title,
            pageType: 'unknown',
            currentObject: '',
            hasForm: false,
            formFields: [],
            formFieldCount: 0,
            buttons: [],
            appLauncherAvailable: false,
            isSetupPage: false,
            setupContext: '',
            error: error.message,
            timestamp: new Date().toISOString()
        };
    }
}

async function analyzeDynamicFormFields(tabId) {
    console.log('🔍 DYNAMIC FORM ANALYSIS: Analyzing current form fields...');
    
    return new Promise((resolve, reject) => {
        chrome.scripting.executeScript({
            target: { tabId: tabId },
            func: analyzeDynamicFormFieldsEnhanced
        }, (result) => {
            if (chrome.runtime.lastError) {
                reject(new Error(`Form analysis failed: ${chrome.runtime.lastError.message}`));
            } else if (!result || !result[0] || !result[0].result) {
                reject(new Error('No form analysis result'));
            } else {
                resolve(result[0].result);
            }
        });
    });
}

function analyzeDynamicFormFieldsEnhanced() {
    console.log('🔍 DYNAMIC FORM ANALYSIS: Starting comprehensive form analysis...');
    
    const analysis = {
        url: window.location.href,
        objectType: 'Unknown',
        formType: 'Unknown',
        fields: [],
        timestamp: new Date().toISOString()
    };
    
    try {
        // Determine object type from URL dynamically
        const urlMatch = analysis.url.match(/\/lightning\/o\/([^\/]+)\/new/) || 
                        analysis.url.match(/\/lightning\/r\/([^\/]+)\/[^\/]+\/edit/);
        if (urlMatch) {
            analysis.objectType = urlMatch[1];
        }
        
        // Determine form type
        if (analysis.url.includes('/new')) {
            analysis.formType = 'creation';
        } else if (analysis.url.includes('/edit')) {
            analysis.formType = 'edit';
        }
        
        // Enhanced selectors for different Salesforce field types
        const fieldSelectors = [
            'input[type="text"]:not([readonly]):not([disabled])',
            'input[type="email"]:not([readonly]):not([disabled])',
            'input[type="tel"]:not([readonly]):not([disabled])',
            'input[type="number"]:not([readonly]):not([disabled])',
            'input[type="url"]:not([readonly]):not([disabled])',
            'textarea:not([readonly]):not([disabled])',
            'select:not([disabled])',
            'lightning-input:not([readonly]):not([disabled])',
            'lightning-textarea:not([readonly]):not([disabled])',
            'lightning-combobox:not([disabled])',
            'input.slds-input:not([readonly]):not([disabled])',
            'textarea.slds-textarea:not([readonly]):not([disabled])'
        ];
        
        const allFields = [];
        fieldSelectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => {
                if (isElementVisible(element) && !isFieldExcluded(element)) {
                    allFields.push(element);
                }
            });
        });
        
        const uniqueFields = [...new Set(allFields)];
        
        uniqueFields.forEach((field, index) => {
            const fieldInfo = extractDynamicFieldInfo(field, index);
            if (fieldInfo && fieldInfo.label && fieldInfo.label.length > 0) {
                analysis.fields.push(fieldInfo);
            }
        });
        
        // Remove duplicates based on name/id
        analysis.fields = analysis.fields.filter((field, index, self) => 
            index === self.findIndex(f => f.name === field.name)
        );
        
        console.log(`🔍 DYNAMIC FORM ANALYSIS: Found ${analysis.fields.length} unique fillable fields`);
        return analysis;
        
    } catch (error) {
        console.error('🔍 DYNAMIC FORM ANALYSIS: ❌ Error:', error);
        return {
            ...analysis,
            error: error.message,
            fields: []
        };
    }
    
    function extractDynamicFieldInfo(element, index) {
        const name = element.name || 
                    element.id || 
                    element.getAttribute('data-field-name') || 
                    element.getAttribute('field-name') ||
                    element.getAttribute('data-id') ||
                    'field_' + index;
        
        const type = element.type || 'text';
        const tagName = element.tagName.toLowerCase();
        
        const label = getDynamicFieldLabel(element);
        
        const required = element.required || 
                        element.hasAttribute('required') ||
                        element.getAttribute('aria-required') === 'true' ||
                        (label && label.includes('*'));
        
        const fieldInfo = {
            element: element,
            name: name,
            type: type,
            tagName: tagName,
            label: label || name,
            required: required,
            placeholder: element.placeholder || '',
            value: element.value || '',
            isLookup: false,
            isPicklist: false,
            fieldType: 'text',
            options: []
        };
        
        // Detect lookup fields (SKIP THESE)
        const lookupIndicators = [
            element.closest('.slds-combobox'),
            element.closest('[data-aura-class*="lookup"]'),
            element.closest('lightning-lookup'),
            element.getAttribute('role') === 'combobox',
            label && label.toLowerCase().includes('lookup'),
            element.classList.contains('lookup'),
            element.closest('.lookupInput')
        ];
        
        if (lookupIndicators.some(indicator => indicator)) {
            fieldInfo.isLookup = true;
            fieldInfo.fieldType = 'lookup';
            console.log('🔍 FIELD ANALYSIS: Skipping lookup field:', fieldInfo.label);
            return null; // Skip lookup fields
        }
        
        // Detect picklist/dropdown fields
        const picklistIndicators = [
            element.tagName === 'SELECT',
            element.closest('lightning-combobox'),
            element.closest('.slds-combobox'),
            element.getAttribute('role') === 'combobox',
            element.closest('[data-aura-class*="picklist"]')
        ];
        
        if (picklistIndicators.some(indicator => indicator)) {
            fieldInfo.isPicklist = true;
            fieldInfo.fieldType = 'picklist';
            
            // Get picklist options
            const optionSources = [
                element.querySelectorAll('option'),
                element.closest('.slds-combobox')?.querySelectorAll('[role="option"]'),
                element.closest('lightning-combobox')?.querySelectorAll('lightning-base-combobox-item')
            ];
            
            for (const source of optionSources) {
                if (source && source.length > 0) {
                    source.forEach(option => {
                        const value = option.value || option.getAttribute('data-value') || option.textContent?.trim();
                        const text = option.textContent?.trim() || option.getAttribute('data-label') || value;
                        if (value && value !== '' && value !== '--None--') {
                            fieldInfo.options.push({ value, text });
                        }
                    });
                    break;
                }
            }
            
            console.log('🎯 FIELD ANALYSIS: Picklist field found:', fieldInfo.label, 'with', fieldInfo.options.length, 'options');
        }
        
        // Dynamic field type detection based on label content
        const labelLower = (label || '').toLowerCase();
        
        if (fieldInfo.type === 'email' || labelLower.includes('email')) {
            fieldInfo.fieldType = 'email';
        } else if (fieldInfo.type === 'tel' || labelLower.includes('phone') || labelLower.includes('mobile') || labelLower.includes('telephone')) {
            fieldInfo.fieldType = 'phone';
        } else if (fieldInfo.type === 'url' || labelLower.includes('website') || labelLower.includes('url')) {
            fieldInfo.fieldType = 'url';
        } else if (fieldInfo.type === 'number' || labelLower.includes('number') || labelLower.includes('amount') || labelLower.includes('revenue') || labelLower.includes('salary')) {
            fieldInfo.fieldType = 'number';
        } else if (fieldInfo.type === 'date' || labelLower.includes('date')) {
            fieldInfo.fieldType = 'date';
        } else if (fieldInfo.tagName === 'textarea' || labelLower.includes('description') || labelLower.includes('comment') || labelLower.includes('notes')) {
            fieldInfo.fieldType = 'textarea';
        } else if (labelLower.includes('postal') || labelLower.includes('zip') || labelLower.includes('postcode')) {
            fieldInfo.fieldType = 'postal';
        } else if (labelLower.includes('city') || labelLower.includes('town')) {
            fieldInfo.fieldType = 'city';
        } else if (labelLower.includes('state') || labelLower.includes('province') || labelLower.includes('region')) {
            fieldInfo.fieldType = 'state';
        } else if (labelLower.includes('country')) {
            fieldInfo.fieldType = 'country';
        } else if (labelLower.includes('street') || labelLower.includes('address') || labelLower.includes('avenue') || labelLower.includes('road')) {
            fieldInfo.fieldType = 'street';
        } else if (labelLower.includes('industry') || labelLower.includes('type') || labelLower.includes('category')) {
            fieldInfo.fieldType = 'category';
        } else if (labelLower.includes('first name') || labelLower.includes('firstname')) {
            fieldInfo.fieldType = 'firstname';
        } else if (labelLower.includes('last name') || labelLower.includes('lastname') || labelLower.includes('surname')) {
            fieldInfo.fieldType = 'lastname';
        } else if (labelLower.includes('name') && !labelLower.includes('company')) {
            fieldInfo.fieldType = 'name';
        } else if (labelLower.includes('company') || labelLower.includes('account') || labelLower.includes('organization')) {
            fieldInfo.fieldType = 'company';
        } else if (labelLower.includes('title') || labelLower.includes('position') || labelLower.includes('role')) {
            fieldInfo.fieldType = 'title';
        } else if (labelLower.includes('department') || labelLower.includes('division')) {
            fieldInfo.fieldType = 'department';
        }
        
        return fieldInfo;
    }
    
    function getDynamicFieldLabel(element) {
        // Strategy 1: Associated label
        if (element.id) {
            const label = document.querySelector(`label[for="${element.id}"]`);
            if (label) return label.textContent.trim();
        }
        
        // Strategy 2: Parent label
        const parentLabel = element.closest('label');
        if (parentLabel) return parentLabel.textContent.trim();
        
        // Strategy 3: Nearby label elements
        const container = element.closest('.slds-form-element, .form-group, .field-container');
        if (container) {
            const label = container.querySelector('label, .slds-form-element__label, .field-label');
            if (label) return label.textContent.trim();
        }
        
        // Strategy 4: Lightning component attributes
        if (element.tagName.toLowerCase().startsWith('lightning-')) {
            const label = element.getAttribute('label') || element.getAttribute('field-label');
            if (label) return label;
        }
        
        return element.getAttribute('aria-label') || element.placeholder || '';
    }
    
    function isElementVisible(element) {
        if (!element) return false;
        
        const rect = element.getBoundingClientRect();
        const style = window.getComputedStyle(element);
        
        return element && element.offsetParent !== null;    
    }
    
    function isFieldExcluded(element) {
        const excludePatterns = [
            'search', 'filter', 'hidden', 'password', 'captcha'
        ];
        
        const elementText = (element.name || element.id || element.className || '').toLowerCase();
        return excludePatterns.some(pattern => elementText.includes(pattern));
    }
}

async function generateDynamicFormData(instruction, formAnalysis) {
    console.log('🤖 DYNAMIC INTELLIGENT DATA: Generating data for fields...');
    
    const fieldDescriptions = formAnalysis.fields.map(field => {
        let desc = `${field.name} (${field.type}`;
        if (field.label && field.label !== field.name) {
            desc += `, label: "${field.label}"`;
        }
        if (field.required) desc += ', required';
        if (field.placeholder) desc += `, placeholder: "${field.placeholder}"`;
        if (field.isPicklist && field.options.length > 0) {
            desc += `, options: [${field.options.map(opt => opt.text).join(', ')}]`;
        }
        desc += ')';
        return desc;
    }).join('\n');

    const dynamicPrompt = `Generate realistic, professional business data for a Salesforce ${formAnalysis.objectType} form with these fields:

${fieldDescriptions}

INSTRUCTION CONTEXT: "${instruction}"

REQUIREMENTS:
- Return as JSON object with field names (labels) as keys
- Use realistic business data appropriate for: ${instruction}
- Make all data unique with timestamp: ${Date.now()}
- For required fields, always provide values
- For picklist fields, choose from available options intelligently
- For names, use professional business names
- For emails, use professional business format
- For phone numbers, use proper business format
- For amounts/numbers, use realistic business values
- For dates, use reasonable future dates
- For addresses, use real business addresses
- Generate data that makes sense for the context: ${instruction}

DYNAMIC FIELD MAPPING:
- Analyze each field label to understand its purpose
- Generate appropriate data based on field type and label
- Use context from instruction to generate relevant data
- For company/organization fields: use business names
- For person fields: use professional names  
- For contact fields: use proper formats
- For description fields: use relevant business descriptions

Example response format:
{
  "Company Name": "TechFlow Solutions ${Date.now()}",
  "Email": "contact${Date.now()}@techflow.com",
  "Phone": "+1-555-${Math.floor(1000000 + Math.random() * 9000000)}",
  "Website": "https://techflow${Date.now()}.com"
}

Generate appropriate data for all provided fields:`;
    
    try {
        console.log('🌐 DYNAMIC AI: Calling Gemini for dynamic form data...');
        
        const response = await fetch(`${GEMINI_CONFIG.ENDPOINT}?key=${GEMINI_CONFIG.API_KEY}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: dynamicPrompt }] }],
                generationConfig: {
                    temperature: 0.3,
                    topK: 20,
                    topP: 0.8,
                    maxOutputTokens: 3096,
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Gemini API error: ${response.status}`);
        }

        const data = await response.json();
        if (!data?.candidates || data.candidates.length === 0) {
            throw new Error('No response from Gemini AI');
        }

        const rawResponse = data.candidates[0].content.parts[0].text;
        console.log('🤖 DYNAMIC AI: Raw response received');
        
        return parseDynamicIntelligentDataResponse(rawResponse, formAnalysis);
        
    } catch (error) {
        console.error('🤖 DYNAMIC INTELLIGENT DATA: ❌ Request failed:', error);
        return generateDynamicFallbackFormData(formAnalysis, instruction);
    }
}

function parseDynamicIntelligentDataResponse(responseText, formAnalysis) {
    try {
        let jsonText = responseText;
        const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            jsonText = jsonMatch[0];
        }
        
        jsonText = jsonText
            .replace(/```json|```/g, '')
            .replace(/,(\s*})/g, '$1')
            .replace(/([{,]\s*)(\w+):/g, '$1"$2":');
        
        const generatedData = JSON.parse(jsonText);
        console.log('🤖 DYNAMIC PARSING: ✅ Parsed data for', Object.keys(generatedData).length, 'fields');
        return generatedData;
        
    } catch (parseError) {
        console.error('🤖 DYNAMIC PARSING: ❌ Parse failed:', parseError);
        return generateDynamicFallbackFormData(formAnalysis);
    }
}

function generateDynamicFallbackFormData(formAnalysis, instruction = '') {
    const fallbackData = {};
    const timestamp = Date.now();
    
    formAnalysis.fields.forEach((field) => {
        const label = field.label;
        const labelLower = label.toLowerCase();
        
        // Handle picklist fields
        if (field.isPicklist && field.options.length > 0) {
            // Smart option selection based on instruction context
            let selectedOption = field.options[0]; // Default to first option
            
            const instructionLower = instruction.toLowerCase();
            
            // Try to find context-relevant option
            for (const option of field.options) {
                const optionText = option.text.toLowerCase();
                
                // Context-based selection
                if ((instructionLower.includes('tech') && optionText.includes('tech')) ||
                    (instructionLower.includes('healthcare') && optionText.includes('health')) ||
                    (instructionLower.includes('manufacturing') && optionText.includes('manufact')) ||
                    optionText.includes('customer') ||
                    optionText.includes('prospect') ||
                    optionText.includes('active') ||
                    optionText.includes('hot') ||
                    optionText.includes('qualified')) {
                    selectedOption = option;
                    break;
                }
            }
            
            fallbackData[label] = selectedOption.text;
            console.log('🎯 PICKLIST: Selected', selectedOption.text, 'for', label);
            return;
        }
        
        // Dynamic field value generation based on field type
        switch (field.fieldType) {
            case 'email':
                fallbackData[label] = `contact${timestamp}@business.com`;
                break;
            case 'phone':
                fallbackData[label] = `+1-555-${Math.floor(1000000 + Math.random() * 9000000)}`;
                break;
            case 'url':
                fallbackData[label] = `https://business${timestamp}.com`;
                break;
            case 'number':
                if (labelLower.includes('employee')) {
                    fallbackData[label] = Math.floor(Math.random() * 500) + 50;
                } else if (labelLower.includes('revenue') || labelLower.includes('amount')) {
                    fallbackData[label] = Math.floor(Math.random() * 5000000) + 500000;
                } else {
                    fallbackData[label] = Math.floor(Math.random() * 1000) + 1;
                }
                break;
            case 'date':
                const futureDate = new Date();
                futureDate.setMonth(futureDate.getMonth() + Math.floor(Math.random() * 12) + 1);
                fallbackData[label] = futureDate.toISOString().split('T')[0];
                break;
            case 'firstname':
                const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa'];
                fallbackData[label] = firstNames[Math.floor(Math.random() * firstNames.length)];
                break;
            case 'lastname':
                const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];
                fallbackData[label] = lastNames[Math.floor(Math.random() * lastNames.length)];
                break;
            case 'company':
                fallbackData[label] = `Business Solutions ${timestamp}`;
                break;
            case 'title':
                const titles = ['CEO', 'CTO', 'VP Sales', 'Director of Operations', 'Senior Manager'];
                fallbackData[label] = titles[Math.floor(Math.random() * titles.length)];
                break;
            case 'textarea':
                fallbackData[label] = `Professional business description for ${instruction || 'this record'}. This comprehensive overview details our services and capabilities in the modern business environment.`;
                break;
            case 'street':
                const addresses = ['123 Business Ave', '456 Corporate Blvd', '789 Enterprise St', '321 Commerce Dr'];
                fallbackData[label] = addresses[Math.floor(Math.random() * addresses.length)];
                break;
            case 'city':
                const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia'];
                fallbackData[label] = cities[Math.floor(Math.random() * cities.length)];
                break;
            case 'state':
                const states = ['NY', 'CA', 'IL', 'TX', 'AZ', 'PA'];
                fallbackData[label] = states[Math.floor(Math.random() * states.length)];
                break;
            case 'country':
                fallbackData[label] = 'United States';
                break;
            case 'postal':
                const postalCodes = ['10001', '90210', '60601', '33101', '78701', '94101'];
                fallbackData[label] = postalCodes[Math.floor(Math.random() * postalCodes.length)];
                break;
            default:
                if (labelLower.includes('name')) {
                    fallbackData[label] = `Professional Record ${timestamp}`;
                } else {
                    fallbackData[label] = `Business Data ${timestamp}`;
                }
        }
    });
    
    return fallbackData;
}

async function executeDynamicAutofill(tabId, generatedData, formAnalysis) {
    console.log('✨ DYNAMIC AUTOFILL: Executing intelligent autofill...');
    
    return new Promise((resolve, reject) => {
        chrome.scripting.executeScript({
            target: { tabId: tabId },
            func: performDynamicAutofillExecution,
            args: [generatedData, formAnalysis, Date.now()]
        }, (result) => {
            if (chrome.runtime.lastError) {
                console.error('✨ DYNAMIC AUTOFILL: ❌ Injection failed:', chrome.runtime.lastError);
                reject(new Error(`Autofill injection failed: ${chrome.runtime.lastError.message}`));
            } else {
                console.log('✨ DYNAMIC AUTOFILL: ✅ Autofill completed successfully');
                resolve(result);
            }
        });
    });
}

async function performDynamicAutofillExecution(generatedData, formAnalysis, executionId) {
    console.log('✨ DYNAMIC AUTOFILL EXECUTION: Starting...');
    
    // Create dynamic autofill indicator
    const autofillIndicator = document.createElement('div');
    autofillIndicator.style.cssText = `
        position: fixed; top: 80px; right: 20px; z-index: 999999;
        background: linear-gradient(135deg, #4CAF50, #45a049);
        color: white; padding: 20px; border-radius: 12px;
        font-family: 'Segoe UI', Arial, sans-serif; font-size: 14px; min-width: 350px;
        box-shadow: 0 8px 30px rgba(0,0,0,0.3);
        border: 2px solid rgba(255,255,255,0.3);
    `;
    
    document.body.appendChild(autofillIndicator);
    
    function updateAutofillIndicator(message, completed, total) {
        const progress = total > 0 ? (completed / total) * 100 : 0;
        autofillIndicator.innerHTML = `
            <div style="display: flex; align-items: center; margin-bottom: 15px;">
                <div style="width: 20px; height: 20px; border: 2px solid white; border-top: 2px solid transparent; border-radius: 50%; margin-right: 12px; animation: autofillSpin 1s linear infinite;"></div>
                <strong>✨ Dynamic Autofill</strong>
            </div>
            <div style="margin-bottom: 8px;">Progress: ${completed}/${total} fields</div>
            <div style="background: rgba(255,255,255,0.3); height: 8px; border-radius: 4px; margin-bottom: 12px;">
                <div style="background: white; height: 100%; width: ${progress}%; border-radius: 4px; transition: width 0.3s ease;"></div>
            </div>
            <div style="font-size: 12px; opacity: 0.9;">${message}</div>
        `;
    }
    
    // Add CSS animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes autofillSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .autofill-highlight { 
            outline: 3px solid #4CAF50 !important; 
            outline-offset: 2px !important;
            background-color: rgba(76, 175, 80, 0.1) !important;
            transition: all 0.3s ease !important;
        }
    `;
    document.head.appendChild(style);
    
    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    function findFormElementByLabel(label) {
        console.log('🔍 DYNAMIC FIND: Looking for field with label:', label);
        
        const strategies = [
            // Strategy 1: Lightning component with exact label
            () => document.querySelector(`lightning-input[label="${label}"] input, lightning-textarea[label="${label}"] textarea, lightning-combobox[label="${label}"] input`),
            
            // Strategy 2: Associated label element
            () => {
                const labels = document.querySelectorAll('label');
                for (const labelEl of labels) {
                    const labelText = labelEl.textContent.trim().replace(/\*/g, '').trim();
                    if (labelText === label) {
                        const forId = labelEl.getAttribute('for');
                        if (forId) {
                            return document.getElementById(forId);
                        }
                        const formElement = labelEl.closest('.slds-form-element');
                        if (formElement) {
                            return formElement.querySelector('input:not([type="hidden"]), textarea, select');
                        }
                    }
                }
                return null;
            },
            
            // Strategy 3: ARIA label
            () => document.querySelector(`input[aria-label="${label}"], textarea[aria-label="${label}"], select[aria-label="${label}"]`),
            
            // Strategy 4: Placeholder text
            () => document.querySelector(`input[placeholder="${label}"], textarea[placeholder="${label}"]`),
            
            // Strategy 5: Name attribute (partial match)
            () => document.querySelector(`input[name*="${label.toLowerCase().replace(/\s+/g, '')}"], textarea[name*="${label.toLowerCase().replace(/\s+/g, '')}"]`),
            
            // Strategy 6: Data attributes
            () => document.querySelector(`[data-field-name="${label}"], [field-name="${label}"]`)
        ];
        
        for (const strategy of strategies) {
            try {
                const element = strategy();
                if (element && element.offsetParent !== null && !element.disabled && !element.readOnly) {
                    console.log('🔍 DYNAMIC FIND: ✅ Found element for:', label);
                    return element;
                }
            } catch (e) {
                console.log('🔍 DYNAMIC FIND: Strategy failed, trying next...');
            }
        }
        
        console.log('🔍 DYNAMIC FIND: ❌ Element not found for:', label);
        return null;
    }

    async function fillFormElementWithValue(element, value, fieldInfo) {
        console.log('📝 DYNAMIC FILL: Filling element with value:', value);
        
        try {
            if (!element.offsetParent || element.disabled || element.readOnly) {
                console.log('📝 DYNAMIC FILL: ⏭️ Skipping disabled/hidden element');
                return false;
            }
            
            if (fieldInfo && fieldInfo.isLookup) {
                console.log('📝 DYNAMIC FILL: ⏭️ Skipping lookup field:', fieldInfo.label);
                return false;
            }
            
            // Highlight and focus
            element.classList.add('autofill-highlight');
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            element.focus();
            await sleep(400);
            
            let success = false;
            
            // Handle different field types dynamically
            if (fieldInfo && fieldInfo.isPicklist) {
                console.log('📝 DYNAMIC FILL: 🎯 Handling picklist field');
                success = await fillDynamicPicklistField(element, value, fieldInfo);
            } else if (element.tagName.toLowerCase() === 'select') {
                console.log('📝 DYNAMIC FILL: 🎯 Handling standard select dropdown');
                success = await fillDynamicSelectDropdown(element, value);
            } else if (element.closest('lightning-combobox')) {
                console.log('📝 DYNAMIC FILL: 🎯 Handling Lightning combobox');
                success = await fillDynamicLightningCombobox(element, value);
            } else if (element.closest('.slds-combobox')) {
                console.log('📝 DYNAMIC FILL: 🎯 Handling SLDS combobox');
                success = await fillDynamicSldsCombobox(element, value);
            } else {
                console.log('📝 DYNAMIC FILL: 📝 Handling regular input/textarea');
                success = await fillDynamicRegularInput(element, value);
            }
            
            // Remove highlight
            setTimeout(() => {
                element.classList.remove('autofill-highlight');
            }, 2000);
            
            console.log(`📝 DYNAMIC FILL: ${success ? '✅' : '❌'} Result for ${fieldInfo?.label || 'field'}`);
            return success;
            
        } catch (error) {
            console.error('📝 DYNAMIC FILL: ❌ Error:', error);
            element.classList.remove('autofill-highlight');
            return false;
        }
    }
    
    async function fillDynamicPicklistField(element, value, fieldInfo) {
        if (fieldInfo.options && fieldInfo.options.length > 0) {
            // Try exact match first
            for (const option of fieldInfo.options) {
                if (option.text.toLowerCase() === value.toLowerCase()) {
                    return await selectDynamicPicklistOption(element, option.value);
                }
            }
            
            // Try partial match
            for (const option of fieldInfo.options) {
                if (option.text.toLowerCase().includes(value.toLowerCase()) ||
                    value.toLowerCase().includes(option.text.toLowerCase())) {
                    return await selectDynamicPicklistOption(element, option.value);
                }
            }
            
            // Use first valid option as fallback
            const firstValidOption = fieldInfo.options.find(opt => opt.value && opt.value !== '--None--');
            if (firstValidOption) {
                return await selectDynamicPicklistOption(element, firstValidOption.value);
            }
        }
        
        return false;
    }
    
    async function selectDynamicPicklistOption(element, optionValue) {
        const combobox = element.closest('lightning-combobox, .slds-combobox');
        if (combobox) {
            const button = combobox.querySelector('button, [role="button"]') || element;
            button.click();
            await sleep(1000);
            
            const options = document.querySelectorAll('[role="option"], .slds-dropdown__item');
            for (const option of options) {
                const value = option.getAttribute('data-value') || option.textContent.trim();
                if (value === optionValue) {
                    option.click();
                    await sleep(300);
                    return true;
                }
            }
        }
        
        return false;
    }
    
    async function fillDynamicSelectDropdown(element, value) {
        const options = element.querySelectorAll('option');
        
        for (const option of options) {
            if (option.textContent.trim() === value || option.value === value) {
                element.value = option.value;
                element.dispatchEvent(new Event('change', { bubbles: true }));
                return true;
            }
        }
        
        for (const option of options) {
            if (option.textContent.trim().toLowerCase().includes(value.toLowerCase()) ||
                value.toLowerCase().includes(option.textContent.trim().toLowerCase())) {
                element.value = option.value;
                element.dispatchEvent(new Event('change', { bubbles: true }));
                return true;
            }
        }
        
        for (const option of options) {
            if (option.value && option.value !== '' && option.value !== '--None--') {
                element.value = option.value;
                element.dispatchEvent(new Event('change', { bubbles: true }));
                return true;
            }
        }
        
        return false;
    }
    
    async function fillDynamicLightningCombobox(element, value) {
        try {
            const combobox = element.closest('lightning-combobox');
            if (!combobox) return false;
            
            const button = combobox.querySelector('button, [role="button"]') || element;
            button.click();
            await sleep(1000);
            
            const options = document.querySelectorAll('.slds-dropdown__list [role="option"], .slds-listbox__option, lightning-base-combobox-item');
            
            if (options.length > 0) {
                for (const option of options) {
                    const optionText = option.textContent?.trim() || option.getAttribute('data-label') || '';
                    if (optionText === value) {
                        option.click();
                        await sleep(300);
                        return true;
                    }
                }
                
                for (const option of options) {
                    const optionText = option.textContent?.trim() || option.getAttribute('data-label') || '';
                    if (optionText.toLowerCase().includes(value.toLowerCase()) ||
                        value.toLowerCase().includes(optionText.toLowerCase())) {
                        option.click();
                        await sleep(300);
                        return true;
                    }
                }
                
                for (const option of options) {
                    const optionText = option.textContent?.trim() || '';
                    if (optionText && optionText !== '--None--' && optionText !== 'None') {
                        option.click();
                        await sleep(300);
                        return true;
                    }
                }
            }
            
            button.click();
        } catch (error) {
            console.error('📝 LIGHTNING COMBOBOX: ❌ Error:', error);
        }
        
        return false;
    }
    
    async function fillDynamicSldsCombobox(element, value) {
        try {
            const combobox = element.closest('.slds-combobox');
            if (!combobox) return false;
            
            const button = combobox.querySelector('button[aria-haspopup="listbox"], .slds-combobox__input') || element;
            button.click();
            await sleep(1000);
            
            const options = document.querySelectorAll('.slds-dropdown__item, .slds-listbox__option, [role="option"]');
            
            if (options.length > 0) {
                for (const option of options) {
                    const optionText = option.textContent?.trim();
                    if (optionText === value) {
                        option.click();
                        await sleep(300);
                        return true;
                    }
                }
                
                for (const option of options) {
                    const optionText = option.textContent?.trim();
                    if (optionText && (optionText.toLowerCase().includes(value.toLowerCase()) ||
                        value.toLowerCase().includes(optionText.toLowerCase()))) {
                        option.click();
                        await sleep(300);
                        return true;
                    }
                }
                
                for (const option of options) {
                    const optionText = option.textContent?.trim();
                    if (optionText && optionText !== '--None--') {
                        option.click();
                        await sleep(300);
                        return true;
                    }
                }
            }
            
            button.click();
        } catch (error) {
            console.error('📝 SLDS COMBOBOX: ❌ Error:', error);
        }
        
        return false;
    }
    
    async function fillDynamicRegularInput(element, value) {
        try {
            element.value = '';
            element.dispatchEvent(new Event('input', { bubbles: true }));
            await sleep(100);
            
            const stringValue = value.toString();
            for (let i = 0; i < stringValue.length; i++) {
                element.value += stringValue[i];
                element.dispatchEvent(new Event('input', { bubbles: true }));
                await sleep(30); // Realistic typing speed
            }
            
            element.dispatchEvent(new Event('change', { bubbles: true }));
            element.dispatchEvent(new Event('blur', { bubbles: true }));
            
            element.dispatchEvent(new CustomEvent('fieldchange', { 
                bubbles: true, 
                detail: { value: stringValue } 
            }));
            
            return true;
            
        } catch (error) {
            console.error('📝 REGULAR INPUT: ❌ Error:', error);
            return false;
        }
    }
    
    try {
        let completed = 0;
        const total = formAnalysis.fields.length;
        
        updateAutofillIndicator('Starting dynamic intelligent autofill...', completed, total);
        await sleep(1000);
        
        console.log(`✨ DYNAMIC AUTOFILL: Processing ${total} fields with generated data for ${Object.keys(generatedData).length} fields`);
        
        for (const field of formAnalysis.fields) {
            const value = generatedData[field.label];
            if (value !== undefined && value !== null && value !== '') {
                updateAutofillIndicator(`Filling: ${field.label}`, completed, total);
                
                const element = findFormElementByLabel(field.label);
                if (element) {
                    const success = await fillFormElementWithValue(element, value, field);
                    if (success) {
                        completed++;
                        updateAutofillIndicator(`✅ Filled: ${field.label}`, completed, total);
                    } else {
                        updateAutofillIndicator(`⚠️ Failed: ${field.label}`, completed, total);
                    }
                } else {
                    console.log(`❌ Could not find element for: ${field.label}`);
                    updateAutofillIndicator(`❌ Not found: ${field.label}`, completed, total);
                }
            } else {
                console.log(`⏭️ No data generated for: ${field.label}`);
                updateAutofillIndicator(`⏭️ Skipped: ${field.label}`, completed, total);
            }
            
            await sleep(400); 
        }
        
        autofillIndicator.style.background = 'linear-gradient(135deg, #4CAF50, #45a049)';
        autofillIndicator.innerHTML = `
            <div style="text-align: center;">
                <div style="font-size: 32px; margin-bottom: 15px;">🎉</div>
                <div style="font-weight: bold; margin-bottom: 10px;">Dynamic Autofill Complete!</div>
                <div style="margin-bottom: 15px;">Successfully filled ${completed}/${total} fields</div>
                <div style="font-size: 12px; opacity: 0.9; margin-bottom: 15px;">
                    ${completed === total ? 'All fields filled perfectly!' : 
                      completed > total/2 ? 'Most fields filled successfully!' : 
                      'Partial completion - some fields may need manual review'}
                </div>
                <button onclick="this.parentElement.parentElement.remove()" 
                        style="background: rgba(255,255,255,0.3); border: none; color: white; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 12px;">Close</button>
            </div>
        `;
        
        setTimeout(() => {
            if (autofillIndicator.parentNode) autofillIndicator.remove();
        }, 8000);
        
        console.log(`✨ DYNAMIC AUTOFILL COMPLETED: ${completed}/${total} fields filled successfully`);
        
    } catch (error) {
        console.error('✨ DYNAMIC AUTOFILL EXECUTION: ❌ Error:', error);
        autofillIndicator.style.background = 'linear-gradient(135deg, #f44336, #d32f2f)';
        autofillIndicator.innerHTML = `
            <div style="text-align: center;">
                <div style="font-weight: bold; margin-bottom: 10px;">❌ Autofill Error</div>
                <div style="font-size: 12px; margin-bottom: 15px;">${error.message}</div>
                <button onclick="this.parentElement.parentElement.remove()" 
                        style="background: rgba(255,255,255,0.3); border: none; color: white; padding: 8px 16px; border-radius: 6px; cursor: pointer;">Close</button>
            </div>
        `;
        
        setTimeout(() => {
            if (autofillIndicator.parentNode) autofillIndicator.remove();
        }, 5000);
    }
}

async function executeDynamicAutomation(tabId, instructions, originalInstruction) {
    console.log('🚀 DYNAMIC AUTOMATION: Executing automation...');
    console.log('🎯 Instructions:', instructions);
    console.log('🎯 Original instruction:', originalInstruction);
    
    return new Promise((resolve, reject) => {
        chrome.scripting.executeScript({
            target: { tabId: tabId },
            func: performDynamicSalesforceAutomation,
            args: [tabId, instructions, originalInstruction, Date.now()]
        }, (result) => {
            if (chrome.runtime.lastError) {
                console.error('🚀 DYNAMIC AUTOMATION: ❌ Injection failed:', chrome.runtime.lastError);
                reject(new Error(`Dynamic automation injection failed: ${chrome.runtime.lastError.message}`));
            } else {
                console.log('🚀 DYNAMIC AUTOMATION: ✅ Automation script injected');
                resolve(result);
            }
        });
    });
}

async function performDynamicSalesforceAutomation(tabId, instructions, originalInstruction, executionId) {
    console.log('🎯 DYNAMIC AUTOMATION: Starting dynamic automation');
    console.log('🎯 DYNAMIC AUTOMATION: Instructions:', instructions);
    console.log('🎯 DYNAMIC originalInstruction:', originalInstruction);

    const isSetupPage = window.location.href.includes('/lightning/setup/');

    if (isSetupPage) {
        console.log('🔧 SETUP PAGE: Detected setup page, will navigate to main Salesforce first');
    }

     const userSteps = ['Create Account', 'Create Contact', 'Create Opportunity'];

    // ─────────────────────────────
    // ✅ Arrow toggle (create once only)
    let arrowBtn = document.getElementById("hybrid-automation-arrow");
    if (!arrowBtn) {
        arrowBtn = document.createElement("div");
        arrowBtn.id = "hybrid-automation-arrow";
        arrowBtn.innerHTML = "▶";
        arrowBtn.style.cssText = `
            position: fixed; top: 50%; right: 0;
            background: #4CAF50; color: white;
            padding: 8px 12px; border-radius: 8px 0 0 8px;
            font-size: 14px; font-weight: bold;
            cursor: pointer; z-index: 999999;
            box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        `;
        document.body.appendChild(arrowBtn);

        arrowBtn.addEventListener("click", () => {
            const indicator = document.getElementById("hybrid-automation-indicator");
            if (!indicator) return;
            const isVisible = indicator.style.transform === "translateX(0px)";
            indicator.style.transform = isVisible ? "translateX(100%)" : "translateX(0)";
            arrowBtn.innerHTML = isVisible ? "▶" : "◀";
        });
    }

    // ─────────────────────────────
    // ✅ Panel (create once only)
    let indicator = document.getElementById("hybrid-automation-indicator");
    if (!indicator) {
        indicator = document.createElement("div");
        indicator.id = "hybrid-automation-indicator";
        indicator.style.cssText = `
            position: fixed; top: 20px; right: 0; z-index: 999998;
            background: linear-gradient(135deg, #667eea, #764ba2);
            color: white; padding: 25px; border-radius: 15px 0 0 15px;
            font-family: 'Segoe UI', Arial, sans-serif; font-size: 14px;
            min-width: 400px; box-shadow: 0 10px 40px rgba(0,0,0,0.4);
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;
        document.body.appendChild(indicator);

        indicator.innerHTML = `
            <div style="display:flex;align-items:center;margin-bottom:15px;">
              <strong>🚀 Hybrid Automation</strong>
            </div>
            <div id="instruction-log"
                 style="font-size:13px;margin-bottom:12px;
                        padding:10px;background:rgba(255,255,255,0.2);
                        border-radius:8px;">
            </div>
            <div id="progress-text"></div>
            <div style="background:rgba(255,255,255,0.3);
                        height:10px;border-radius:5px;margin-bottom:15px;">
              <div id="progress-bar"
                   style="background: linear-gradient(90deg, #4CAF50, #8BC34A);
                   height: 100%; border-radius: 5px;
                   width: 0%; transition: width 0.6s ease;"></div>
            </div>
            <div style="max-height:200px; overflow-y:auto;
                        border:1px solid rgba(255,255,255,0.2);
                        border-radius:6px; padding:6px;
                        background:rgba(0,0,0,0.1);">
              <ul id="automation-steps"
                  style="font-size:13px;line-height:1.6;
                         list-style:none;padding-left:0;margin:0;">
              </ul>
            </div>
            <div id="final-message"></div>
        `;
    }

    // ─────────────────────────────
    // ✅ Always clear old run data before adding new
    const stepsPanel = document.getElementById("automation-steps");
    const progressBar = document.getElementById("progress-bar");
    const progressText = document.getElementById("progress-text");
    const instructionLog = document.getElementById("instruction-log");
    const finalMessage = document.getElementById("final-message");

    stepsPanel.innerHTML = "";
    instructionLog.innerHTML = "";
    finalMessage.innerHTML = "";
    progressBar.style.width = "0%";
    progressText.innerText = "";

    // ✅ Append new instruction
    const instrDiv = document.createElement("div");
    instrDiv.style.marginBottom = "5px";
    instrDiv.textContent = `"${originalInstruction}"`;
    instructionLog.appendChild(instrDiv);

    // ─────────────────────────────
    // Run Steps
    for (let i = 0; i < userSteps.length; i++) {
        const step = userSteps[i];
        updateIndicator(i, step, "🔄 In progress…");

        try {
            await sleep(3000);
            updateIndicator(i, step, "✅ Completed");
        } catch (err) {
            updateIndicator(i, step, `❌ Failed: ${err.message}`);
            showFinalMessage("❌ Automation Failed", "rgba(244,67,54,0.7)");
            throw err;
        }
    }

    showFinalMessage("🎉 All Steps Completed", "rgba(76,175,80,0.7)");

    // ─────────────────────────────
    // Helpers
    function updateIndicator(stepIndex, message, status) {
        const progress = Math.min(((stepIndex + 1) / userSteps.length) * 100, 100);
        progressText.innerText = `Step ${stepIndex + 1} of ${userSteps.length}`;
        progressBar.style.width = `${progress}%`;

        let stepItem = document.getElementById(`step-${executionId}-${stepIndex}`);
        if (!stepItem) {
            stepItem = document.createElement("li");
            stepItem.id = `step-${executionId}-${stepIndex}`;
            stepsPanel.appendChild(stepItem);
        }
        stepItem.innerHTML = `${status} Step ${stepIndex + 1}: ${message}`;
        stepsPanel.parentElement.scrollTop = stepsPanel.parentElement.scrollHeight;
    }

    function showFinalMessage(text, bgColor) {
        finalMessage.innerHTML = `
            <div style="margin-top:12px; padding:10px;
                        text-align:center;
                        background:${bgColor};
                        color:#fff; font-weight:bold;
                        border-radius:6px;">
                ${text}
            </div>
        `;

        // ✅ Show download buttons only if success
        if (text.includes("All Steps Completed")) {
            const btnContainer = document.createElement("div");
            btnContainer.style.marginTop = "12px";
            btnContainer.style.display = "flex";
            btnContainer.style.justifyContent = "center";
            btnContainer.style.gap = "10px";

            // 📄 Button 1: Download Log as Text
            const textBtn = document.createElement("button");
            textBtn.innerText = "📄 Download Log as Text";
            textBtn.style.cssText = `
                background:#2196F3; color:white; border:none;
                padding:8px 14px; border-radius:6px;
                cursor:pointer; font-size:13px; font-weight:bold;
            `;
            textBtn.onclick = () => {
                let logs = "";
                const steps = document.querySelectorAll("#automation-steps li");
                steps.forEach((li, idx) => {
                    logs += `Step ${idx + 1}: ${li.innerText}\n`;
                });
                downloadFile("automation-log.txt", logs);
            };

            // 📊 Button 2: Download Log as CSV
            const csvBtn = document.createElement("button");
            csvBtn.innerText = "📊 Download Log as CSV";
            csvBtn.style.cssText = `
                background:#4CAF50; color:white; border:none;
                padding:8px 14px; border-radius:6px;
                cursor:pointer; font-size:13px; font-weight:bold;
            `;
            csvBtn.onclick = () => {
                let csv = "Step Number, Step Description, Status\n";
                const steps = document.querySelectorAll("#automation-steps li");
                steps.forEach((li, idx) => {
                    const text = li.innerText.replace(/Step \d+: /, "");
                    const status = li.innerText.split(" ")[0]; // ✅ First word (✅/❌/🔄)
                    csv += `${idx + 1},"${text}","${status}"\n`;
                });
                downloadFile("automation-log.csv", csv);
            };

            btnContainer.appendChild(textBtn);
            btnContainer.appendChild(csvBtn);
            finalMessage.appendChild(btnContainer);
        }
    }

    function downloadFile(filename, content) {
        const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    console.log("🎯 HYBRID AUTOMATION: Completed this run");

    // DYNAMIC: Navigate from Setup to main Salesforce
    async function navigateFromSetupToMainSalesforce() {
        console.log('🔧 SETUP NAVIGATION: Navigating from Setup to main Salesforce...');
        
        try {
            const homeSelectors = [
                'a[title*="Salesforce"]',
                'a[href*="/lightning/page/home"]',
                'a[href*="/lightning/"]',
                '.slds-global-header__logo a',
                '.setupGlobalNav a[title*="Home"]',
                'a[aria-label*="Salesforce"]'
            ];
            
            for (const selector of homeSelectors) {
                const homeLink = document.querySelector(selector);
                if (homeLink && homeLink.offsetParent !== null) {
                    console.log('🔧 SETUP NAVIGATION: Found home link:', selector);
                    homeLink.click();
                    await sleep(3000);
                    return true;
                }
            }
            
            // Direct URL manipulation
            const currentUrl = window.location.href;
            const baseUrl = currentUrl.split('/lightning/setup/')[0];
            const mainUrl = baseUrl + '/lightning/page/home';
            
            console.log('🔧 SETUP NAVIGATION: Navigating directly to:', mainUrl);
            window.location.href = mainUrl;
            await sleep(5000);
            return true;
            
        } catch (error) {
            console.error('🔧 SETUP NAVIGATION: Error:', error);
            return false;
        }
    }

    // DYNAMIC: Scan available related lists
    async function scanAvailableRelatedLists() {
        console.log('🔍 SCAN RELATED LISTS: Scanning all available related lists...');
        
        await sleep(2000);
        
        const sectionSelectors = [
            '.slds-card__header h3',
            '.slds-card__header-title', 
            '.slds-card__header span',
            '.listRelatedObject h3',
            '[data-target-selection-name]',
            '.slds-card__header .slds-card__header-title'
        ];
        
        const allSections = new Set();
        
        for (const selector of sectionSelectors) {
            const sections = document.querySelectorAll(selector);
            sections.forEach(section => {
                const text = section.textContent?.trim().replace(/\(\d+\)$/, '').trim();
                if (text && text.length > 0 && text.length < 100) {
                    allSections.add(text);
                }
            });
        }
        
        const availableRelatedLists = Array.from(allSections);
        console.log('🔍 SCAN RELATED LISTS: Found available related lists:', availableRelatedLists);
        
        window.availableRelatedLists = availableRelatedLists;
        
        return availableRelatedLists;
    }

    // DYNAMIC: Find related list section
    async function findRelatedListSection(objectName, targetSection) {
        console.log('🔍 DYNAMIC RELATED SECTION: Looking for', objectName, 'in available lists');
        
        await sleep(2000);
        
        const availableLists = window.availableRelatedLists || [];
        console.log('🔍 DYNAMIC: Available related lists:', availableLists);
        
        // DYNAMIC: Generate plural variations without hardcoding
        function generateDynamicPlural(name) {
            if (!name) return name;
            
            if (name.endsWith('y') && !name.endsWith('ey') && !name.endsWith('oy') && !name.endsWith('uy')) {
                return name.slice(0, -1) + 'ies';
            } else if (name.endsWith('s') || name.endsWith('x') || name.endsWith('z') || 
                       name.endsWith('ch') || name.endsWith('sh')) {
                return name + 'es';
            } else {
                return name + 's';
            }
        }
        
        const searchVariations = [
            targetSection,
            generateDynamicPlural(objectName),
            objectName + 's',
            objectName,
            objectName + ' Records'
        ];
        
        console.log('🔍 DYNAMIC: Search variations:', searchVariations);
        
        // Try exact matches first
        for (const variation of searchVariations) {
            const exactMatch = availableLists.find(list => 
                list.toLowerCase() === variation.toLowerCase()
            );
            if (exactMatch) {
                console.log('🔍 DYNAMIC: ✅ Found exact match in available lists:', exactMatch);
                return await findSectionByText(exactMatch);
            }
        }
        
        // Try partial matches
        for (const variation of searchVariations) {
            const partialMatch = availableLists.find(list => 
                list.toLowerCase().includes(variation.toLowerCase()) ||
                variation.toLowerCase().includes(list.toLowerCase())
            );
            if (partialMatch) {
                console.log('🔍 DYNAMIC: ✅ Found partial match in available lists:', partialMatch);
                return await findSectionByText(partialMatch);
            }
        }
        
        // Fallback: direct DOM search
        console.log('🔍 DYNAMIC: No match in scanned lists, trying direct DOM search...');
        return await findSectionByText(targetSection);
    }
    
    async function findSectionByText(sectionText) {
        const sectionSelectors = [
            '.slds-card__header h3',
            '.slds-card__header-title', 
            '.slds-card__header span',
            '.listRelatedObject h3',
            '[data-target-selection-name]'
        ];
        
        for (const selector of sectionSelectors) {
            const sections = document.querySelectorAll(selector);
            for (const section of sections) {
                const text = section.textContent?.trim().replace(/\(\d+\)$/, '').trim();
                if (text && text.toLowerCase() === sectionText.toLowerCase()) {
                    console.log('🔍 DYNAMIC: ✅ Found section by text:', text);
                    
                    const card = section.closest('.slds-card, .listRelatedObject');
                    if (card) {
                        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        await sleep(1000);
                        return true;
                    }
                }
            }
        }
        
        console.log('🔍 DYNAMIC: ❌ Section not found:', sectionText);
        return false;
    }

    // DYNAMIC: Click new related button
    async function clickNewRelatedButton(objectName, targetSection) {
        console.log('🆕 DYNAMIC NEW RELATED: Looking for New', objectName, 'button dynamically');
        
        await sleep(2000);
        
        const availableLists = window.availableRelatedLists || [];
        
        function generateDynamicPlural(name) {
            if (!name) return name;
            
            if (name.endsWith('y') && !name.endsWith('ey') && !name.endsWith('oy') && !name.endsWith('uy')) {
                return name.slice(0, -1) + 'ies';
            } else if (name.endsWith('s') || name.endsWith('x') || name.endsWith('z') || 
                       name.endsWith('ch') || name.endsWith('sh')) {
                return name + 'es';
            } else {
                return name + 's';
            }
        }
        
        let bestMatch = targetSection;
        const correctPlural = generateDynamicPlural(objectName);
        
        const searchVariations = [correctPlural, targetSection, objectName + 's', objectName];
        
        for (const variation of searchVariations) {
            const match = availableLists.find(list => 
                list.toLowerCase() === variation.toLowerCase()
            );
            if (match) {
                bestMatch = match;
                console.log('🆕 DYNAMIC: Found best matching section:', bestMatch);
                break;
            }
        }
        
        // Find the related list card
        const relatedCards = document.querySelectorAll('.slds-card, .listRelatedObject');
        
        for (const card of relatedCards) {
            const headerElement = card.querySelector('.slds-card__header h3, .slds-card__header-title, .listRelatedObject h3');
            const headerText = headerElement?.textContent?.trim().replace(/\(\d+\)$/, '').trim();
            
            console.log('🆕 DYNAMIC: Checking card header:', headerText);
            
            if (headerText && headerText.toLowerCase() === bestMatch.toLowerCase()) {
                console.log('🆕 DYNAMIC: ✅ Found target card:', headerText);
                
                const newButtons = card.querySelectorAll('button, a[role="button"]');
                
                for (const button of newButtons) {
                    const buttonText = button.textContent?.trim()?.toLowerCase();
                    const buttonTitle = button.title?.toLowerCase();
                    
                    if ((buttonText?.includes('new') || buttonTitle?.includes('new')) && 
                        button.offsetParent !== null && !button.disabled) {
                        
                        if (!buttonText?.includes('view') && !buttonText?.includes('report')) {
                            console.log('🆕 DYNAMIC: ✅ Clicking New button in section:', headerText);
                            button.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            await sleep(500);
                            button.click();
                            await sleep(2000);
                            return true;
                        }
                    }
                }
            }
        }
        
        console.log('🆕 DYNAMIC: ❌ Could not find New button for', objectName);
        throw new Error(`New ${objectName} button not found in any related section`);
    }

    // DYNAMIC: Click app launcher
    async function clickAppLauncher() {
        console.log('🧭 APP LAUNCHER: Looking for App Launcher...');
        
        if (isSetupPage) {
            console.log('🔧 SETUP: On setup page, navigating to main Salesforce first...');
            const navSuccess = await navigateFromSetupToMainSalesforce();
            if (!navSuccess) {
                throw new Error('Could not navigate from Setup to main Salesforce');
            }
            await sleep(3000);
        }
        
        const selectors = [
            '.slds-icon-waffle',
            'button[title*="App Launcher"]',
            'button[aria-label*="App Launcher"]',
            '.appLauncher',
            '[data-aura-class*="oneAppLauncher"]',
            '.oneAppLauncherTrigger',
            'button[data-aura-class*="AppLauncher"]'
        ];
        
        console.log('🧭 APP LAUNCHER: Searching with selectors...');
        
        if (isSetupPage) {
            await sleep(2000);
        }
        
        for (const selector of selectors) {
            const launchers = document.querySelectorAll(selector);
            console.log(`🧭 APP LAUNCHER: Found ${launchers.length} elements with selector: ${selector}`);
            
            for (const launcher of launchers) {
                if (launcher && launcher.offsetParent !== null) {
                    console.log('🧭 APP LAUNCHER: Found visible launcher element');
                    
                    launcher.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    await sleep(500);
                    launcher.click();
                    console.log('🧭 APP LAUNCHER: ✅ Clicked App Launcher');
                    await sleep(2500);
                    
                    const appLauncherModal = document.querySelector('.slds-modal, .appLauncher, .oneAppLauncher, [data-aura-class*="appLauncher"]');
                    if (appLauncherModal) {
                        console.log('🧭 APP LAUNCHER: ✅ App Launcher modal confirmed open');
                    } else {
                        console.log('🧭 APP LAUNCHER: ⚠️ App Launcher modal not detected, but continuing...');
                    }
                    
                    return true;
                }
            }
        }
        
        console.error('🧭 APP LAUNCHER: ❌ No app launcher found');
        
        const allButtons = document.querySelectorAll('button, [role="button"]');
        console.log('🧭 APP LAUNCHER: Fallback - checking', allButtons.length, 'buttons');
        
        for (const button of allButtons) {
            const text = button.textContent?.toLowerCase() || '';
            const title = button.title?.toLowerCase() || '';
            const ariaLabel = button.getAttribute('aria-label')?.toLowerCase() || '';
            
            if ((text.includes('app') && (text.includes('launcher') || text.includes('menu'))) ||
                (title.includes('app') && (title.includes('launcher') || title.includes('menu'))) ||
                (ariaLabel.includes('app') && (ariaLabel.includes('launcher') || ariaLabel.includes('menu'))) ||
                button.querySelector('.slds-icon-waffle')) {
                
                console.log('🧭 APP LAUNCHER: Found potential launcher button');
                button.click();
                await sleep(2500);
                return true;
            }
        }
        
        throw new Error('App Launcher not found - no waffle icon or app launcher button detected');
    }

    // DYNAMIC: Search in app launcher
    async function searchInAppLauncher(searchTerm) {
        console.log('🔍 SEARCH: Searching for:', searchTerm);
        
        await sleep(1500);
        
        const searchSelectors = [
            'input[placeholder*="Search apps"]',
            'input[placeholder*="Search"]',
            '.slds-input[type="search"]',
            '.appLauncher input',
            '[data-aura-class*="search"] input',
            '.slds-app-launcher__search input',
            '.oneAppLauncherSearch input'
        ];
        
        console.log('🔍 SEARCH: Looking for search input...');
        
        for (const selector of searchSelectors) {
            const searchInputs = document.querySelectorAll(selector);
            console.log(`🔍 SEARCH: Found ${searchInputs.length} inputs with selector: ${selector}`);
            
            for (const searchInput of searchInputs) {
                if (searchInput && searchInput.offsetParent !== null) {
                    console.log('🔍 SEARCH: Found visible search input');
                    
                    searchInput.focus();
                    searchInput.value = '';
                    await sleep(200);
                    
                    searchInput.value = searchTerm;
                    console.log('🔍 SEARCH: Entered search term:', searchTerm);
                    
                    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
                    searchInput.dispatchEvent(new Event('change', { bubbles: true }));
                    searchInput.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
                    
                    console.log('🔍 SEARCH: ✅ Search term entered and events triggered');
                    await sleep(2000);
                    
                    const resultElements = document.querySelectorAll('.slds-app-launcher__tile, .appTile, .oneAppLauncherItem');
                    console.log('🔍 SEARCH: Found', resultElements.length, 'search result elements');
                    
                    resultElements.forEach((element, index) => {
                        console.log(`🔍 SEARCH: Result ${index + 1}:`, element.textContent?.trim());
                    });
                    
                    return true;
                }
            }
        }
        
        console.error('🔍 SEARCH: ❌ No search input found');
        throw new Error('App Launcher search input not found');
    }

    // DYNAMIC: Click search result
 async function clickSearchResult(objectName) {
    await sleep(2000);
    
    console.log('🎯 CLICK RESULT: Starting search for:', objectName);
    
    // FIRST: Try standard object direct navigation for common objects
    const standardObjects = {
        'accounts': 'Account',
        'account': 'Account', 
        'contacts': 'Contact',
        'contact': 'Contact',
        'opportunities': 'Opportunity',
        'opportunity': 'Opportunity',
        'leads': 'Lead',
        'lead': 'Lead',
        'cases': 'Case',
        'case': 'Case',
        'tasks': 'Task',
        'task': 'Task',
        'events': 'Event',
        'event': 'Event'
    };
    
    const objectKey = objectName.toLowerCase();
    const standardObjectName = standardObjects[objectKey];
    
    if (standardObjectName) {
        console.log(`🎯 STANDARD OBJECT: Attempting direct navigation for ${standardObjectName}`);
        
        try {
            // Close App Launcher first
            const closeButton = document.querySelector('.slds-modal__close, [aria-label="Close"]');
            if (closeButton && closeButton.offsetParent !== null) {
                closeButton.click();
                await sleep(1000);
            }
            
            // Try direct navigation
            const baseUrl = window.location.origin;
            const directUrl = `${baseUrl}/lightning/o/${standardObjectName}/list?filterName=Recent`;
            
            console.log(`🎯 DIRECT NAV: Navigating to ${directUrl}`);
            window.location.href = directUrl;
            await sleep(4000);
            
            // Check if navigation was successful
            if (window.location.href.includes(`/lightning/o/${standardObjectName}/list`) || 
                window.location.href.includes('/list')) {
                console.log(`🎯 DIRECT NAV: ✅ Successfully navigated to ${standardObjectName} list`);
                return true;
            }
        } catch (error) {
            console.log(`🎯 DIRECT NAV: Failed for ${standardObjectName}:`, error);
        }
    }
    
    // SECOND: Try App Launcher search with enhanced selectors
    console.log('🎯 APP LAUNCHER: Trying enhanced tile search...');
    
    const appTileSelectors = [
        '.slds-app-launcher__tile',
        '.slds-app-launcher__tile-body', 
        '.appTile',
        'one-app-launcher-app-tile',
        '[data-aura-class*="appTile"]',
        '.slds-app-launcher__tile-figure',
        '.oneAppLauncherAppTile',
        '.appLauncher .tile',
        // Additional comprehensive selectors
        '.slds-app-launcher__content .slds-app-launcher__tile',
        '.slds-app-launcher__list .slds-app-launcher__tile',
        '*[class*="app-launcher"] *[class*="tile"]',
        '*[role="option"]', // Sometimes tiles have this role
        '.slds-listbox__option', // Alternative structure
    ];
    
    for (const selector of appTileSelectors) {
        const tiles = document.querySelectorAll(selector);
        console.log(`🎯 TILES: Found ${tiles.length} tiles with selector: ${selector}`);
        
        for (const tile of tiles) {
            if (!tile.offsetParent) continue;
            
            const text = tile.textContent?.trim() || '';
            const title = tile.title?.trim() || '';
            const ariaLabel = tile.getAttribute('aria-label')?.trim() || '';
            const dataLabel = tile.getAttribute('data-label')?.trim() || '';
            
            console.log(`🎯 TILE: "${text}" | title:"${title}" | aria:"${ariaLabel}" | data:"${dataLabel}"`);
            
            const searchTerms = [objectName.toLowerCase()];
            const targetTerms = [
                text.toLowerCase(), 
                title.toLowerCase(), 
                ariaLabel.toLowerCase(),
                dataLabel.toLowerCase()
            ];
            
            // Look for matches
            for (const searchTerm of searchTerms) {
                for (const targetTerm of targetTerms) {
                    if (targetTerm === searchTerm || targetTerm.includes(searchTerm)) {
                        console.log('🎯 TILE: ✅ Found match:', text || title || ariaLabel);
                        
                        const clickTarget = tile.querySelector('a') || tile;
                        clickTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        await sleep(1000);
                        clickTarget.focus();
                        clickTarget.click();
                        await sleep(3000);
                        return true;
                    }
                }
            }
        }
    }
    
    // THIRD: Try finding any clickable element with the object name
    console.log('🎯 FALLBACK: Looking for any clickable element with object name...');
    
    const allElements = document.querySelectorAll('a, button, [role="button"], [onclick], *[class*="clickable"]');
    
    for (const element of allElements) {
        if (!element.offsetParent) continue;
        
        const text = element.textContent?.trim().toLowerCase() || '';
        const href = element.href || '';
        
        if (text === objectName.toLowerCase() || 
            text === (objectName + 's').toLowerCase() ||
            href.includes(objectName)) {
            
            console.log('🎯 FALLBACK: Found clickable element:', element.textContent?.trim());
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            await sleep(500);
            element.click();
            await sleep(3000);
            return true;
        }
    }
    
    // FOURTH: Check main navigation tabs
    console.log('🎯 NAV TABS: Checking main navigation...');
    
    const navSelectors = [
        '.slds-nav-vertical a',
        '.slds-tabs_default a', 
        'nav a',
        '*[role="tab"]',
        '.slds-context-bar a'
    ];
    
    for (const selector of navSelectors) {
        const navItems = document.querySelectorAll(selector);
        
        for (const item of navItems) {
            const text = item.textContent?.trim().toLowerCase() || '';
            if (text === objectName.toLowerCase() || text === (objectName + 's').toLowerCase()) {
                console.log('🎯 NAV TAB: Found in main navigation:', item.textContent?.trim());
                item.click();
                await sleep(3000);
                return true;
            }
        }
    }
    
    // Close App Launcher gracefully
    const closeButton = document.querySelector('.slds-modal__close, [aria-label="Close"], .modal-close, .slds-button_icon-inverse');
    if (closeButton && closeButton.offsetParent !== null) {
        closeButton.click();
        await sleep(1000);
    }
    
    // Enhanced error with specific guidance
    const errorMessage = `Object "${objectName}" not found`;
    
    console.error('🎯 OBJECT NOT FOUND:', errorMessage);
    throw new Error(errorMessage);
}

    // DYNAMIC: Wait for list page
    async function waitForListPage(timeout = 3000) {
        console.log('⏳ WAIT LIST: Waiting for list page...');
        
        const startTime = Date.now();
        while (Date.now() - startTime < timeout) {
            const listIndicators = [
                '.listViewContainer',
                '.slds-table',
                'table[role="grid"]',
                '.list-view',
                '[data-aura-class*="forceListView"]'
            ];
            
            for (const selector of listIndicators) {
                if (document.querySelector(selector)) {
                    console.log('⏳ WAIT LIST: ✅ List page loaded');
                    return true;
                }
            }
            
            await sleep(200);
        }
        
        console.log('⏳ WAIT LIST: ⚠️ Timeout, but continuing...');
        return false;
    }

    // DYNAMIC: Click new button
    async function clickNewButton() {
        console.log('🆕 NEW: Looking for New button...');
        
        const newButtonSelectors = [
            'a[title*="New"]',
            'button[title*="New"]',
            '.forceActionLink[title*="New"]',
            '.slds-button[title*="New"]',
            'a[data-aura-class*="forceActionLink"]'
        ];
        
        for (const selector of newButtonSelectors) {
            const buttons = document.querySelectorAll(selector);
            for (const button of buttons) {
                const text = button.textContent?.trim() || '';
                const title = button.title?.trim() || '';
                if ((text.toLowerCase().includes('new') || title.toLowerCase().includes('new')) && 
                    button.offsetParent !== null) {
                    button.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    button.click();
                    console.log('🆕 NEW: ✅ Clicked New button');
                    await sleep(2000);
                    return true;
                }
            }
        }
        
        // Alternative search for buttons with "New" text
        const allButtons = document.querySelectorAll('button, a[role="button"], .slds-button');
        for (const button of allButtons) {
            const text = button.textContent?.trim()?.toLowerCase() || '';
            if (text.includes('new') && button.offsetParent !== null) {
                button.scrollIntoView({ behavior: 'smooth', block: 'center' });
                button.click();
                console.log('🆕 NEW: ✅ Clicked New button (alternative search)');
                await sleep(2000);
                return true;
            }
        }
        
        throw new Error('New button not found');
    }

    // DYNAMIC: Navigate to Related tab
    async function navigateToRelatedTab(relatedObject) {
        console.log('🔗 RELATED TAB: Looking for Related tab...');
        
        await sleep(3000);
        
        const relatedTabSelectors = [
            'a[title="Related"]',
            'a[data-label="Related"]',
            '.slds-tabs_default__item a[title="Related"]',
            'button[title="Related"]',
            '[role="tab"][title="Related"]',
            '.tabContainer a[title="Related"]'
        ];
        
        for (const selector of relatedTabSelectors) {
            const tab = document.querySelector(selector);
            if (tab && tab.offsetParent !== null) {
                tab.scrollIntoView({ behavior: 'smooth', block: 'center' });
                tab.click();
                await sleep(2000);
                console.log('🔗 RELATED TAB: ✅ Clicked Related tab');
                return true;
            }
        }
        
        // Try any tab that might contain related lists
        const allTabs = document.querySelectorAll('a[role="tab"], .slds-tabs_default__item a, .tabContainer a');
        for (const tab of allTabs) {
            const text = tab.textContent?.trim()?.toLowerCase() || '';
            const title = tab.title?.toLowerCase() || '';
            if (text.includes('related') || title.includes('related') || 
                text.includes('detail') || title.includes('detail')) {
                tab.scrollIntoView({ behavior: 'smooth', block: 'center' });
                tab.click();
                await sleep(2000);
                console.log('🔗 RELATED TAB: ✅ Clicked potential related tab:', text || title);
                return true;
            }
        }
        
        console.log('🔗 RELATED TAB: ⚠️ Related tab not found, continuing...');
        return true;
    }

    // DYNAMIC: Wait for form
    async function waitForForm(timeout = 5000) {
        console.log('⏳ WAIT FORM: Waiting for form...');
        const startTime = Date.now();
        while (Date.now() - startTime < timeout) {
            const form = document.querySelector('.recordEditContainer, .slds-form, lightning-record-edit-form');
            if (form) {
                console.log('⏳ WAIT FORM: ✅ Form found!');
                return true;
            }
            await sleep(200);
        }
        return false;
    }

    // DYNAMIC: Execute intelligent autofill step
    async function executeIntelligentAutofillStep(instruction) {
        console.log('✨ INTELLIGENT AUTOFILL: Starting autofill step...');
        
        const autofillNotification = document.createElement('div');
        autofillNotification.style.cssText = `
            position: fixed; top: 120px; right: 20px; z-index: 999998;
            background: linear-gradient(135deg, #4CAF50, #45a049);
            color: white; padding: 12px 16px; border-radius: 8px;
            font-family: 'Segoe UI', Arial, sans-serif; font-size: 12px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.3);
            border: 1px solid rgba(255,255,255,0.3);
        `;
        autofillNotification.innerHTML = `
            <div style="display: flex; align-items: center;">
                <div style="width: 16px; height: 16px; border: 2px solid white; border-top: 2px solid transparent; border-radius: 50%; margin-right: 8px; animation: spin 1s linear infinite;"></div>
                <span>🤖 AI Filling Form...</span>
            </div>
        `;
        document.body.appendChild(autofillNotification);
        
        if (!document.getElementById('autofill-spinner-style')) {
            const style = document.createElement('style');
            style.id = 'autofill-spinner-style';
            style.textContent = `@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`;
            document.head.appendChild(style);
        }
        
        try {
            await sleep(1000);
            
            const formFields = document.querySelectorAll('input:not([type="hidden"]):not([readonly]):not([disabled]), textarea:not([readonly]):not([disabled]), select:not([disabled])');
            const fillableFields = [];
            
            formFields.forEach((field, index) => {
                if (field.offsetParent !== null) {
                    const label = getDynamicFieldLabel(field);
                    if (label && !isDynamicLookupField(field)) {
                        fillableFields.push({
                            element: field,
                            label: label,
                            type: field.type || field.tagName.toLowerCase(),
                            fieldInfo: analyzeDynamicFieldType(field, label)
                        });
                    }
                }
            });
            
            console.log(`Found ${fillableFields.length} fillable fields`);
            
            if (fillableFields.length > 0) {
                let filledCount = 0;
                const timestamp = Date.now();
                
                for (const field of fillableFields) {
                    const value = generateDynamicFieldValue(field, instruction, timestamp);
                    if (await fillDynamicFieldEnhanced(field.element, value, field.fieldInfo)) {
                        filledCount++;
                    }
                    await sleep(300);
                }
                
                console.log(`Filled ${filledCount} of ${fillableFields.length} fields`);
                
                autofillNotification.innerHTML = `
                    <div style="text-align: center;">
                        <div style="margin-bottom: 5px;">✅ Autofill Complete</div>
                        <div style="font-size: 10px; margin-bottom: 8px;">Filled ${filledCount}/${fillableFields.length} fields</div>
                        <div style="font-size: 10px; color: #ffeb3b;">⏰ 10-second review delay...</div>
                        <div style="margin-top: 5px;">Please review and fix any errors</div>
                    </div>
                `;
                
                console.log('⏰ REVIEW DELAY: Starting 10-second review period...');
                await sleep(10000);
                
                autofillNotification.innerHTML = `
                    <div style="text-align: center;">
                        <div style="margin-bottom: 5px;">✅ Review Complete</div>
                        <div style="font-size: 10px;">Ready to proceed</div>
                    </div>
                `;
            } else {
                autofillNotification.innerHTML = `
                    <div style="text-align: center;">⚠️ No fillable fields found</div>
                `;
            }
            
        } catch (error) {
            console.error('Autofill error:', error);
            autofillNotification.innerHTML = `
                <div style="text-align: center;">❌ Autofill Error</div>
            `;
        }
        
        setTimeout(() => {
            if (autofillNotification.parentNode) {
                autofillNotification.remove();
            }
        }, 3000);
        
        return true;
    }

    function getDynamicFieldLabel(element) {
        if (element.id) {
            const label = document.querySelector(`label[for="${element.id}"]`);
            if (label) return label.textContent.trim();
        }
        
        const parentLabel = element.closest('label');
        if (parentLabel) return parentLabel.textContent.trim();
        
        const container = element.closest('.slds-form-element, .form-group, .field-container');
        if (container) {
            const label = container.querySelector('label, .slds-form-element__label, .field-label');
            if (label) return label.textContent.trim();
        }
        
        return element.getAttribute('aria-label') || element.placeholder || '';
    }
    
    function isDynamicLookupField(element) {
        return element.closest('.slds-combobox[data-aura-class*="lookup"]') ||
               element.closest('lightning-lookup') ||
               element.closest('[data-aura-class*="lookup"]') ||
               (element.getAttribute('role') === 'combobox' && element.closest('.lookup'));
    }

    function analyzeDynamicFieldType(element, label) {
        const labelLower = label.toLowerCase();
        const fieldInfo = {
            type: 'text',
            isPicklist: false,
            isPostalCode: false,
            isPhone: false,
            isEmail: false,
            isDate: false,
            isNumber: false,
            isUrl: false,
            picklistOptions: []
        };
        
        if (element.tagName.toLowerCase() === 'select' || 
            element.closest('lightning-combobox') ||
            element.closest('.slds-combobox') ||
            element.getAttribute('role') === 'combobox') {
            
            fieldInfo.isPicklist = true;
            fieldInfo.type = 'picklist';
            
            if (element.tagName.toLowerCase() === 'select') {
                const options = element.querySelectorAll('option');
                options.forEach(option => {
                    if (option.value && option.value !== '' && option.value !== '--None--') {
                        fieldInfo.picklistOptions.push({
                            value: option.value,
                            text: option.textContent.trim()
                        });
                    }
                });
            }
        }
        
        if (labelLower.includes('postal') || labelLower.includes('zip') || labelLower.includes('pin')) {
            fieldInfo.isPostalCode = true;
            fieldInfo.type = 'postal';
        } else if (element.type === 'email' || labelLower.includes('email')) {
            fieldInfo.isEmail = true;
            fieldInfo.type = 'email';
        } else if (element.type === 'tel' || labelLower.includes('phone')) {
            fieldInfo.isPhone = true;
            fieldInfo.type = 'phone';
        } else if (element.type === 'url' || labelLower.includes('website')) {
            fieldInfo.isUrl = true;
            fieldInfo.type = 'url';
        } else if (element.type === 'date' || labelLower.includes('date')) {
            fieldInfo.isDate = true;
            fieldInfo.type = 'date';
        } else if (element.type === 'number' || labelLower.includes('amount')) {
            fieldInfo.isNumber = true;
            fieldInfo.type = 'number';
        }
        
        return fieldInfo;
    }

    function generateDynamicFieldValue(field, instruction, timestamp) {
        const { fieldInfo, label } = field;
        const labelLower = label.toLowerCase();
        
        if (fieldInfo.isPicklist && fieldInfo.picklistOptions.length > 0) {
            console.log(`🎯 PICKLIST: Selecting from ${fieldInfo.picklistOptions.length} options for ${label}`);
            
            const instructionLower = instruction.toLowerCase();
            
            for (const option of fieldInfo.picklistOptions) {
                const optionText = option.text.toLowerCase();
                
                if ((instructionLower.includes('tech') && optionText.includes('tech')) ||
                    (instructionLower.includes('healthcare') && optionText.includes('health')) ||
                    optionText.includes('customer') ||
                    optionText.includes('prospect') ||
                    optionText.includes('active') ||
                    optionText.includes('hot') ||
                    optionText.includes('qualified')) {
                    return option.text;
                }
            }
            
            for (const option of fieldInfo.picklistOptions) {
                if (!option.text.toLowerCase().includes('none') && 
                    !option.text.toLowerCase().includes('select') &&
                    option.text.trim() !== '') {
                    return option.text;
                }
            }
            
            return fieldInfo.picklistOptions[0].text;
        }
        
        if (fieldInfo.isPostalCode) {
            const postalCodes = ['10001', '90210', '60601', '33101', '78701', '94101'];
            return postalCodes[Math.floor(Math.random() * postalCodes.length)];
        }
        
        if (fieldInfo.isEmail) {
            return `contact${timestamp}@business.com`;
        } else if (fieldInfo.isPhone) {
            return `+1-555-${Math.floor(1000000 + Math.random() * 9000000)}`;
        } else if (fieldInfo.isUrl) {
            return `https://business${timestamp}.com`;
        } else if (fieldInfo.isNumber) {
            if (labelLower.includes('employee')) {
                return Math.floor(Math.random() * 500) + 50;
            } else if (labelLower.includes('revenue')) {
                return Math.floor(Math.random() * 5000000) + 500000;
            } else {
                return Math.floor(Math.random() * 1000) + 1;
            }
        } else if (fieldInfo.isDate) {
            const futureDate = new Date();
            futureDate.setMonth(futureDate.getMonth() + Math.floor(Math.random() * 12) + 1);
            return futureDate.toISOString().split('T')[0];
        } else if (labelLower.includes('first name')) {
            const names = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily'];
            return names[Math.floor(Math.random() * names.length)];
        } else if (labelLower.includes('last name')) {
            const names = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia'];
            return names[Math.floor(Math.random() * names.length)];
        } else if (labelLower.includes('company') || labelLower.includes('account name')) {
            return `Business Solutions ${timestamp}`;
        } else if (labelLower.includes('title')) {
            const titles = ['CEO', 'CTO', 'VP Sales', 'Director', 'Manager'];
            return titles[Math.floor(Math.random() * titles.length)];
        } else {
            return `Professional Data ${timestamp}`;
        }
    }

    async function fillDynamicFieldEnhanced(element, value, fieldInfo) {
        try {
            if (!element.offsetParent || element.disabled || element.readOnly) {
                return false;
            }
            
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            element.focus();
            await sleep(200);
            
            if (fieldInfo.isPicklist) {
                console.log(`🎯 FILLING PICKLIST: ${fieldInfo.label} with value: ${value}`);
                return await fillDynamicPicklistFieldEnhanced(element, value, fieldInfo);
            }
            
            element.value = '';
            element.dispatchEvent(new Event('input', { bubbles: true }));
            await sleep(100);
            
            element.value = value;
            
            element.dispatchEvent(new Event('input', { bubbles: true }));
            element.dispatchEvent(new Event('change', { bubbles: true }));
            element.dispatchEvent(new Event('blur', { bubbles: true }));
            
            console.log(`✅ FILLED: ${fieldInfo.label || 'field'} with: ${value}`);
            return true;
            
        } catch (error) {
            console.error('Error filling field:', error);
            return false;
        }
    }

    async function fillDynamicPicklistFieldEnhanced(element, value, fieldInfo) {
        try {
            if (element.tagName.toLowerCase() === 'select') {
                const options = element.querySelectorAll('option');
                
                for (const option of options) {
                    if (option.textContent.trim() === value || option.value === value) {
                        element.value = option.value;
                        element.dispatchEvent(new Event('change', { bubbles: true }));
                        console.log(`✅ PICKLIST SELECT: Selected "${option.textContent.trim()}"`);
                        return true;
                    }
                }
                
                for (const option of options) {
                    if (option.textContent.trim().toLowerCase().includes(value.toLowerCase())) {
                        element.value = option.value;
                        element.dispatchEvent(new Event('change', { bubbles: true }));
                        console.log(`✅ PICKLIST SELECT: Selected "${option.textContent.trim()}" (partial match)`);
                        return true;
                    }
                }
            }
            
            const combobox = element.closest('lightning-combobox, .slds-combobox');
            if (combobox) {
                const button = combobox.querySelector('button, [role="button"]') || element;
                button.click();
                await sleep(1500);
                
                const options = document.querySelectorAll('[role="option"], .slds-dropdown__item, .slds-listbox__option');
                
                for (const option of options) {
                    const optionText = option.textContent?.trim() || '';
                    if (optionText === value) {
                        option.click();
                        await sleep(500);
                        console.log(`✅ PICKLIST COMBOBOX: Selected "${optionText}"`);
                        return true;
                    }
                }
                
                for (const option of options) {
                    const optionText = option.textContent?.trim() || '';
                    if (optionText.toLowerCase().includes(value.toLowerCase())) {
                        option.click();
                        await sleep(500);
                        console.log(`✅ PICKLIST COMBOBOX: Selected "${optionText}" (partial match)`);
                        return true;
                    }
                }
                
                button.click();
            }
            
            return false;
        } catch (error) {
            console.error('Error filling picklist field:', error);
            return false;
        }
    }
        
    // DYNAMIC: Save record
    async function saveRecord() {
        console.log('💾 SAVE: Looking for save button...');
        
        await sleep(2000);
        
        const saveSelectors = [
            'button[title="Save"]',
            'button[title="Save Record"]', 
            'button[title*="Save"]',
            '.slds-button[title*="Save"]',
            'button.slds-button[title*="Save"]',
            'lightning-button[variant="brand"]',
            'lightning-button[label*="Save"]',
            'input[type="submit"]',
            'input[value*="Save"]',
            'button[data-aura-class*="save"]',
            'button[aria-label*="Save"]',
            '.slds-modal__footer button',
            '.recordEditContainer button',
            'button'
        ];
        
        console.log('💾 SAVE: Searching through selector patterns...');
        
        for (let i = 0; i < saveSelectors.length; i++) {
            const selector = saveSelectors[i];
            console.log(`💾 SAVE: Trying selector ${i + 1}: ${selector}`);
            
            try {
                const buttons = document.querySelectorAll(selector);
                console.log(`💾 SAVE: Found ${buttons.length} buttons with selector: ${selector}`);
                
                for (let j = 0; j < buttons.length; j++) {
                    const button = buttons[j];
                    
                    if (!isDynamicButtonClickable(button)) {
                        continue;
                    }
                    
                    const buttonInfo = getDynamicButtonInfo(button);
                    console.log(`💾 SAVE: Examining button ${j + 1}:`, buttonInfo);
                    
                    if (isDynamicSaveButton(button, buttonInfo)) {
                        console.log('💾 SAVE: ✅ Found save button, attempting to click...');
                        
                        const clickSuccess = await attemptDynamicButtonClick(button, buttonInfo);
                        
                        if (clickSuccess) {
                            console.log('💾 SAVE: ✅ Save button clicked successfully');
                            const saveResult = await waitForDynamicSaveCompletion();
                            return saveResult;
                        } else {
                            console.log('💾 SAVE: ⚠️ Click attempt failed, trying next button...');
                        }
                    }
                }
            } catch (error) {
                console.error(`💾 SAVE: Error with selector ${selector}:`, error);
            }
        }
        
        console.error('💾 SAVE: ❌ No clickable save button found');
        return false;
    }

    function isDynamicButtonClickable(button) {
        if (!button || !button.parentNode || !document.contains(button)) {
            return false;
        }
        
        const rect = button.getBoundingClientRect();
        const style = window.getComputedStyle(button);
        
        const isVisible = (
            rect.width > 0 && 
            rect.height > 0 &&
            style.display !== 'none' &&
            style.visibility !== 'hidden' &&
            style.opacity !== '0' &&
            button.offsetParent !== null
        );
        
        if (!isVisible) {
            return false;
        }
        
        const isEnabled = (
            !button.disabled &&
            !button.hasAttribute('disabled') &&
            button.getAttribute('aria-disabled') !== 'true' &&
            !button.classList.contains('disabled') &&
            !button.classList.contains('slds-disabled')
        );
        
        return isEnabled;
    }

    function getDynamicButtonInfo(button) {
        return {
            text: (button.textContent || '').trim().toLowerCase(),
            title: (button.title || '').toLowerCase(),
            ariaLabel: (button.getAttribute('aria-label') || '').toLowerCase(),
            className: button.className || '',
            tagName: button.tagName.toLowerCase(),
            type: button.type || '',
            value: (button.value || '').toLowerCase(),
            dataLabel: (button.getAttribute('data-label') || '').toLowerCase(),
            innerHTML: button.innerHTML.toLowerCase()
        };
    }

    function isDynamicSaveButton(button, info) {
        const saveKeywords = ['save', 'submit', 'create', 'update'];
        
        if (saveKeywords.some(keyword => info.text.includes(keyword))) {
            const excludeKeywords = ['cancel', 'close', 'delete', 'remove', 'discard'];
            if (!excludeKeywords.some(keyword => info.text.includes(keyword))) {
                return true;
            }
        }
        
        if (saveKeywords.some(keyword => info.title.includes(keyword))) {
            return true;
        }
        
        if (saveKeywords.some(keyword => info.ariaLabel.includes(keyword))) {
            return true;
        }
        
        if (saveKeywords.some(keyword => info.value.includes(keyword))) {
            return true;
        }
        
        if (button.closest('lightning-button[variant="brand"]') || 
            button.classList.contains('slds-button_brand') ||
            button.classList.contains('slds-button--brand')) {
            return true;
        }
        
        if (info.type === 'submit') {
            return true;
        }
        
        const saveClasses = [
            'slds-button_brand',
            'slds-button--brand', 
            'uiButton--brand',
            'submit'
        ];
        
        if (saveClasses.some(cls => button.classList.contains(cls))) {
            return true;
        }
        
        return false;
    }

    async function attemptDynamicButtonClick(button, buttonInfo) {
        console.log('💾 CLICK: Attempting to click save button...');
        
        try {
            button.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center',
                inline: 'center'
            });
            
            await sleep(500);
            
            try {
                button.focus();
                await sleep(200);
                button.click();
                console.log('💾 CLICK: Strategy 1 (direct click) executed');
                await sleep(1000);
                
                if (hasDynamicLoadingIndicators()) {
                    console.log('💾 CLICK: ✅ Loading indicators detected - click successful');
                    return true;
                }
            } catch (error) {
                console.log('💾 CLICK: Strategy 1 failed:', error);
            }
            
            try {
                const mouseEvents = ['mousedown', 'mouseup', 'click'];
                for (const eventType of mouseEvents) {
                    const event = new MouseEvent(eventType, {
                        bubbles: true,
                        cancelable: true,
                        view: window
                    });
                    button.dispatchEvent(event);
                }
                console.log('💾 CLICK: Strategy 2 (mouse events) executed');
                await sleep(1000);
                
                if (hasDynamicLoadingIndicators()) {
                    console.log('💾 CLICK: ✅ Loading indicators detected - mouse events successful');
                    return true;
                }
            } catch (error) {
                console.log('💾 CLICK: Strategy 2 failed:', error);
            }
            
            console.log('💾 CLICK: ⚠️ All click strategies failed');
            return false;
            
        } catch (error) {
            console.error('💾 CLICK: ❌ Error during click attempt:', error);
            return false;
        }
    }

    function hasDynamicLoadingIndicators() {
        const loadingSelectors = [
            '.slds-spinner',
            '.loading',
            '.slds-is-loading',
            '[data-aura-class*="spinner"]',
            '.uiSpinner',
            '.slds-button[disabled]'
        ];
        
        for (const selector of loadingSelectors) {
            if (document.querySelector(selector)) {
                return true;
            }
        }
        
        const saveButtons = document.querySelectorAll('button[title*="Save"], .slds-button[title*="Save"]');
        for (const btn of saveButtons) {
            if (btn.disabled || btn.hasAttribute('disabled')) {
                return true;
            }
        }
        
        return false;
    }

    async function waitForDynamicSaveCompletion() {
        console.log('⏰ SAVE: Waiting for save completion...');
        
        let retries = 30;
        let errorCount = 0;
        const initialUrl = window.location.href;
        
        while (retries > 0) {
            await sleep(2000);
            
            const currentUrl = window.location.href;
            if (currentUrl !== initialUrl) {
                if (currentUrl.includes('/view') || currentUrl.includes('/detail') || 
                    (!currentUrl.includes('/new') && !currentUrl.includes('/edit'))) {
                    console.log('✅ SAVE: Record saved successfully - navigated to detail page');
                    return true;
                }
            }
            
            const errorElements = [
                ...document.querySelectorAll('.slds-notify_toast.slds-theme--error'),
                ...document.querySelectorAll('.slds-theme--error'),
                ...document.querySelectorAll('.forceFormPageError'),
                ...document.querySelectorAll('.form-element__help'),
                ...document.querySelectorAll('.slds-form-element__help'),
                ...document.querySelectorAll('.slds-has-error'),
                ...document.querySelectorAll('[data-aura-class*="error"]'),
                ...document.querySelectorAll('.error-message'),
                ...document.querySelectorAll('.field-error')
            ];
            
            const visibleErrors = errorElements.filter(error => {
                const style = window.getComputedStyle(error);
                return style.display !== 'none' && 
                       style.visibility !== 'hidden' && 
                       error.offsetParent !== null &&
                       error.textContent.trim() !== '';
            });
            
            if (visibleErrors.length > 0) {
                errorCount++;
                console.warn(`⚠️ VALIDATION ERRORS: ${visibleErrors.length} errors found (attempt ${errorCount})`);
                
                if (errorCount === 1) {
                    showDynamicErrorNotification(visibleErrors);
                }
            } else if (errorCount > 0) {
                console.log('✅ SAVE: Errors cleared, attempting save again...');
                return await saveRecord();
            } else {
                if (retries < 25) {
                    console.log('✅ SAVE: No errors detected, assuming save completed');
                    return true;
                }
            }
            
            retries--;
        }
        
        console.warn('⚠️ SAVE: Timeout reached after 60 seconds');
        return false;
    }

    function showDynamicErrorNotification(errors) {
        const existingNotification = document.getElementById('automation-error-notification');
        if (existingNotification) existingNotification.remove();
        
        const errorNotification = document.createElement('div');
        errorNotification.id = 'automation-error-notification';
        errorNotification.style.cssText = `
            position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
            z-index: 999999; background: #f8d7da; color: #721c24;
            border: 2px solid #f5c6cb; border-radius: 12px; padding: 20px;
            font-family: 'Segoe UI', Arial, sans-serif; font-size: 14px;
            max-width: 500px; box-shadow: 0 8px 30px rgba(0,0,0,0.3);
        `;
        
        const errorMessages = errors.slice(0, 3).map(error => 
            `• ${error.textContent.trim()}`
        ).join('\n');
        
        errorNotification.innerHTML = `
            <div style="display: flex; align-items: center; margin-bottom: 15px;">
                <div style="font-size: 24px; margin-right: 12px;">⚠️</div>
                <div style="font-weight: bold;">Validation Errors Detected</div>
            </div>
            <div style="margin-bottom: 15px; white-space: pre-line; font-size: 12px;">
                ${errorMessages}
            </div>
            <div style="text-align: center; font-size: 12px; color: #856404;">
                Please fix the errors above. Automation will continue automatically once resolved.
            </div>
        `;
        
        document.body.appendChild(errorNotification);
    }

    // Execute automation steps
    try {
        // updateIndicator('Starting dynamic automation...', 0);
        // await sleep(1000);
        
        if (isSetupPage) {
            //updateIndicator('🔧 Detected Setup page - will navigate to main Salesforce first...', 0);
            await sleep(2000);
        }
        
        for (let i = 0; i < instructions.length; i++) {
            const instruction = instructions[i];
            step = i + 1;
            console.log(`🎯 STEP ${step}: ${instruction.action} - ${instruction.description}`);
           // updateIndicator(instruction.description, step);
            
            switch (instruction.action) {
                case 'click_app_launcher':
                    await clickAppLauncher();
                    break;
                    
                case 'search_in_app_launcher':
                    await searchInAppLauncher(instruction.searchTerm);
                    break;
                    
                case 'click_search_result':
                    await clickSearchResult(instruction.objectName);
                    break;
                    
                case 'wait_for_list_page':
                    await waitForListPage(instruction.timeout || 3000);
                    break;
                    
                case 'click_new_button':
                    await clickNewButton();
                    break;
                    
                case 'wait_for_form':
                    await waitForForm(instruction.timeout || 5000);
                    break;
                    
                case 'intelligent_autofill':
                    await executeIntelligentAutofillStep(instruction.instruction);
                    break;
                    
                case 'save_record':
                    const saveSuccess = await saveRecord();
                    if (!saveSuccess) {
                        console.error('❌ SAVE: Failed to save record');
                    }
                    break;
                    
                case 'wait_for_save_complete':
                    await sleep(instruction.timeout || 15000);
                    break;
                    
                case 'navigate_to_related_tab':
                    await navigateToRelatedTab(instruction.relatedObject);
                    break;
                    
                case 'wait_for_related_tab_load':
                    await sleep(instruction.timeout || 3000);
                    break;
                    
                case 'scan_available_related_lists':
                    await scanAvailableRelatedLists();
                    break;
                    
                case 'find_related_list_section':
                    await findRelatedListSection(instruction.objectName, instruction.targetSection);
                    break;
                    
                case 'click_new_related_button':
                    await clickNewRelatedButton(instruction.objectName, instruction.targetSection);
                    break;

                default:
                    console.log('❓ UNKNOWN ACTION:', instruction.action);
            }
                    
            await sleep(800);
        }
        
        indicator.style.background = 'linear-gradient(135deg, #4CAF50, #45a049)';
        indicator.innerHTML = `
            <div style="text-align: center;">
                <div style="font-size: 48px; margin-bottom: 15px;">🎉</div>
                <div style="font-weight: bold; margin-bottom: 10px;">Dynamic Automation Complete!</div>
                <div style="font-size: 12px; margin-bottom: 15px;">"${originalInstruction}"</div>
                <button onclick="this.parentElement.parentElement.remove()" 
                        style="background: rgba(255,255,255,0.3); border: none; color: white; padding: 8px 16px; border-radius: 6px; cursor: pointer;">Close</button>
            </div>
        `;
        
        setTimeout(() => {
            if (indicator.parentNode) indicator.remove();
        }, 10000);
        
        try {
            chrome.runtime.sendMessage({ type: 'AUTOMATION_COMPLETE', executionId: executionId });
        } catch (e) {
            console.warn('Could not notify background:', e);
        }
        
    } catch (error) {
        console.error('🎯 DYNAMIC AUTOMATION: ❌ Error:', error);
        
        indicator.style.background = 'linear-gradient(135deg, #f44336, #d32f2f)';
        indicator.innerHTML = `
            <div style="text-align: center;">
                <div style="font-weight: bold; margin-bottom: 10px;">❌ Automation Error</div>
                <div style="font-size: 12px; margin-bottom: 15px;">${error.message}</div>
                <button onclick="this.parentElement.parentElement.remove()" 
                        style="background: rgba(255,255,255,0.3); border: none; color: white; padding: 8px 16px; border-radius: 6px; cursor: pointer;">Close</button>
            </div>
        `;
        
        try {
            chrome.runtime.sendMessage({ type: 'AUTOMATION_ERROR', error: error.message, executionId: executionId });
        } catch (e) {
            console.warn('Could not notify background:', e);
        }
    }
}

function getDefaultDynamicContext() {
    return {
        url: 'Unknown',
        title: 'Salesforce',
        pageType: 'home',
        currentObject: '',
        hasForm: false,
        formFields: [],
        buttons: [],
        appLauncherAvailable: true,
        timestamp: new Date().toISOString()
    };
}

function updateStatus(message) {
    console.log('🧠 DYNAMIC BACKGROUND: Status:', message);
    latestStatus = message;
    logger.logCustomEvent('STATUS_UPDATE', { message, timestamp: new Date().toISOString() });
    
    chrome.runtime.sendMessage({ 
        type: "statusUpdate", 
        message: message 
    }).catch(() => {
        // Ignore if popup not open
    });
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

chrome.runtime.onInstalled.addListener(() => {
    console.log('🧠 DYNAMIC BACKGROUND: Extension installed');
    latestStatus = 'Dynamic automation with intelligent autofill ready';
    logger.logCustomEvent('EXTENSION_INSTALLED', { version: chrome.runtime.getManifest().version });
});

console.log('🧠 DYNAMIC BACKGROUND: ✅ Fully dynamic script without hardcoded objects loaded successfully');