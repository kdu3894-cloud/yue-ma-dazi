# Yue-Ma-Dazi - Local packaging script
# Usage: Run from project root: .\deploy\package.ps1

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Green
Write-Host "  Yue-Ma-Dazi - Production Packaging" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green

# 1. Install deps if needed
Write-Host "`n[1/5] Checking dependencies..." -ForegroundColor Cyan
if (-not (Test-Path "node_modules")) {
    Write-Host "  Installing dependencies..." -ForegroundColor Yellow
    npm install
}

# 2. Build
Write-Host "`n[2/5] Building project..." -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "  Build failed!" -ForegroundColor Red
    exit 1
}
Write-Host "  Build complete" -ForegroundColor Green

# 3. Copy static files to standalone
Write-Host "`n[3/5] Copying static assets..." -ForegroundColor Cyan
$standalone = ".next\standalone\yue-ma-dazi"

# Clean old static files
if (Test-Path "$standalone\.next\static") {
    Remove-Item -Recurse -Force "$standalone\.next\static"
}
Copy-Item -Recurse -Force ".next\static" "$standalone\.next\static"

# Public directory (QR codes, etc.)
if (Test-Path "$standalone\public") {
    Remove-Item -Recurse -Force "$standalone\public"
}
Copy-Item -Recurse -Force "public" "$standalone\public"

# Production env config
Copy-Item -Force "deploy\.env" "$standalone\.env"

# PM2 config
Copy-Item -Force "deploy\ecosystem.config.js" "$standalone\ecosystem.config.js"

Write-Host "  Assets copied" -ForegroundColor Green

# 4. Package as zip
Write-Host "`n[4/5] Creating zip package..." -ForegroundColor Cyan
$zipName = "yue-ma-dazi-$(Get-Date -Format 'yyyyMMdd-HHmmss').zip"
$zipPath = "deploy\$zipName"

if (Test-Path $zipPath) {
    Remove-Item -Force $zipPath
}

# Enter standalone dir to avoid nested paths in zip
Push-Location ".next\standalone"
Compress-Archive -Force -Path "yue-ma-dazi" -DestinationPath "..\..\$zipPath"
Pop-Location

$zipSize = [math]::Round((Get-Item $zipPath).Length / 1MB, 1)
Write-Host "  Package created: $zipPath ($($zipSize)MB)" -ForegroundColor Green

# 5. Next steps
Write-Host "`n[5/5] Packaging complete!" -ForegroundColor Green
Write-Host "`n========================================" -ForegroundColor Green
Write-Host "  Next steps:" -ForegroundColor Yellow
Write-Host "  1. Upload to Baidu Netdisk, or use scp directly:"
Write-Host "     scp $zipPath administrator@121.41.188.210:D:\" -ForegroundColor White
Write-Host "  2. On server, run: .\server-deploy.ps1 $zipName" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Green
