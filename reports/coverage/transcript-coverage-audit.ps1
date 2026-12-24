$ErrorActionPreference = 'Stop'

$cutoff = [datetime]'2026-04-01'
$pipeline = 'C:\Users\riven\MonPlanRetraiteTranscriptMaster'
$csvPath = Join-Path $pipeline 'statut_chaines_youtube.csv'
$cleanDir = Join-Path $pipeline 'cleaned_transcripts'
$rawDir = Join-Path $pipeline 'raw_transcripts'
$outputJson = Join-Path $PSScriptRoot 'transcript-coverage-raw.json'

$csvLines = Get-Content $csvPath
$rows = $csvLines |
  Select-Object -Skip 1 |
  ConvertFrom-Csv -Header 'Numero','Channel','Url','Status','VideosFound','RunId','TestDate','Notes' |
  Where-Object { $_.Channel -and $_.Channel.Trim() -ne '' }

$cleanFiles = Get-ChildItem $cleanDir -File
$rawFiles = Get-ChildItem $rawDir -File

function Get-Aliases([string]$name) {
  $aliases = [System.Collections.Generic.List[string]]::new()
  $aliases.Add($name)

  switch ($name) {
    'Adviice.ca' { $aliases.Add('adviice') }
    'CPA Money Mentor' {
      $aliases.Add('Your CPA Money Mentor')
      $aliases.Add('CPA Money Mentor')
    }
    'Danny Pero - WealthPoint' { $aliases.Add('Danny Pero - WealthPoint Canaccord Genuity') }
    'Eli the Money Guy' { $aliases.Add('Eli The Money Guy') }
    'Next Step Wealth' { $aliases.Add('Stefano Francescut - Next Step Wealth Management') }
    'Pathway Wealth - Chad Wiebe' { $aliases.Add('Pathway Wealth - Chad Wiebe CFP') }
    'Real Estate Tax Tips' { $aliases.Add('RealEstateTaxTips') }
    'Retirement 121' {
      $aliases.Add('All Things Retirement')
      $aliases.Add('All Things Retirement | Shaun Humphries, CFP®')
      $aliases.Add('All Things Retirement - Shaun Humphries, CFP®')
    }
    'The Wealthy Barber - Dave Chilton' { $aliases.Add('The Wealthy Barber') }
    'TMFG' { $aliases.Add('The McClelland Financial Group') }
    'Thomas Moncomble - Patrimoine' {
      $aliases.Add('Thomas Moncomble')
      $aliases.Add('Thomas Moncomble Patrimoine')
    }
    'Parallel Wealth' {
      $aliases.Add('parallelwealth')
      $aliases.Add('Parallel Wealth')
    }
    'Retraite Québec' { $aliases.Add('Retraite Quebec') }
    'Revenu Québec' { $aliases.Add('Revenu Quebec') }
    'Gouvernement du Québec' { $aliases.Add('Gouvernement du Quebec') }
  }

  return $aliases | Select-Object -Unique
}

function Parse-DateFromName([string]$name) {
  if ($name.Length -lt 10) { return $null }
  $raw = $name.Substring(0, 10)
  if ($raw -notmatch '^\d{4}-\d{2}-\d{2}$') { return $null }
  if ($raw -eq '0000-00-00') { return $null }
  return [datetime]::ParseExact($raw, 'yyyy-MM-dd', $null)
}

function Get-MatchedFiles($files, [string[]]$aliases) {
  foreach ($file in $files) {
    $rest = if ($file.Name.Length -gt 13) { $file.Name.Substring(13) } else { '' }
    foreach ($alias in ($aliases | Sort-Object Length -Descending)) {
      if ($rest.StartsWith($alias + ' - ')) {
        [pscustomobject]@{
          Name = $file.Name
          Date = Parse-DateFromName $file.Name
        }
        break
      }
    }
  }
}

$results = foreach ($row in $rows) {
  $aliases = Get-Aliases $row.Channel
  $matchedClean = @(Get-MatchedFiles $cleanFiles $aliases)
  $matchedRaw = @(Get-MatchedFiles $rawFiles $aliases)

  $cleanSince = @($matchedClean | Where-Object { $_.Date -and $_.Date -ge $cutoff })
  $rawSince = @($matchedRaw | Where-Object { $_.Date -and $_.Date -ge $cutoff })
  $latestClean = $matchedClean | Where-Object { $_.Date } | Sort-Object Date -Descending | Select-Object -First 1
  $unknownDated = @($matchedClean | Where-Object { -not $_.Date }).Count

  $coverage = 'A verifier'
  if ($row.Status -like '*INACTIF*') {
    $coverage = 'Inactif connu'
  } elseif ($row.Status -like '*0*R*ULTATS*') {
    $coverage = 'Aucune video longue detectee'
  } elseif ($latestClean -and $latestClean.Date -ge [datetime]'2026-07-01') {
    $coverage = 'Couverture recente visible'
  } elseif ($latestClean -and $latestClean.Date -ge [datetime]'2026-05-01') {
    $coverage = 'Couverture partielle visible'
  } elseif ($latestClean -and $latestClean.Date -ge $cutoff) {
    $coverage = 'Couverture minimale visible'
  } elseif ($matchedClean.Count -gt 0) {
    $coverage = 'Ancien contenu seulement'
  } else {
    $coverage = 'Aucune transcription locale trouvee'
  }

  [pscustomobject]@{
    Channel = $row.Channel
    Status = $row.Status
    TestDate = $row.TestDate
    VideosFound = $row.VideosFound
    CleanTotal = $matchedClean.Count
    CleanSinceApr1 = $cleanSince.Count
    RawSinceApr1 = $rawSince.Count
    LatestCleanDate = if ($latestClean) { $latestClean.Date.ToString('yyyy-MM-dd') } else { '' }
    LatestCleanFile = if ($latestClean) { $latestClean.Name } else { '' }
    UnknownDatedFiles = $unknownDated
    Coverage = $coverage
    Notes = $row.Notes
  }
}

$results |
  Sort-Object Channel |
  ConvertTo-Json -Depth 4 |
  Set-Content $outputJson -Encoding UTF8

Write-Output "Wrote $outputJson"
