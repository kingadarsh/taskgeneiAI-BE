const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper function to call Gemini API
async function callGemini(prompt) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw error;
  }
}

// Route: Recommend Priority
app.post('/recommendpriority', async (req, res) => {
  try {
    const { task } = req.body;

    if (!task) {
      return res.status(400).json({ error: 'Task is required' });
    }

    const prompt = `You are a task prioritization expert. Analyze this task and determine its priority level.
Consider factors like urgency, importance, impact, and complexity.
Respond with ONLY one of these priority levels: HIGH, MEDIUM, or LOW, followed by a brief one-sentence explanation.

Task: ${task}`;

    const response = await callGemini(prompt);
    res.json({ priority: response });
  } catch (error) {
    console.error('Error in /recommendpriority:', error);
    res.status(500).json({ error: 'Failed to generate priority recommendation' });
  }
});

// Route: Recommend Roadmap
app.post('/recommendroadmap', async (req, res) => {
  try {
    const { task } = req.body;

    if (!task) {
      return res.status(400).json({ error: 'Task is required' });
    }

    const prompt = `You are a project planning expert. Create a detailed step-by-step roadmap for this task.
Break down the task into clear, actionable phases with specific milestones.
Format your response in HTML using appropriate tags like <h3>, <ol>, <li>, <p>, and <strong> for better readability.
Make it practical and easy to follow.

Task: ${task}`;

    const response = await callGemini(prompt);
    res.json({ roadmap: response });
  } catch (error) {
    console.error('Error in /recommendroadmap:', error);
    res.status(500).json({ error: 'Failed to generate roadmap' });
  }
});

// Route: Recommend Module Breakdown
app.post('/recommendmodule', async (req, res) => {
  try {
    const { task } = req.body;

    if (!task) {
      return res.status(400).json({ error: 'Task is required' });
    }

    const prompt = `You are a software architect and project decomposition expert.
Break down this large task/module into smaller, manageable sub-modules or components.
For each sub-module, provide:
1. Module name
2. Brief description
3. Key responsibilities
4. Dependencies (if any)

Format your response in HTML using <h3>, <h4>, <ul>, <li>, <p>, and <strong> tags for clear structure.
Make it developer-friendly and practical.

Task/Module: ${task}`;

    const response = await callGemini(prompt);
    res.json({ module: response });
  } catch (error) {
    console.error('Error in /recommendmodule:', error);
    res.status(500).json({ error: 'Failed to generate module breakdown' });
  }
});

// Route: General Query/Recommendation
app.post('/recommend', async (req, res) => {
  try {
    const { task, query } = req.body;

    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    const prompt = task 
      ? `You are a helpful AI assistant for a task management application called Task Genie.
The user is working on this task: "${task}"

User's question: ${query}

Provide clear, actionable advice. Format your response in HTML using appropriate tags for readability.`
      : `You are a helpful AI assistant for a task management application called Task Genie.
Help the user with their question about tasks, project planning, or productivity.

User's question: ${query}

Provide clear, actionable advice. Format your response in HTML using appropriate tags for readability.`;

    const response = await callGemini(prompt);
    res.json({ recommendation: response });
  } catch (error) {
    console.error('Error in /recommend:', error);
    res.status(500).json({ error: 'Failed to generate recommendation' });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Task Genie AI Backend is running' });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'Task Genie AI Backend',
    endpoints: {
      'POST /recommendpriority': 'Get task priority recommendation',
      'POST /recommendroadmap': 'Generate project roadmap',
      'POST /recommendmodule': 'Break down task into modules',
      'POST /recommend': 'General task-related queries',
      'GET /health': 'Health check'
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Task Genie AI Backend running on port ${PORT}`);
  console.log(`🌐 Server URL: http://localhost:${PORT}`);
});

module.exports = app;