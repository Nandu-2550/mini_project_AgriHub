# AgriHub

## Prerequisites
- Node 18+
- Python 3.10+
- MongoDB Atlas free account

## Setup
1. Copy `.env.example` to `.env` in the root folder and fill in your actual values.
2. Ensure you have the `MONGO_URI` set and a valid `OPENWEATHER_API_KEY`.

## Run Services
1. Install all dependencies from root:
   ```bash
   npm run install:all
   ```
2. Start the React frontend and Node backend:
   ```bash
   npm run dev
   ```

## Run AI Engine Separately
Open a separate terminal to run the AI engine:
```bash
cd ai-engine
pip install -r requirements.txt
uvicorn main:app --reload
```

## PWA Install
Open `http://localhost:5176` in Chrome on your mobile device (or via desktop simulation) and look for the install prompt.
