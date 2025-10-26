# Multi-Document QA Bot

A powerful AI-powered question-answering system that allows users to upload multiple documents and ask questions across them. Built with TypeScript, Express.js, React, and LangChain.

## 🚀 Features

- **Multi-Document Support**: Upload and query across PDF, DOCX, TXT, and CSV files
- **Intelligent AI Responses**: Powered by Groq's Llama model for accurate answers
- **Modern UI**: Clean, responsive React interface with Material-UI components
- **Drag & Drop**: Intuitive file upload with visual feedback
- **Real-time Processing**: Fast document processing and query responses
- **CORS Enabled**: Secure cross-origin requests between frontend and backend

## 🏗️ Architecture

### Backend (Port 8787)
- **Express.js** server with TypeScript
- **LangChain** for document processing and AI integration
- **Groq AI** provider with Llama model
- **Multer** for handling file uploads
- **CORS** middleware for secure frontend communication

### Frontend (Port 8000)
- **React 19.1.1** with TypeScript
- **Material-UI v7** for modern component design
- **Axios** for API communication
- **React Router** for navigation
- **Notistack** for user notifications

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn package manager
- Internet connection (for AI model access)

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd qa-bot-ts
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   PORT=8787
   ```

## 🚀 Quick Start

### One-Command Startup
Start both backend and frontend services with a single command:

```bash
npm run start:all
```

This will:
1. Start the backend API server on http://localhost:8787
2. Wait for backend health check
3. Start the React UI on http://localhost:8000
4. Display success messages with service URLs

### Manual Startup
If you prefer to start services individually:

**Backend only:**
```bash
npm run dev
```

**Frontend only:**
```bash
cd client
npm start
```

### Stopping Services
Stop both services with:

```bash
npm run stop
```

## 📖 Usage Guide

### 1. Access the Application
Open your browser and navigate to: http://localhost:8000

### 2. Upload Documents
- **Drag & Drop**: Drag files directly into the upload zone
- **Click to Browse**: Click the upload area to select files
- **Supported Formats**: PDF, DOCX, TXT, CSV
- **Multiple Files**: Upload up to multiple documents at once

### 3. Ask Questions
Type your question in the input field and press Enter or click Submit.

### 4. Example Queries by Industry

#### 📊 Business & Finance
```
"What are the key financial metrics mentioned in the quarterly reports?"
"Summarize the budget allocations across different departments"
"What are the main risks identified in the financial documents?"
"Compare revenue growth between Q1 and Q2"
```

#### 🏥 Healthcare & Medical
```
"What are the patient safety protocols mentioned?"
"Summarize the treatment guidelines for diabetes"
"What side effects are listed for the medications?"
"What are the recommended dosages for pediatric patients?"
```

#### 📚 Education & Research
```
"What are the main findings of this research study?"
"Summarize the methodology used in the experiments"
"What are the key recommendations from the academic papers?"
"Compare the results across different research studies"
```

#### ⚖️ Legal & Compliance
```
"What are the compliance requirements mentioned?"
"Summarize the legal obligations in the contracts"
"What are the penalty clauses for non-compliance?"
"What intellectual property rights are discussed?"
```

#### 🏭 Manufacturing & Operations
```
"What are the safety procedures for equipment operation?"
"Summarize the quality control standards"
"What are the maintenance schedules for machinery?"
"What environmental regulations must be followed?"
```

#### 💼 Human Resources
```
"What are the employee benefits described in the policies?"
"Summarize the performance evaluation criteria"
"What are the training requirements for new hires?"
"What is the company's remote work policy?"
```

### 5. Best Practices for Questions

#### ✅ Effective Questions
- **Be Specific**: "What are the revenue figures for Q2?" vs "Tell me about money"
- **Use Context**: "According to the safety manual, what PPE is required?"
- **Ask for Comparisons**: "Compare the pricing models between Product A and B"
- **Request Summaries**: "Summarize the key points from the meeting minutes"

#### ❌ Avoid These
- Overly broad questions: "Tell me everything"
- Questions requiring external knowledge not in documents
- Personal opinions or subjective interpretations

## 🔧 Development

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start backend in development mode with hot reload |
| `npm run build` | Build backend for production |
| `npm run start` | Start production backend server |
| `npm run start:all` | Start both backend and frontend services |
| `npm run stop` | Stop all running services |
| `npm run typecheck` | Run TypeScript type checking |

### Project Structure
```
qa-bot-ts/
├── src/                    # Backend source code
│   ├── server.ts          # Main Express server
│   ├── chain.ts           # LangChain configuration
│   ├── loaders.ts         # Document loaders
│   ├── model.ts           # AI model setup
│   ├── prompts.ts         # AI prompts
│   └── types.ts           # TypeScript types
├── client/                # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API services
│   │   └── App.tsx        # Main App component
│   └── public/            # Static assets
├── uploads/               # Temporary file storage
├── start.cjs             # Startup script
├── stop.cjs              # Shutdown script
└── package.json          # Dependencies and scripts
```

## 🔒 Security Features

- **CORS Protection**: Restricted to frontend port only
- **File Validation**: Only allowed file types accepted
- **Temporary Storage**: Files deleted after processing
- **Environment Variables**: Sensitive data stored securely

## 🐛 Troubleshooting

### Common Issues

**Port Already in Use**
```bash
# Stop all services first
npm run stop
# Then restart
npm run start:all
```

**Backend Not Starting**
- Check if GROQ_API_KEY is set in .env file
- Verify port 8787 is available
- Check terminal for error messages

**Frontend Build Errors**
```bash
# Clear cache and reinstall
cd client
rm -rf node_modules package-lock.json
npm install
```

**File Upload Issues**
- Ensure file size is reasonable (< 10MB recommended)
- Check file format is supported (PDF, DOCX, TXT, CSV)
- Verify backend is running and accessible

## 📝 API Endpoints

### POST /search/documents
Upload documents and ask questions

**Request Format:**
```
Content-Type: multipart/form-data

Fields:
- documents: File[] (multiple files)
- question: string
```

**Response Format:**
```json
{
  "answer": "AI-generated response based on uploaded documents",
  "sources": ["document1.pdf", "document2.docx"]
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Commit your changes: `git commit -m 'Add some feature'`
5. Push to the branch: `git push origin feature-name`
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, please:
1. Check the troubleshooting section above
2. Search existing issues in the repository
3. Create a new issue with detailed error information
4. Include steps to reproduce the problem

## 🔮 Future Enhancements

- [ ] Support for more document formats (PPT, XLS, etc.)
- [ ] Document persistence and management
- [ ] User authentication and sessions
- [ ] Advanced search filters and options
- [ ] Export functionality for Q&A sessions
- [ ] Integration with more AI providers
- [ ] Document collaboration features

---

**Happy Querying! 🎉**
