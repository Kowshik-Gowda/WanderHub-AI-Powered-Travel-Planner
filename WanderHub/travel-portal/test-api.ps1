# PowerShell script to test the Travel Portal API

# Step 1: Register a new user (or login to get a token)
Write-Host "Step 1: Registering user..." -ForegroundColor Yellow
$registerBody = @{
    name = "Test User"
    email = "test@example.com"
    password = "test123456"
} | ConvertTo-Json

try {
    $registerResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method POST -Body $registerBody -ContentType "application/json"
    $token = $registerResponse.token
    Write-Host "Registration successful! Token: $($token.Substring(0, 20))..." -ForegroundColor Green
} catch {
    # If user already exists, try to login
    Write-Host "User may already exist, trying to login..." -ForegroundColor Yellow
    $loginBody = @{
        email = "test@example.com"
        password = "test123456"
    } | ConvertTo-Json
    
    try {
        $loginResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
        $token = $loginResponse.token
        Write-Host "Login successful! Token: $($token.Substring(0, 20))..." -ForegroundColor Green
    } catch {
        Write-Host "Login failed: $_" -ForegroundColor Red
        exit 1
    }
}

# Step 2: Test the itinerary endpoint with authentication
Write-Host "`nStep 2: Testing itinerary generation..." -ForegroundColor Yellow
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

$itineraryBody = @{
    destination = "Paris"
    days = 3
    preferences = "culture, food, museums"
    budget = "moderate"
    origin = "New York"
    startDate = "2024-06-01"
    endDate = "2024-06-04"
} | ConvertTo-Json

try {
    $itineraryResponse = Invoke-RestMethod -Uri "http://localhost:5000/api/generate-itinerary" -Method POST -Headers $headers -Body $itineraryBody
    Write-Host "Itinerary generated successfully!" -ForegroundColor Green
    Write-Host "`nDestination: $($itineraryResponse.destination)" -ForegroundColor Cyan
    Write-Host "Days: $($itineraryResponse.days)" -ForegroundColor Cyan
    Write-Host "`nItinerary:" -ForegroundColor Cyan
    Write-Host $itineraryResponse.itinerary -ForegroundColor White
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host "Response: $($_.Exception.Response)" -ForegroundColor Red
}

