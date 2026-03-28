#To open backend and frontend with server
Start_IntruDeteX.bat:

@echo off
title IntruDeteX IDS Server
color 0A
echo Starting IntruDeteX IDS...
cd /d C:\Users\Admin\Desktop\ids-project\backend
call venv\Scripts\activate
python app.py
pause



