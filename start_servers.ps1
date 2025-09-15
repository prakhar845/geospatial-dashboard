Write-Host "Starting Interactive Geospatial Analysis Dashboard..." -ForegroundColor Green
Write-Host "Multi-State Spatial Analysis & Urban Planning" -ForegroundColor Yellow
Write-Host ""

# Start Backend Server
Write-Host "Starting Backend Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; python main.py"

# Wait a bit for backend to start
Start-Sleep -Seconds 5

# Start Frontend Server
Write-Host "Starting Frontend Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm start"

Write-Host ""
Write-Host "Both servers are starting..." -ForegroundColor Green
Write-Host "Backend: http://localhost:8000" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Features Available:" -ForegroundColor White
Write-Host "- Multi-State Spatial Analysis (10 Indian states)" -ForegroundColor Gray
Write-Host "- Urban Planning Suitability Assessment" -ForegroundColor Gray
Write-Host "- Buffer Zone, Hotspot, and Density Analysis" -ForegroundColor Gray
Write-Host "- Polygon-based Region Analysis" -ForegroundColor Gray
Write-Host "- Real-time Disaster Data Integration" -ForegroundColor Gray
Write-Host ""
Write-Host "Press any key to continue..." -ForegroundColor White
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
