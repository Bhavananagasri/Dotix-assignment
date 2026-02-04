# Job Scheduler & Automation System

A full-stack job scheduling and automation system built for Dotix Technologies assignment. This system allows users to create background jobs, track their status, and trigger webhooks upon completion.

## 🚀 Features

- **Job Management**: Create, view, and manage background jobs
- **Real-time Status Tracking**: Monitor job status (Pending → Running → Completed)
- **Priority System**: Set job priorities (Low, Medium, High)
- **Filtering & Search**: Filter jobs by status and priority
- **Webhook Integration**: Automatic webhook triggers when jobs complete
- **Modern UI**: Clean, responsive interface built with Tailwind CSS
- **RESTful APIs**: Complete backend API with proper error handling

## 🛠 Tech Stack

### Frontend
- **Next.js 14** - React framework with SSR support
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Modern icon library
- **Axios** - HTTP client for API calls

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **JSON File Database** - Simple file-based storage (simple-db.js)
- **Axios** - HTTP client for webhook calls
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

## 📋 Requirements

- Node.js 16+ 
- npm or yarn

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd dotix-assignment
```

### 2. Database Setup

This project uses a simple JSON file database for development. No database installation required.

The database file is located at: `backend/database/jobs.json`

Jobs are automatically loaded and persisted using the `simple-db.js` module.

### 3. Backend Setup

```bash
cd backend
npm install
```

4. Create environment file:
```bash
cp .env.example .env
```

5. Update `.env` with your configuration:
```env
PORT=3001
WEBHOOK_URL=http://localhost:3001/webhook/test
FRONTEND_URL=http://localhost:3000
```

6. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:3001`

### 4. Frontend Setup

```bash
cd frontend
npm install
```

2. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## 📊 Database Schema

This project uses a JSON file database structure:

```json
{
  "id": 1,
  "taskName": "Send Welcome Email",
  "payload": {
    "email": "user@example.com",
    "template": "welcome"
  },
  "priority": "Medium",
  "status": "pending",
  "createdAt": "2024-02-03T19:30:00.000Z",
  "updatedAt": "2024-02-03T19:30:00.000Z",
  "completedAt": null
}
```

## 🔌 API Documentation

### Jobs API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/jobs` | List all jobs with optional filters |
| GET | `/jobs/:id` | Get job details by ID |
| POST | `/jobs` | Create a new job |
| POST | `/run-job/:id` | Execute a job |

### Webhooks API

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/webhook/test` | Test webhook endpoint |
| GET | `/webhook/test` | Test webhook endpoint |
| POST | `/test/complete-job/:id` | Manual job completion for testing |

### API Examples

#### Create a Job
```bash
POST /jobs
Content-Type: application/json

{
  "taskName": "Send Welcome Email",
  "payload": {
    "email": "user@example.com",
    "template": "welcome"
  },
  "priority": "High"
}
```

#### Run a Job
```bash
POST /run-job/1
```

## 🎯 Webhook Integration

When a job completes, the system automatically triggers a webhook with the following payload:

```json
{
  "jobId": 1,
  "taskName": "Send Welcome Email",
  "priority": "High",
  "payload": {
    "email": "user@example.com",
    "template": "welcome"
  },
  "status": "completed",
  "completedAt": "2024-02-03T19:30:00.000Z",
  "timestamp": "2024-02-03T19:30:00.000Z"
}
```

### Testing Webhooks

1. Visit the local webhook test endpoint: `http://localhost:3001/webhook/test`
2. Run a job and check the webhook endpoint for the payload
3. Use the manual completion endpoint: `POST /test/complete-job/:id`

## 🏗 Architecture

### System Architecture
```
┌─────────────────┐    HTTP/REST    ┌─────────────────┐
│   Frontend      │ ◄──────────────► │    Backend      │
│   (Next.js)     │                  │   (Express)     │
└─────────────────┘                  └─────────────────┘
                                               │
                                               ▼
                                      ┌─────────────────┐
                                      │   JSON File      │
                                      │   Database      │
                                      │  (jobs.json)    │
                                      └─────────────────┘
                                               │
                                               ▼
                                      ┌─────────────────┐
                                      │   Webhook URL    │
                                      │  (Local Test)    │
                                      └─────────────────┘
```

## 🤖 AI Usage Documentation

### AI Tools Used

1. **ChatGPT (GPT-4)**
   - Model: GPT-4
   - Usage: Architecture planning, code generation, debugging
   - Prompts Used:
     - "Create a comprehensive job scheduler system with Next.js frontend and Express backend"
     - "Design database schema for job tracking with status transitions"
     - "Build REST APIs for job management with webhook integration"
     - "Create responsive UI components with Tailwind CSS"
     - "Implement error handling and validation throughout the application"

2. **Cursor AI Assistant**
   - Model: GPT-4 based
   - Usage: Code completion, TypeScript type definitions, React component optimization
   - Prompts Used:
     - "Add TypeScript types for job interfaces"
     - "Optimize React component performance"
     - "Generate proper error handling patterns"

### AI-Assisted Features

#### Backend Development
- **API Design**: AI helped design RESTful API endpoints with proper HTTP methods and status codes
- **Database Schema**: AI suggested optimal JSON file database structure
- **Error Handling**: AI provided comprehensive error handling patterns and validation logic
- **Webhook Implementation**: AI assisted in implementing robust webhook triggering

#### Frontend Development
- **Component Architecture**: AI helped design reusable React components with proper state management
- **UI/UX Design**: AI suggested modern UI patterns and responsive design principles
- **TypeScript Integration**: AI provided type-safe interfaces and proper TypeScript configuration
- **Styling**: AI assisted in creating consistent Tailwind CSS utility classes

#### Documentation & Testing
- **README Generation**: AI helped create comprehensive documentation with clear setup instructions
- **API Documentation**: AI assisted in generating detailed API documentation with examples
- **Code Comments**: AI suggested inline documentation for complex logic

### AI Limitations & Manual Work

While AI significantly accelerated development, the following aspects required manual implementation:

1. **Environment Configuration**: Manual setup of environment variables
2. **Integration Testing**: Manual end-to-end testing of the complete workflow
3. **UI Polish**: Manual refinement of user interface details and interactions
4. **Security Considerations**: Manual implementation of security best practices
5. **Performance Optimization**: Manual optimization of frontend performance

## 🧪 Testing

### Manual Testing Checklist

1. **Create Job**
   - [ ] Fill job creation form with valid data
   - [ ] Verify job appears in dashboard with "pending" status
   - [ ] Test form validation (empty fields, invalid JSON)

2. **Job Filtering**
   - [ ] Filter by status (pending, running, completed)
   - [ ] Filter by priority (Low, Medium, High)
   - [ ] Test combined filters

3. **Job Execution**
   - [ ] Click "Run" button on pending job
   - [ ] Verify status changes to "running"
   - [ ] Click "Complete" button to finish job
   - [ ] Check webhook endpoint for payload

4. **Job Details**
   - [ ] Click "View" button to see job details
   - [ ] Verify all job information is displayed correctly
   - [ ] Test payload JSON formatting

## 🚀 Deployment

### Backend Deployment (Render/Railway)
1. Connect your repository to Render/Railway
2. Set environment variables in the deployment platform
3. Deploy the backend service

### Frontend Deployment (Vercel/Netlify)
1. Connect your repository to Vercel/Netlify
2. Set `NEXT_PUBLIC_API_URL` environment variable
3. Deploy the frontend application

## 📝 Environment Variables

### Backend (.env)
```env
PORT=3001
WEBHOOK_URL=http://localhost:3001/webhook/test
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## 🔒 Security Considerations

- Input validation on all API endpoints
- JSON payload validation and sanitization
- CORS configuration for frontend-backend communication
- Environment variable protection for sensitive data

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 📞 Contact

Built as a technical assignment for Dotix Technologies.

---

**Built with ❤️ for Dotix Technologies Assignment**
