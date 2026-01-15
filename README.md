# RTSP Livestream Overlay Web Application

A web application that plays livestream video from an RTSP source and allows users to create, manage, and display custom overlays on top of the video in real time.

## Features

- **Livestream Playback**: Play RTSP streams (via conversion to browser-compatible formats)
- **Overlay Management**: Create, edit, and delete text and image overlays
- **Real-time Positioning**: Drag-and-drop overlays to position them anywhere on the video
- **Resizable Overlays**: Resize overlays dynamically
- **CRUD APIs**: Full backend API for managing overlay configurations
- **Persistent Storage**: MongoDB database for storing overlay settings

## Technology Stack

- **Backend**: Python Flask
- **Database**: MongoDB
- **Frontend**: React
- **Video Streaming**: HTML5 video player with RTSP conversion support

## Prerequisites

- Python 3.8 or higher
- Node.js 16 or higher
- MongoDB (local installation or MongoDB Atlas account)
- For RTSP streaming: RTSP.me account or similar service, or FFmpeg for local conversion

## Installation

### Setup Instructions (Frontend & Backend)
## 1️⃣ Backend Setup

Navigate to backend directory:

cd backend

Create and activate virtual environment:

python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate


Install dependencies:

pip install -r requirements.txt


Configure environment variables:

MONGO_URI=mongodb://localhost:27017/
DB_NAME=rtsp_overlay_db


Ensure MongoDB is running.

Start backend server:
python app.py


Backend runs at:
http://localhost:5000

## 2️⃣ Frontend Setup

Navigate to frontend directory:

cd frontend
Install dependencies:

npm install
Start frontend server:

npm start

Frontend runs at:
http://localhost:3000

2️⃣ Instructions to Run the Application Locally

Start MongoDB
Start the Flask backend (python app.py)
Start the React frontend (npm start)

Open browser at:
http://localhost:3000

3️⃣ How to Provide or Change the RTSP URL
Important Note

Browsers do not support RTSP directly. RTSP streams must be converted to HLS / MP4 / WebRTC.
Steps

Click the “Add” button in the header
Enter a video URL:
Converted RTSP stream (via RTSP.me or FFmpeg)

Direct MP4 or HLS URL
Click Save
Demo URLs

MP4:
https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4

HLS:
https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8

4️⃣ API Documentation (CRUD Endpoints)
Base URL
http://localhost:5000/api

Create Overlay

POST /api/overlays

{
  "type": "text",
  "content": "Live Stream",
  "position": { "x": 100, "y": 50 },
  "size": { "width": 200, "height": 50 }
}

Read Overlays

GET /api/overlays

Response:

[
  {
    "_id": "abc123",
    "type": "text",
    "content": "Live Stream",
    "position": { "x": 100, "y": 50 },
    "size": { "width": 200, "height": 50 }
  }
]

Update Overlay

PUT /api/overlays/{id}

{
  "position": { "x": 150, "y": 80 },
  "size": { "width": 250, "height": 60 }
}

Delete Overlay

DELETE /api/overlays/{id}

Response:

{
  "message": "Overlay deleted successfully"
}

5️⃣ User Guide (Livestream & Overlay Management)

Livestream Playback
Click Play to start the livestream
Use Pause and Volume control
Overlay Management
Add Overlay: Click + Add Overlay
Move Overlay: Drag overlay on the video
Resize Overlay: Drag resize handle
Update Overlay: Changes auto-save
Delete Overlay: Click delete icon in sidebar
Persistence: Overlays remain after page refresh (stored in MongoDB)

## Project Structure

```
RTSP Livestream Overlay Web Application/
├── backend/
│   ├── app.py                 # Flask application
│   ├── requirements.txt       # Python dependencies
│   └── .env.example          # Environment variables example
├── frontend/
│   ├── public/
│   │   └── index.html        # HTML template
│   ├── src/
│   │   ├── components/
│   │   │   ├── VideoPlayer.js      # Video player component
│   │   │   ├── VideoPlayer.css
│   │   │   ├── OverlayManager.js   # Overlay management component
│   │   │   ├── OverlayManager.css
│   │   │   ├── SettingsPanel.js    # Settings panel component
│   │   │   └── SettingsPanel.css
│   │   ├── App.js            # Main App component
│   │   ├── App.css
│   │   ├── index.js          # React entry point
│   │   └── index.css         # Global styles
│   └── package.json          # Node.js dependencies
└── README.md                 # This file
```
## Demo Video :- https://www.loom.com/share/d6f4b200a9e94fd1a240ec2511ba60db

