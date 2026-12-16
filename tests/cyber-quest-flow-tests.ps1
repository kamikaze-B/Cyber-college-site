$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$html = Get-Content (Join-Path $root "cyber-quest.html") -Raw
$js = Get-Content (Join-Path $root "cyber-quest.js") -Raw
$data = Get-Content (Join-Path $root "cyber-quest-data.js") -Raw

function Assert-Marker([string]$name, [bool]$condition) {
  if (-not $condition) { throw "FAIL: $name" }
  Write-Output "PASS: $name"
}

Assert-Marker "five level declarations" (([regex]::Matches($data, "id: [1-5], title:")).Count -eq 5)
Assert-Marker "twenty-five question declarations" (([regex]::Matches($data, "q: \{")).Count -eq 25)
Assert-Marker "start opens first level" ($js -match "data-action=start.*startLevel\(0\)")
Assert-Marker "resume action exists" ($html -match 'data-action="continue"' -and $js -match "hasResumeProgress")
Assert-Marker "level result and next level action exist" ($html -match 'data-screen="level-result"' -and $js -match "showLevelResult" -and $js -match "data-action=next-level")
Assert-Marker "next question action is wired" ($html -match 'data-action="next"' -and $js -match "nextQuestion")
Assert-Marker "progress is persisted" ($js -match "localStorage" -and $js -match "state.questionIndex")
Assert-Marker "language controls exist" ($html -match 'data-lang="ru"' -and $html -match 'data-lang="en"' -and $js -match "applyCopy")
Assert-Marker "main site link exists" ($html -match 'href="index.html"')

Write-Output "PASS: cyber quest flow static checks"
