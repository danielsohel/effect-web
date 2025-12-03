# אפקט (Effect) - Event Management System

A modern event management application built with Next.js and Express.js, featuring AI-powered assistance, document generation, and team management.

## Features

- **Dashboard** - Overview of events, statistics, and quick actions
- **Events Management** - Create, edit, and manage events with full details
- **Document Generation** - Generate Word documents from customizable templates
- **Workers Management** - Manage team members and assign them to events
- **Templates** - Upload and manage Word document templates
- **AI Assistant** - Built-in AI chat widget powered by OpenAI
- **Profile Settings** - User profile management with role display

## Tech Stack

### Frontend
- Next.js 16 (React)
- Tailwind CSS
- Lucide Icons
- RTL (Hebrew) support

### Backend
- Express.js
- SQLite (sql.js)
- OpenAI API integration
- Python (for document generation)
  - python-docx (Word document manipulation)
  - pdf2image + Poppler (thumbnail generation)
  - LibreOffice (DOCX to PDF conversion)

## Setup Instructions

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Python 3.8+ installed
- OpenAI API key (for AI chat feature)
- LibreOffice (for thumbnail generation - optional)

### 1. Clone the Repository

```bash
git clone https://github.com/danielsohel/effect-web.git
cd effect-web
```

### 2. Backend Setup

```bash
cd backend

# Install Node.js dependencies
npm install

# Install Python dependencies (required for document generation)
pip install python-docx pdf2image

# Create environment file
cp .env.example .env
# Or create .env manually with:
# OPENAI_API_KEY=your-openai-api-key-here

# Start the backend server
npm start
```

The backend will run on `http://localhost:3001`

### 3. Python Dependencies (Document Generation)

The backend uses Python scripts for document generation. Install the required packages:

```bash
# Required for document generation
pip install python-docx

# Optional - for thumbnail generation
pip install pdf2image
```

#### LibreOffice (Optional - for thumbnails)

LibreOffice is required for generating document thumbnails (converts DOCX to PDF to PNG).

**Windows:**
```bash
# Download and install from https://www.libreoffice.org/download/download/
# Or using winget:
winget install --id TheDocumentFoundation.LibreOffice
```

**macOS:**
```bash
brew install --cask libreoffice
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt install libreoffice
```

#### Poppler (Optional - for thumbnails)

Required by pdf2image for PDF to image conversion.

**Windows:**
1. Download from https://github.com/osber/poppler/releases
2. Extract and add the `bin` folder to your PATH

**macOS:**
```bash
brew install poppler
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt install poppler-utils
```

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will run on `http://localhost:3000`

### 5. Configure OpenAI API Key

To enable the AI chat assistant:

1. Get an API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. Open `backend/.env`
3. Replace `your-api-key-here` with your actual API key:
   ```
   OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx
   ```
4. Restart the backend server

## Project Structure

```
afekt-web/
├── backend/
│   ├── server.js              # Express server & API routes
│   ├── database.js            # SQLite database setup
│   ├── generate_docx.py       # Python script for document generation
│   ├── generate_thumbnail.py  # Python script for thumbnail generation
│   ├── .env                   # Environment variables
│   ├── uploads/               # Uploaded files (templates, images)
│   └── package.json
│
├── frontend/
│   ├── app/               # Next.js app router pages
│   │   ├── page.js        # Dashboard
│   │   ├── events/        # Events pages
│   │   ├── templates/     # Templates pages
│   │   ├── workers/       # Workers pages
│   │   ├── settings/      # Settings page
│   │   └── layout.js      # Root layout
│   │
│   ├── components/
│   │   ├── layout/        # Sidebar, Header
│   │   └── ui/            # Reusable UI components
│   │
│   ├── contexts/          # React contexts
│   ├── lib/               # API utilities
│   └── package.json
│
└── README.md
```

## API Endpoints

### Events
- `GET /api/events` - Get all events
- `POST /api/events` - Create event
- `GET /api/events/:id` - Get event by ID
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

### Workers
- `GET /api/workers` - Get all workers
- `POST /api/workers` - Create worker
- `PUT /api/workers/:id` - Update worker
- `DELETE /api/workers/:id` - Delete worker

### Templates
- `GET /api/templates` - Get all templates
- `POST /api/templates/upload` - Upload template
- `DELETE /api/templates/:id` - Delete template

### Documents
- `POST /api/generate-document` - Generate document from template

### Profile
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update profile
- `POST /api/profile/image` - Upload profile image

### AI Chat
- `POST /api/chat` - Send message to AI assistant

## License

© 2024 אפקט v1.0 - All Rights Reserved
