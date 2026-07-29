@echo off
set PORT=8080
if not "%1"=="" set PORT=%1
 echo Opening PropertyTour360 static demo at http://localhost:%PORT%
python -m http.server %PORT% --directory dist
