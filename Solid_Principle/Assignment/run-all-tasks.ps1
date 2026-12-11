$ErrorActionPreference = 'Stop'
$assignmentDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectDir = Split-Path -Parent $assignmentDir
$outputDir = Join-Path $projectDir 'out'

New-Item -ItemType Directory -Force -Path $outputDir | Out-Null
$sources = @(Get-ChildItem -Path $assignmentDir -Recurse -Filter '*.java' |
    Where-Object { $_.FullName -notlike "$outputDir\*" } |
    ForEach-Object { $_.FullName })

javac -d $outputDir $sources
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$entryPoints = @(
    'task1.UserServiceDemo',
    'task2.ShippingCostDemo',
    'task3.BirdExample',
    'task3.MachineExample',
    'task4.AlertServiceCheck'
)

foreach ($entryPoint in $entryPoints) {
    Write-Host "`n--- $entryPoint ---"
    java -cp $outputDir $entryPoint
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
