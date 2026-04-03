@echo off
echo Starting Backend Server...
start cmd /k "cd backend && title Backend && npm run dev"

echo Starting Frontend Server...
start cmd /k "cd frontend && title Frontend && npm run dev"

echo Both servers are starting in separate windows.
