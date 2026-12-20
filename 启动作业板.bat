@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist "作业板服务器.exe" (
  echo 未找到 作业板服务器.exe，请把更新包里的文件完整复制到本文件夹。
  pause
  exit /b 1
)
if not exist "作业板.html" (
  echo 未找到 作业板.html，请把更新包里的文件完整复制到本文件夹。
  pause
  exit /b 1
)
start "" "作业板服务器.exe"
exit /b 0
