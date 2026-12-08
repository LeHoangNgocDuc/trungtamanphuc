@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Smart Hình Học - đang khởi động tại http://localhost:5173 ...
echo Để dừng máy chủ, nhấn Ctrl+C trong cửa sổ này.
where node >nul 2>nul
if errorlevel 1 (
  echo [Thông báo] Chưa phát hiện Node.js trong PATH - tự động chạy máy chủ nội bộ PowerShell.
  start "" "http://localhost:5173"
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\serve.ps1"
  pause
  exit /b 0
)
start "" "http://localhost:5173"
call npm run dev
pause
