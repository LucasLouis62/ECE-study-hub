@echo off
title Big Data Framework - Study Hub
echo Starting Big Data Framework Study Hub on http://localhost:5173 ...
cd /d "%~dp0study-app"
start "" http://localhost:5173
npm.cmd run dev
