$path = 'g:\Drive của tôi\Coding\Science_Game\game_js\density\density.css'
$lines = [System.IO.File]::ReadAllLines($path)

# Lines to skip (inventory-related CSS that is unused in the DOM)
$skipPrefixes = @(
    '/* =====================================',
    '   7. CARGO CONTROL',
    '=================================== */',
    '.density-inventory {',
    '    background: #FFFFFF;',
    '    border: 1px solid #F5E6C8;',
    '    border-radius: 16px;',
    '    padding: 20px;',
    '.inventory-header {',
    '    display: flex;',
    '    justify-content: space-between;',
    '    align-items: center;',
    '    gap: 12px;',
    '.inventory-header h2 {',
    '    font-size: 19px;',
    '.inventory-header p {',
    '    color: #8C8172;',
    '    font-size: 13px;',
    '    margin-top: 5px;',
    '/* ADD BARREL BUTTON */',
    '#add-barrel-btn {',
    '    background: #FFB52E;',
    '    color: #3D3428;',
    '    border: none;',
    '    border-radius: 9px;',
    '    padding: 11px 18px;',
    '    font-weight: 800;',
    '    cursor: pointer;',
    '#add-barrel-btn:hover {',
    '    background: #F09C12;',
    '/* OLD INVENTORY CONTAINER */',
    '.barrel-inventory {',
    '    min-height: 85px;',
    '    margin-top: 18px;',
    '    padding: 12px;',
    '    border: 2px dashed #F5D9A5;',
    '    border-radius: 12px;',
    '    display: flex;',
    '    flex-wrap: wrap;',
    '    gap: 12px;',
    '    align-items: center;',
    '.barrel-inventory .cargo-barrel {',
    '    position: relative;',
    '.empty-inventory {',
    '    width: 100%;',
    '    text-align: center;',
    '    color: #A69A89;',
    '    font-size: 13px;',
    '    pointer-events: none;',
    '/* RESET BUTTON */',
    '.reset-game-btn {',
    '    margin-top: 15px;',
    '    background: #FFF0D9;',
    '    color: #8B5A19;',
    '    border: none;',
    '    border-radius: 8px;',
    '    padding: 10px 16px;',
    '    font-weight: 700;',
    '    cursor: pointer;',
    '.reset-game-btn:hover {',
    '    background: #FFE4B8;',
)

# Build new content: drop the inventory block lines, keep button lines under a new header
$newLines = New-Object System.Collections.Generic.List[string]
$skipBlock = $false
$braceDepth = 0

foreach ($line in $lines) {
    $trimmed = $line.Trim()

    # Detect start of the CARGO CONTROL inventory section
    if ($trimmed -eq '/* =====================================' -and $lines[$Array.IndexOf($lines, $line) + 1] -eq '   7. CARGO CONTROL') {
        $skipBlock = $true
        continue
    }

    if ($skipBlock) {
        # Once we hit the BUTTONS-style reset-button closing, we are done skipping
        if ($trimmed -eq '.reset-game-btn:hover {' -or $trimmed -eq '    background: #FFE4B8;') {
            # end of skip block after this line
            $skipBlock = $false
            continue
        }
        continue
    }

    $newLines.Add($line)
}

# Insert the cleaned BUTTONS section right after the BARRELS section (before RESPONSIVE)
$buttonSection = @'
/* BUTTONS */

#add-barrel-btn {
    background: #FFB52E;
    color: #3D3428;

    border: none;
    border-radius: 9px;

    padding: 11px 18px;

    font-weight: 800;
    cursor: pointer;
}

#add-barrel-btn:hover {
    background: #F09C12;
}

.reset-game-btn {
    margin-top: 15px;

    background: #FFF0D9;
    color: #8B5A19;

    border: none;
    border-radius: 8px;

    padding: 10px 16px;

    font-weight: 700;
    cursor: pointer;
}

.reset-game-btn:hover {
    background: #FFE4B8;
}

'@

# Find insertion point: before '/* =====================================' of section 8 RESPONSIVE
$insertIdx = -1
for ($i = 0; $i -lt $newLines.Count; $i++) {
    if ($newLines[$i] -like '*8. RESPONSIVE*') {
        $insertIdx = $i
        break
    }
}

if ($insertIdx -ge 0) {
    $buttonSection.Split("`n") | ForEach-Object { $newLines.Insert($insertIdx, $_); $insertIdx++ }
}

[System.IO.File]::WriteAllLines($path, $newLines)
Write-Output 'DONE: ' + $newLines.Count + ' lines written'
