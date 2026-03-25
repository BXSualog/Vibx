@echo off
title VibX Dev Server
color 0D

echo ===================================================
echo               Starting VibX...
echo ===================================================
echo.
echo Launching the Expo server. 
echo Once it starts, use your keyboard to press "a" 
echo to start an Android emulator, or scan the QR code.
echo.

call npm start

echo.
pause
