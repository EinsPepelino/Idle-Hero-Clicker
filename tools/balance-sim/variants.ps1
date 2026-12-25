$ErrorActionPreference = "Stop"

# Vergleicht Balance-Varianten (mehrere Patches pro Variante) mit der 6h-Simulation.
# Jede Variante läuft in einer Wegwerf-Sandbox, die echten Dateien bleiben unberührt.

$variants = @(
  @{
    name = "Basis (HP 1.50, Kosten 1.23)"
    patches = @()
  },
  @{
    name = "HP 1.35 + Kosten 1.25"
    patches = @(
      @{ file = "src/data/combat.ts"; old = "ZONE_HP_GROWTH = 1.5"; new = "ZONE_HP_GROWTH = 1.35" },
      @{ file = "src/data/adventurers.ts"; old = "ADVENTURER_COST_GROWTH = 1.23"; new = "ADVENTURER_COST_GROWTH = 1.28" }
    )
  },
  @{
    name = "HP 1.35 + Kosten 1.26"
    patches = @(
      @{ file = "src/data/combat.ts"; old = "ZONE_HP_GROWTH = 1.5"; new = "ZONE_HP_GROWTH = 1.35" },
      @{ file = "src/data/adventurers.ts"; old = "ADVENTURER_COST_GROWTH = 1.23"; new = "ADVENTURER_COST_GROWTH = 1.26" }
    )
  },
  @{
    name = "HP 1.35 + Kosten 1.27"
    patches = @(
      @{ file = "src/data/combat.ts"; old = "ZONE_HP_GROWTH = 1.5"; new = "ZONE_HP_GROWTH = 1.35" },
      @{ file = "src/data/adventurers.ts"; old = "ADVENTURER_COST_GROWTH = 1.23"; new = "ADVENTURER_COST_GROWTH = 1.27" }
    )
  },
  @{
    name = "HP 1.35 + Kosten 1.28"
    patches = @(
      @{ file = "src/data/combat.ts"; old = "ZONE_HP_GROWTH = 1.5"; new = "ZONE_HP_GROWTH = 1.40" },
      @{ file = "src/data/adventurers.ts"; old = "ADVENTURER_COST_GROWTH = 1.23"; new = "ADVENTURER_COST_GROWTH = 1.28" }
    )
  }
)

foreach ($variant in $variants) {
  Remove-Item -Recurse -Force "sim-sandbox" -ErrorAction SilentlyContinue
  New-Item -ItemType Directory "sim-sandbox" | Out-Null
  Copy-Item -Recurse "src" "sim-sandbox/src"

  $sim = [System.IO.File]::ReadAllText("tools/balance-sim/sim.ts")
  [System.IO.File]::WriteAllText("sim-sandbox/sim.ts", $sim.Replace("../../src/", "./src/"))

  foreach ($patch in $variant.patches) {
    $path = Join-Path "sim-sandbox" $patch.file
    $content = [System.IO.File]::ReadAllText($path)
    $patched = $content.Replace($patch.old, $patch.new)
    if ($patched -eq $content) { throw "Patch ohne Wirkung: $($patch.old)" }
    [System.IO.File]::WriteAllText($path, $patched)
  }

  & "node_modules\.bin\esbuild.cmd" "sim-sandbox/sim.ts" --bundle --platform=node --format=esm --outfile="sim-sandbox/out.mjs" | Out-Null

  Write-Output ""
  Write-Output "### $($variant.name)"

  $lines = & node "sim-sandbox/out.mjs"
  $lines | Where-Object { $_ -match "Beste Zone" } | ForEach-Object { Write-Output "  $_" }
}

Remove-Item -Recurse -Force "sim-sandbox" -ErrorAction SilentlyContinue
