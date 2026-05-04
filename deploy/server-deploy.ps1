# Yue-Ma-Dazi - Server-side deployment script
# Usage: On ECS Windows Server, run:
#   .\server-deploy.ps1 yue-ma-dazi-20260504-xxxxxx.zip
#   Or drag the zip file onto this script

param(
    [Parameter(Mandatory=$true)]
    [string]$ZipFile
)

$ErrorActionPreference = "Stop"
$appDir = "C:\app"
$backupDir = "C:\app-backup-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
$appName = "yue-ma-dazi"

Write-Host "========================================" -ForegroundColor Green
Write-Host "  Yue-Ma-Dazi - Server Deployment" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green

# 1. Check zip file exists
if (-not (Test-Path $ZipFile)) {
    Write-Host "Error: Cannot find $ZipFile" -ForegroundColor Red
    exit 1
}

# 2. Stop service
Write-Host "`n[1/4] Stopping service..." -ForegroundColor Cyan
pm2 stop $appName 2>$null
pm2 delete $appName 2>$null
Write-Host "  Service stopped" -ForegroundColor Green

# 3. Backup old version
Write-Host "`n[2/4] Backing up old version..." -ForegroundColor Cyan
if (Test-Path $appDir) {
    Move-Item -Path $appDir -Destination $backupDir
    Write-Host "  Backed up to $backupDir" -ForegroundColor Green
} else {
    Write-Host "  No old version, skipping" -ForegroundColor Yellow
}

# 4. Extract new version
Write-Host "`n[3/4] Extracting new version..." -ForegroundColor Cyan
$tempExtract = "C:\_deploy_temp"
if (Test-Path $tempExtract) { Remove-Item -Recurse -Force $tempExtract }
Expand-Archive -Force -Path $ZipFile -DestinationPath $tempExtract
# Zip contains yue-ma-dazi/ folder, rename to app
if (Test-Path "$tempExtract\yue-ma-dazi") {
    Move-Item -Path "$tempExtract\yue-ma-dazi" -Destination $appDir
    Remove-Item -Recurse -Force $tempExtract
} elseif (Test-Path "$tempExtract\app") {
    Move-Item -Path "$tempExtract\app" -Destination $appDir
    Remove-Item -Recurse -Force $tempExtract
} else {
    Write-Host "  Extract failed! Expected folder not found. Rolling back..." -ForegroundColor Red
    Remove-Item -Recurse -Force $tempExtract -ErrorAction SilentlyContinue
    if (Test-Path $backupDir) {
        Move-Item -Path $backupDir -Destination $appDir
        Write-Host "  Rolled back" -ForegroundColor Yellow
    }
    exit 1
}
Write-Host "  Extracted to $appDir" -ForegroundColor Green

# 5. Start service
Write-Host "`n[4/4] Starting service..." -ForegroundColor Cyan
Push-Location $appDir
pm2 start ecosystem.config.js
pm2 save
Pop-Location

# Verify
Start-Sleep -Seconds 3
Write-Host "`n========================================" -ForegroundColor Green
Write-Host "  Deployment complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
pm2 list
Write-Host ""
Write-Host "  URL: http://121.41.188.210:3000" -ForegroundColor Cyan
Write-Host "  Logs: pm2 logs $appName" -ForegroundColor Cyan
Write-Host "  Status: pm2 status" -ForegroundColor Cyan
Write-Host ""
Write-Host "  To rollback:" -ForegroundColor Yellow
Write-Host "    pm2 stop $appName; pm2 delete $appName" -ForegroundColor White
Write-Host "    Remove-Item -Recurse -Force $appDir" -ForegroundColor White
Write-Host "    Move-Item -Path $backupDir -Destination $appDir" -ForegroundColor White
Write-Host "    cd $appDir; pm2 start ecosystem.config.js" -ForegroundColor White
