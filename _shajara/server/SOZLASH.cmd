@echo off
rem Shajara server: one-time setup (D1 + Worker + site link). ASCII only.
cd /d "%~dp0"
git pull
node sozlash.mjs
pause
