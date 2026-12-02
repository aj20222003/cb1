# DPM-101 Course Helpdesk Chatbot

An AI-powered course helpdesk chatbot that answers student questions using four official DPM-101 course documents. Built with React, Flask, Google Gemini API, and Upstash Redis.

## Live Application

- **Frontend:** [Add your deployed frontend URL]
- **Backend:** https://cb1-hbrd.vercel.app
- **GitHub Repository:** https://github.com/aj20222003/cb1

## Features

- **AI-powered responses:** Uses the Google Gemini API to answer student questions.
- **Document-grounded answers:** Answers are generated using four official course documents.
- **Policy prioritization:** Uses the latest active grading policy when documents conflict.
- **Conversation history:** Supports follow-up questions within the same conversation.
- **Redis caching:** Stores repeated question responses to reduce unnecessary Gemini API calls.
- **Cache expiration:** Cached answers expire after 24 hours.
- **Usage statistics:** Tracks total questions, Gemini API calls, and cached answers.
- **Loading indicator:** Displays a typing animation while the chatbot generates a response.
- **Error handling:** Provides user-friendly messages for API errors and rate limits.
- **Source awareness:** Identifies the course documents used to support answers.
- **Restricted knowledge:** Responds with "This is not mentioned in the course documents." when the requested information is not covered.

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Backend
- Python
- Flask
- Flask-CORS
- Google Gemini API
- Requests

### Database and Caching
- Upstash Redis (REST API)

### Deployment
- Vercel (Frontend and Backend)

## Project Architecture

1. The student enters a question through the React interface.
2. React sends the question and conversation history to the Flask backend.
3. The backend checks Upstash Redis for a previously cached answer.
4. If a cached answer exists, it is returned without calling Gemini.
5. If there is a cache miss, the backend sends the question and the loaded course-document context to Gemini.
6. Gemini generates a response based on the supplied documents.
7. The response is stored in Redis for 24 hours.
8. The frontend displays the answer.

## Knowledge Base

The chatbot uses four official course documents:

- `01_course_handbook.txt`
- `02_grading_policy_v1.txt`
- `03_grading_policy_v2.txt`
- `04_exam_rules_and_faq.txt`

The backend loads these documents and combines their contents into a knowledge context supplied to Gemini.

**Important:** This implementation uses document-based context injection. It does not currently use document chunking, embeddings, semantic search, or a vector database.

When policies conflict, the backend instructions prioritize the latest active policy.

## Caching and Statistics

Upstash Redis is used to cache responses and maintain usage counters.

| Statistic | Description |
|---|---|
| Total Questions | Total questions submitted |
| Gemini API Calls | Actual Gemini API calls made |
| Cached Answers | Responses served from cache |

Cached responses have a time-to-live (TTL) of 24 hours.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend health check |
| POST | `/chat` | Processes student questions |
| GET | `/stats` | Returns usage statistics |

## Local Installation

### Prerequisites
- Python 3
- Node.js and npm
- Google Gemini API key
- Upstash Redis account

### 1. Clone the repository

```bash
git clone https://github.com/aj20222003/cb1.git
cd cb1
```

### 2. Set up the backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the `backend` directory:

```env
GEMINI_API_KEY=your_gemini_api_key
UPSTASH_REDIS_REST_URL=your_upstash_redis_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token
```

Start the backend:

```bash
python app.py
```

The Flask backend runs locally at:

`http://127.0.0.1:5000`

### 3. Set up the frontend

Open another terminal:

```bash
cd my-chat
npm install
npm run dev
```

Open the local Vite URL displayed in the terminal.

Configure the frontend API URL to point to your local or deployed backend, as appropriate.

## Environment Variables

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Authenticates requests to Gemini |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST endpoint |
| `UPSTASH_REDIS_REST_TOKEN` | Authenticates Redis requests |

Never commit `.env` files or expose API credentials in frontend code.

## Future Improvements

- Implement document chunking and semantic retrieval.
- Integrate embeddings and a vector database.
- Add administrator authentication for usage statistics.
- Improve source-level citations and document retrieval.
- Add automated backend and frontend tests.

## Author

**Aadil Juraid S.**

- GitHub: https://github.com/aj20222003
- LinkedIn: https://linkedin.com/in/aadil-juraid-56ab64274



# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
