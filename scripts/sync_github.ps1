param(
  [switch]$Watch,
  [string]$Message = ""
)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot
$gitExe = "C:\Program Files\Git\cmd\git.exe"

if (-not (Test-Path $gitExe)) {
  Write-Error "Git executable not found at $gitExe"
  exit 1
}

function Invoke-PortfolioGitSync([string]$commitMsg) {
  Push-Location $repoRoot
  try {
    $status = & $gitExe status --porcelain
    if (-not $status) {
      Write-Output "No local changes to sync with GitHub."
      return
    }

    & $gitExe add -A
    if ($LASTEXITCODE -ne 0) { throw "git add failed" }

    $staged = & $gitExe diff --cached --name-only
    if (-not $staged) {
      Write-Output "Working tree clean after staging."
      return
    }

    if ([string]::IsNullOrWhiteSpace($commitMsg)) {
      $stamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
      $commitMsg = "chore: auto-update portfolio ($stamp)"
    }

    & $gitExe commit -m $commitMsg
    if ($LASTEXITCODE -ne 0) { throw "git commit failed" }

    & $gitExe -c credential.interactive=never pull --rebase --autostash origin main 2>$null
    & $gitExe -c credential.interactive=never push -u origin main
    if ($LASTEXITCODE -ne 0) {
      Write-Warning "Committed locally, but push to origin/main requires GitHub login."
      exit 2
    }
    if ($env:NETLIFY_BUILD_HOOK) {
      try {
        Invoke-RestMethod -Method Post -Uri $env:NETLIFY_BUILD_HOOK -TimeoutSec 8 | Out-Null
      } catch {}
    }
    Write-Output "Synced latest portfolio changes to GitHub (origin/main)."
  } finally {
    Pop-Location
  }
}

if (-not $Watch) {
  Invoke-PortfolioGitSync $Message
  exit 0
}

Write-Output "Watching $repoRoot for file changes (Ctrl+C to stop)..."
$watcher = New-Object System.IO.FileSystemWatcher
$watcher.Path = $repoRoot
$watcher.IncludeSubdirectories = $true
$watcher.NotifyFilter = [System.IO.NotifyFilters]::FileName -bor [System.IO.NotifyFilters]::LastWrite -bor [System.IO.NotifyFilters]::DirectoryName
$watcher.EnableRaisingEvents = $true

$pending = $false
$lastEventAt = [DateTime]::MinValue

$action = {
  $fullPath = $Event.SourceEventArgs.FullPath
  if ($fullPath -match '[\\/]\.git([\\/]|$)') { return }
  $script:pending = $true
  $script:lastEventAt = [DateTime]::UtcNow
}

Register-ObjectEvent -InputObject $watcher -EventName Changed -Action $action | Out-Null
Register-ObjectEvent -InputObject $watcher -EventName Created -Action $action | Out-Null
Register-ObjectEvent -InputObject $watcher -EventName Deleted -Action $action | Out-Null
Register-ObjectEvent -InputObject $watcher -EventName Renamed -Action $action | Out-Null

try {
  while ($true) {
    Start-Sleep -Milliseconds 600
    if ($pending -and ([DateTime]::UtcNow - $lastEventAt).TotalSeconds -ge 2.5) {
      $pending = $false
      try {
        Invoke-PortfolioGitSync ""
      } catch {
        Write-Warning $_
      }
    }
  }
} finally {
  $watcher.EnableRaisingEvents = $false
  $watcher.Dispose()
}
