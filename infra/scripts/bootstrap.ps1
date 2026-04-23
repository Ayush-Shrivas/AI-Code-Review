Copy-Item .env.example .env -ErrorAction SilentlyContinue
Copy-Item .\apps\backend\.env.example .\apps\backend\.env -ErrorAction SilentlyContinue
Copy-Item .\apps\frontend\.env.example .\apps\frontend\.env.local -ErrorAction SilentlyContinue
Write-Host "Environment templates copied."
