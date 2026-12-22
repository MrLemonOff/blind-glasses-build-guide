@echo off
title Blind glasses guide
if not exist "%~dp0guide\index.html" (
  echo The guide was not found.
  echo Keep this file in the blindglasses folder, next to the "guide" folder.
  pause
  exit /b 1
)
start "" "%~dp0guide\index.html"
exit /b 0
