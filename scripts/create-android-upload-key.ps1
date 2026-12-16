# Run locally on a trusted Windows computer with JDK installed.
# This script generates a private Android upload key. NEVER commit or upload it.
$ErrorActionPreference = 'Stop'
$keytool = Get-Command keytool -ErrorAction SilentlyContinue
if (-not $keytool) {
  Write-Host "Java keytool is not installed. Install a supported JDK first, then rerun this script."
  exit 1
}
$folder = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Becoming-Private-Signing'
New-Item -ItemType Directory -Force -Path $folder | Out-Null
$keystore = Join-Path $folder 'becoming-upload-key.p12'
if (Test-Path $keystore) {
  Write-Host "A key already exists at $keystore"
  Write-Host "STOP: Do not overwrite your original signing key."
  exit 1
}
Write-Host "Creating a private Android upload key at: $keystore"
Write-Host "Choose and securely save the password when prompted. Do not share it in chat or GitHub."
& $keytool.Source -genkeypair -v -keystore $keystore -storetype PKCS12 -alias becoming-upload -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=Becoming Upload Key, OU=App Signing, O=Becoming, C=US'
if ($LASTEXITCODE -ne 0 -or -not (Test-Path $keystore)) {
  Write-Host "Key creation did not complete. Review errors before retrying."
  exit 1
}
Write-Host "Upload key created. Back up the file and password separately in private, secure locations."
Write-Host "Do not run this script again for an existing published app."
