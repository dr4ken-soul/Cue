<#
.SYNOPSIS
  Native end-to-end check of the installed Cue desktop app on Windows, through
  Windows UI Automation (the accessibility tree that screen readers use).

.DESCRIPTION
  Finds the running cue.exe window, presses each primary navigation button by
  its accessible name, and checks that the screen's level-1 heading, as
  exposed to assistive technology, matches the surface. A screenshot of each
  surface is saved, and a small JPEG copy is printed to the log as base64
  between markers so the evidence survives without downloading artifacts.
  Nothing is clicked by coordinates and no debugging port is opened: this is
  the shipped installer build, driven the way a screen reader user would.

.PARAMETER ProcessId
  Process id of the running cue.exe.
#>
param([Parameter(Mandatory = $true)][int]$ProcessId)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes, System.Windows.Forms, System.Drawing
$ae = [System.Windows.Automation.AutomationElement]
$scope = [System.Windows.Automation.TreeScope]
$out = Join-Path (Get-Location) 'native-evidence'
New-Item -ItemType Directory -Force $out | Out-Null

$surfaces = @(
  @{ Nav = 'Overview'; Heading = 'Follow the route states, not just the first page.' },
  @{ Nav = 'Setup'; Heading = 'Setup and manifest review' },
  @{ Nav = 'Night Shift'; Heading = 'Night Shift' },
  @{ Nav = 'Evidence Folio'; Heading = 'Evidence Folio / Morning Report' }
)

<#
.SYNOPSIS
  Wait for an element under a parent that matches a condition.
#>
function Wait-Element($parent, $condition, [int]$seconds = 30) {
  $end = (Get-Date).AddSeconds($seconds)
  while ((Get-Date) -lt $end) {
    $found = $parent.FindFirst($scope::Descendants, $condition)
    if ($found) { return $found }
    Start-Sleep -Milliseconds 500
  }
  return $null
}

# UIA HeadingLevel property (id 30173); level 1 is the value 80051. Older managed
# UIA clients may not know it, so the ARIA level and tree order are fallbacks.
$headingLevelProperty = [System.Windows.Automation.AutomationProperty]::LookupById(30173)

<#
.SYNOPSIS
  Names of the elements the accessibility tree reports as level-1 headings.
#>
function Get-Level1Headings($window) {
  $all = $window.FindAll($scope::Descendants, [System.Windows.Automation.Condition]::TrueCondition)
  $level1 = @(); $anyHeading = @()
  foreach ($el in $all) {
    $info = $el.Current
    if ($info.LocalizedControlType -ne 'heading') { continue }
    $name = $info.Name.Trim()
    $anyHeading += $name
    $level = if ($headingLevelProperty) { $el.GetCurrentPropertyValue($headingLevelProperty) } else { $null }
    if ($level -eq 80051 -or $info.AriaProperties -match 'level=1') { $level1 += $name }
  }
  if ($level1.Count -gt 0 -or -not $headingLevelProperty) { return ,$level1 }
  # Level not exposed: report the first heading in reading order.
  return ,@($anyHeading | Select-Object -First 1)
}

<#
.SYNOPSIS
  Save a full-screen capture and print a small JPEG copy to the log.
#>
function Save-Capture([string]$name) {
  $b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
  $bmp = New-Object System.Drawing.Bitmap $b.Width, $b.Height
  [System.Drawing.Graphics]::FromImage($bmp).CopyFromScreen($b.Location, [System.Drawing.Point]::Empty, $b.Size)
  $bmp.Save((Join-Path $out "$name.png"))
  $w = [Math]::Min(1280, $b.Width); $h = [int]($b.Height * $w / $b.Width)
  $small = New-Object System.Drawing.Bitmap $bmp, $w, $h
  $jpeg = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
  $params = New-Object System.Drawing.Imaging.EncoderParameters 1
  $params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 70L
  $ms = New-Object System.IO.MemoryStream
  $small.Save($ms, $jpeg, $params)
  Write-Output "CUE-CAPTURE-BEGIN $name"
  Write-Output ([Convert]::ToBase64String($ms.ToArray()))
  Write-Output "CUE-CAPTURE-END $name"
}

$window = Wait-Element $ae::RootElement (New-Object System.Windows.Automation.PropertyCondition($ae::ProcessIdProperty, $ProcessId)) 60
if (-not $window) { throw "No UI Automation window found for cue.exe (pid $ProcessId)." }
"window: name='$($window.Current.Name)' class='$($window.Current.ClassName)' framework='$($window.Current.FrameworkId)'"
try { $window.SetFocus() } catch { "focus: not available on this desktop session; continuing without it" }

$navCondition = New-Object System.Windows.Automation.AndCondition(
  (New-Object System.Windows.Automation.PropertyCondition($ae::ControlTypeProperty, [System.Windows.Automation.ControlType]::Group)),
  (New-Object System.Windows.Automation.PropertyCondition($ae::NameProperty, 'Primary')))
$nav = Wait-Element $window $navCondition 60
if (-not $nav) {
  $nav = Wait-Element $window (New-Object System.Windows.Automation.PropertyCondition($ae::NameProperty, 'Primary')) 10
}
if (-not $nav) { throw 'The Primary navigation landmark is not in the accessibility tree.' }

$results = @()
$failed = 0
foreach ($s in $surfaces) {
  $btnCondition = New-Object System.Windows.Automation.AndCondition(
    (New-Object System.Windows.Automation.PropertyCondition($ae::ControlTypeProperty, [System.Windows.Automation.ControlType]::Button)),
    (New-Object System.Windows.Automation.PropertyCondition($ae::NameProperty, $s.Nav)))
  $button = Wait-Element $nav $btnCondition 15
  if (-not $button) { throw "Navigation button '$($s.Nav)' is not in the accessibility tree." }
  $button.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke()
  $headings = @()
  $end = (Get-Date).AddSeconds(15)
  do {
    Start-Sleep -Milliseconds 500
    $headings = Get-Level1Headings $window
  } while (((Get-Date) -lt $end) -and -not ($headings.Count -eq 1 -and $headings[0] -eq $s.Heading))
  $ok = ($headings.Count -eq 1 -and $headings[0] -eq $s.Heading)
  if (-not $ok) { $failed++ }
  $slug = $s.Nav.ToLower().Replace(' ', '-')
  Save-Capture $slug
  "{0} {1}: level-1 headings = {2}" -f ($(if ($ok) { 'PASS' } else { 'FAIL' })), $s.Nav, ($headings -join ' | ')
  $results += [pscustomobject]@{ surface = $s.Nav; ok = $ok; headings = $headings; screenshot = "$slug.png" }
}

$os = Get-ComputerInfo -Property OsName, OsVersion, OsBuildNumber, OsArchitecture
[pscustomobject]@{
  at = (Get-Date).ToUniversalTime().ToString('o')
  method = 'Windows UI Automation on the installed cue.exe'
  os = $os
  window = $window.Current.Name
  results = $results
} | ConvertTo-Json -Depth 5 | Set-Content (Join-Path $out 'native-e2e.json')
Get-Content (Join-Path $out 'native-e2e.json')
if ($failed -gt 0) { throw "$failed surface(s) failed the native check." }
