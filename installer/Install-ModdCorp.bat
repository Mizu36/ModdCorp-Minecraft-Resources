@echo off
rem ModdCorp Required Assets installer for Society: Sunlit Cobblemon.
rem Everything below the marker line near the bottom is PowerShell (built into Windows)
set "INSTALLER_DIR=%~dp0"
set "INSTALLER_BAT=%~f0"
rem Keep "call exit" on the same line: the script may replace this file while it runs.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$s=[IO.File]::ReadAllText($env:INSTALLER_BAT); $m='#PS'+'-START'; Invoke-Expression $s.Substring($s.LastIndexOf($m)); exit $LASTEXITCODE" & call exit /b %%errorlevel%%
#PS-START
$ErrorActionPreference = 'Stop'

# ======================= DEVELOPER SETTINGS =======================

# Raise this by 1 whenever this file is changed.
# Older copies replace themselves with the latest release's copy only if its number is higher.
$InstallerVersion = 1
$InstallerAssetName = 'Install-ModdCorp.bat'

$GitHubRepo    = 'Mizu36/ModdCorp-Minecraft-Resources'
# Must match the file name attached to every GitHub release (no spaces; GitHub renames spaces to dots).
$AssetName     = 'ModdCorp-Required-Assets.zip'
# A zip with one of these names next to this installer is used instead of downloading.
$LocalZipNames = @('ModdCorp-Required-Assets.zip', 'ModdCorp Required Assets.zip')

# Only these folders (relative to the instance) are copied out of the zip.
$FoldersToInstall = @('config', 'kubejs\startup_scripts', 'kubejs\client_scripts', 'resourcepacks')

# Third-party mods downloaded from their official host into "mods" (never bundled with this installer).
# Replaces: other jars matching this pattern are removed so two versions are never loaded together.
# Sha512: published with each file on Modrinth; update it together with FileName and Url.
$ModDownloads = @(
    @{
        Name     = 'Simple Voice Chat 2.6.22 (Forge 1.20.1)'
        FileName = 'voicechat-forge-1.20.1-2.6.22.jar'
        Url      = 'https://cdn.modrinth.com/data/9eGKb6K1/versions/S11m0QIb/voicechat-forge-1.20.1-2.6.22.jar'
        Sha512   = '23c8b3a593fe506af8d8e0edc0afb45349777d5cdea41ffc3fa99afc2e3b9bc7770bb9951f674017ea5b3c23e111b0c6031ebd61820c9a0b5191e3992d9c8798'
        Replaces = 'voicechat-forge-*.jar'
    }
)

# Resource packs to enable in this order, replacing the existing selection.
$ResourcePacks = @(
    'vanilla',
    'mod_resources',
    'file/sunlit_overrides.zip',
    'file/Lopy-Create-Pipez.zip',
    'file/glow_up-1.5-1.20.1.zip',
    'file/JourneyMap Extended Mob Icons v2.0.zip',
    'file/updated_aquaculture-1.1.zip',
    'file/MobCrates_1.20.1_v1.zip',
    'file/JadeStardewValleyTheme.zip',
    'file/Stardew_plaques v1.0.zip',
    'file/CreateSophBackpacks.zip',
    'file/Fairy Wings Elytra.zip',
    'file/Better_Cats_V0.09.zip',
    'file/Create Style for Refined Storage.zip',
    'file/DerpWood.zip',
    'file/BCG x AllTheMons 1.2.0.zip',
    'file/RCT Trainers+ [1.5] v1.4.zip',
    'file/Cobblemon - Icons for JourneyMap.zip',
    'generated/fragmentum_layer',
    'Moonlight Mods Dynamic Assets',
    'pasturefix',
    'resources/Cobblemon Move Effects Backport 1.1.zip',
    'resources/ModdCorp Data Pack.zip',
    'resources/literally_just_celesteela.zip',
    'resources/sunlit-mons-5.0.zip',
    'file/SocietyCoins.zip',
    'file/ModdCorp Asset Pack.zip',
    'file/ModdCorp Trainer Pack.zip'
)

# Files to delete from the instance on every install, relative to the instance folder.
# Add scripts you have removed or merged so stale copies don't linger and crash the pack. Missing files are ignored.
# Example: 'kubejs\startup_scripts\cobblemon\oldScript.js'
$FilesToDelete = @(
    'kubejs\server_scripts\moddcorp\regionProtectionCommands.js',
    'kubejs\server_scripts\moddcorp\battleMusicLoop.js',
    'kubejs\server_scripts\moddcorp\gymGauntlet.js',
    'kubejs\server_scripts\moddcorp\npcBattleWatchdog.js',
    'kubejs\server_scripts\moddcorp\playerLevelCapRecovery.js',
    'kubejs\server_scripts\moddcorp\rulesCommand.js',
    'kubejs\server_scripts\moddcorp\townsfolk.js',
    'kubejs\server_scripts\moddcorp\townsfolkDialogData.js',
    'kubejs\server_scripts\moddcorp\moddcorpNpcs.js'
)

# Folders to delete recursively on every install, relative to the instance folder.
# All contents are deleted. Missing folders are ignored.
# Example: 'kubejs\startup_scripts\cobblemon\obsolete'
$FoldersToDelete = @(
    'kubejs\server_scripts\moddcorp\league_podium'
)

# Instance folder name; "Name (1)", "Name (2)" copies are also found (lowest number first).
$InstanceName = 'Society Sunlit Cobblemon'
# Last-resort loose match if nothing above is found (wildcards allowed).
$InstanceNamePattern = '*Society*Cobblemon*'

# ===================== END DEVELOPER SETTINGS =====================

function Test-Instance($dir) {
    return (Test-Path -LiteralPath (Join-Path $dir 'mods') -PathType Container) -and
           (Test-Path -LiteralPath (Join-Path $dir 'kubejs') -PathType Container)
}

# Launchers such as Prism keep the game files in a "minecraft" or ".minecraft" subfolder of the instance.
function Get-InstanceRoot($dir) {
    foreach ($candidate in @($dir, (Join-Path $dir 'minecraft'), (Join-Path $dir '.minecraft'))) {
        if ((Test-Path -LiteralPath $candidate -PathType Container) -and (Test-Instance $candidate)) { return $candidate }
    }
    return $null
}

# Within one launcher folder: the exact name wins, then names containing it ("Name (1)", "Name (2)", ...)
# with the lowest number first, then the loose wildcard pattern.
function Find-InLauncherFolder($folder) {
    $dirs = @(Get-ChildItem -LiteralPath $folder -Directory)
    $exact = $dirs | Where-Object { $_.Name -eq $InstanceName }
    foreach ($d in $exact) { $r = Get-InstanceRoot $d.FullName; if ($r) { return $r } }

    $numbered = @($dirs | Where-Object { $_.Name.IndexOf($InstanceName, [StringComparison]::OrdinalIgnoreCase) -ge 0 } | ForEach-Object {
        $n = [int]::MaxValue
        if ($_.Name -match '\((\d+)\)\s*$') { $n = [int]$Matches[1] }
        [pscustomobject]@{ Dir = $_; Number = $n }
    } | Sort-Object Number, @{ Expression = { $_.Dir.Name } })
    foreach ($c in $numbered) { $r = Get-InstanceRoot $c.Dir.FullName; if ($r) { return $r } }

    foreach ($d in ($dirs | Where-Object { $_.Name -like $InstanceNamePattern })) {
        $r = Get-InstanceRoot $d.FullName; if ($r) { return $r }
    }
    return $null
}

function Find-Instances {
    # 1. The folder this installer is in
    $here = Get-InstanceRoot $env:INSTALLER_DIR
    if ($here) { return @($here) }

    # 2. Launcher instance folders (default CurseForge location first)
    $launcherFolders = @(
        (Join-Path $env:USERPROFILE 'curseforge\minecraft\Instances'),
        (Join-Path $env:SystemDrive 'CurseForge\Instances'),
        (Join-Path $env:USERPROFILE 'Documents\Curse\Minecraft\Instances'),
        (Join-Path $env:APPDATA 'PrismLauncher\instances'),
        (Join-Path $env:APPDATA 'ModrinthApp\profiles'),
        (Join-Path $env:APPDATA 'com.modrinth.theseus\profiles'),
        (Join-Path $env:APPDATA 'ATLauncher\instances'),
        (Join-Path $env:APPDATA 'gdlauncher_carbon\data\instances'),
        (Join-Path $env:APPDATA 'GDLauncher\instances')
    )
    $results = @()
    foreach ($folder in $launcherFolders) {
        if (-not (Test-Path -LiteralPath $folder -PathType Container)) { continue }
        $root = Find-InLauncherFolder $folder
        if ($root -and ($results -notcontains $root)) { $results += $root }
    }
    return $results
}

function Exit-WithMessage($message, $code) {
    Write-Host ''
    Write-Host $message
    if (-not $env:INSTALLER_NOPAUSE) { Read-Host 'Press Enter to close' | Out-Null }
    exit $code
}

# Returns $true after replacing this file with a newer released copy. Any failure keeps the current copy.
function Update-Installer {
    $download = Join-Path ([IO.Path]::GetTempPath()) ('moddcorp_update_' + [Guid]::NewGuid().ToString('N'))
    try {
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        $ProgressPreference = 'SilentlyContinue'
        $url = "https://github.com/$GitHubRepo/releases/latest/download/$InstallerAssetName"
        Invoke-WebRequest -Uri $url -OutFile $download -UseBasicParsing -TimeoutSec 30
        $new = [IO.File]::ReadAllText($download)
        if (-not $new.Contains('#PS' + '-START') -or $new -notmatch '(?m)^\$InstallerVersion\s*=\s*(\d+)') { return $false }
        if ([int]$Matches[1] -le $InstallerVersion) { return $false }

        # cmd needs CRLF line endings and no byte order mark.
        $new = $new -replace "`r?`n", "`r`n"
        [IO.File]::WriteAllText($env:INSTALLER_BAT, $new, (New-Object Text.UTF8Encoding($false)))
        Write-Host "Updated this installer to version $($Matches[1])."
        return $true
    } catch {
        Write-Host "Could not check for a newer installer, continuing with this one: $($_.Exception.Message)"
        return $false
    } finally {
        Remove-Item -LiteralPath $download -Force -ErrorAction SilentlyContinue
    }
}

function Test-ModFile($path, $mod) {
    return (Test-Path -LiteralPath $path -PathType Leaf) -and
           ((Get-FileHash -LiteralPath $path -Algorithm SHA512).Hash -eq $mod.Sha512)
}

# Downloads missing mods into the temporary folder, so a failure leaves the instance untouched.
function Get-ModDownloads($instance, $work) {
    foreach ($mod in $ModDownloads) {
        if (Test-ModFile (Join-Path $instance "mods\$($mod.FileName)") $mod) { continue }
        Write-Host "Downloading $($mod.Name)"
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        $ProgressPreference = 'SilentlyContinue'
        $download = Join-Path $work $mod.FileName
        Invoke-WebRequest -Uri $mod.Url -OutFile $download -UseBasicParsing
        if (-not (Test-ModFile $download $mod)) {
            throw "The download of $($mod.Name) is damaged or has changed. Nothing was changed; please try again."
        }
    }
}

function Install-Mods($instance, $work) {
    $mods = Join-Path $instance 'mods'
    foreach ($mod in $ModDownloads) {
        $download = Join-Path $work $mod.FileName
        if (Test-Path -LiteralPath $download -PathType Leaf) {
            Copy-Item -LiteralPath $download -Destination (Join-Path $mods $mod.FileName) -Force
            Write-Host "Installed mod: $($mod.Name)"
        } else {
            Write-Host "Mod already installed: $($mod.Name)"
        }
        Get-ChildItem -LiteralPath $mods -File |
            Where-Object { $_.Name -like $mod.Replaces -and $_.Name -ne $mod.FileName } |
            ForEach-Object {
                Remove-Item -LiteralPath $_.FullName -Force
                Write-Host "Removed other version: $($_.Name)"
            }
    }
}

function Set-ResourcePacks($instance) {
    $path = Join-Path $instance 'options.txt'
    $line = 'resourcePacks:' + (ConvertTo-Json -InputObject $ResourcePacks -Compress)
    $content = ''
    if (Test-Path -LiteralPath $path -PathType Leaf) {
        $content = [IO.File]::ReadAllText($path, [Text.Encoding]::UTF8)
    }

    $pattern = '(?m)^resourcePacks:[^\r\n]*'
    $matches = [regex]::Matches($content, $pattern)
    if ($matches.Count -gt 1) { throw 'options.txt contains multiple resourcePacks entries; resolve them before installing.' }
    if ($matches.Count -eq 1) {
        $content = [regex]::Replace($content, $pattern, [System.Text.RegularExpressions.MatchEvaluator]{ param($match) $line })
    } else {
        if ($content.Length -gt 0 -and -not $content.EndsWith("`n") -and -not $content.EndsWith("`r")) {
            $content += [Environment]::NewLine
        }
        $content += $line + [Environment]::NewLine
    }
    [IO.File]::WriteAllText($path, $content, (New-Object Text.UTF8Encoding($false)))
    Write-Host 'Updated enabled resource packs in options.txt.'
}

try {
    Write-Host '=== ModdCorp Required Assets Installer ==='
    Write-Host ''
    # INSTALLER_UPDATED stops the restarted copy from updating again.
    if (-not $env:INSTALLER_UPDATED -and (Update-Installer)) {
        $env:INSTALLER_UPDATED = '1'
        # Start-Process passes the quotes through unchanged, so paths like "Install (1).bat" work.
        $restart = Start-Process -FilePath $env:ComSpec -ArgumentList ('/d /s /c ""{0}""' -f $env:INSTALLER_BAT) -NoNewWindow -Wait -PassThru
        exit $restart.ExitCode
    }
    Write-Host 'Close Minecraft before continuing; open games can overwrite resource pack settings.'
    if (-not $env:INSTALLER_NOPAUSE) { Read-Host 'Press Enter after closing Minecraft, or Ctrl+C to cancel' | Out-Null }

    $instances = @(Find-Instances)
    $instance = $null
    if ($instances.Count -eq 1) {
        $instance = $instances[0]
    } elseif ($instances.Count -gt 1) {
        Write-Host 'Multiple matching instances were found:'
        for ($i = 0; $i -lt $instances.Count; $i++) { Write-Host ("  [{0}] {1}" -f ($i + 1), $instances[$i]) }
        $choice = Read-Host 'Enter the number of the instance to update'
        $index = 0
        if ([int]::TryParse($choice, [ref]$index) -and $index -ge 1 -and $index -le $instances.Count) {
            $instance = $instances[$index - 1]
        } else {
            Exit-WithMessage 'No valid instance selected. Nothing was changed.' 1
        }
    } else {
        Write-Host 'Could not find the modpack instance automatically.'
        Write-Host 'Paste the full path of the instance folder below and press Enter,'
        Write-Host 'or press Enter with nothing typed, then put this file inside the instance folder and run it again.'
        $typed = (Read-Host 'Instance folder path').Trim().Trim('"')
        if (-not $typed) { Exit-WithMessage 'Nothing was changed.' 1 }
        $instance = Get-InstanceRoot $typed
        if (-not $instance) {
            Exit-WithMessage 'That folder does not look like a modpack instance (it needs "mods" and "kubejs" folders). Nothing was changed.' 1
        }
    }
    $instance = [IO.Path]::GetFullPath($instance).TrimEnd('\')
    Write-Host "Instance: $instance"

    # Get the assets zip: bundled next to this file, otherwise the latest GitHub release
    $work = Join-Path ([IO.Path]::GetTempPath()) ('moddcorp_install_' + [Guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $work | Out-Null
    $zip = $null
    foreach ($name in $LocalZipNames) {
        $candidate = Join-Path $env:INSTALLER_DIR $name
        if (Test-Path -LiteralPath $candidate -PathType Leaf) { $zip = $candidate; break }
    }
    if ($zip) {
        Write-Host "Using bundled assets: $zip"
    } else {
        $url = "https://github.com/$GitHubRepo/releases/latest/download/$AssetName"
        Write-Host "Downloading the latest assets from $url"
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        $ProgressPreference = 'SilentlyContinue'
        $zip = Join-Path $work $AssetName
        Invoke-WebRequest -Uri $url -OutFile $zip -UseBasicParsing
    }

    $extract = Join-Path $work 'extracted'
    Expand-Archive -LiteralPath $zip -DestinationPath $extract -Force

    # Tolerate the zip having a single wrapper folder around the contents
    $source = $extract
    $hasContent = @($FoldersToInstall | Where-Object { Test-Path -LiteralPath (Join-Path $source $_) }).Count -gt 0
    if (-not $hasContent) {
        $inner = @(Get-ChildItem -LiteralPath $extract -Directory)
        if ($inner.Count -eq 1) { $source = $inner[0].FullName }
    }

    Get-ModDownloads $instance $work

    # Remove obsolete files and folders before copying, so the zip always wins.
    foreach ($rel in $FilesToDelete) {
        if (-not $rel) { continue }
        $target = [IO.Path]::GetFullPath((Join-Path $instance $rel))
        if (-not $target.StartsWith($instance + '\', [StringComparison]::OrdinalIgnoreCase)) {
            Write-Host "Skipped unsafe delete path: $rel"
            continue
        }
        if (Test-Path -LiteralPath $target -PathType Leaf) {
            Remove-Item -LiteralPath $target -Force
            Write-Host "Deleted obsolete file: $rel"
        }
    }

    foreach ($rel in $FoldersToDelete) {
        if (-not $rel) { continue }
        if ([IO.Path]::IsPathRooted($rel)) {
            Write-Host "Skipped unsafe delete path: $rel"
            continue
        }
        $target = [IO.Path]::GetFullPath((Join-Path $instance $rel)).TrimEnd('\')
        if (-not $target.StartsWith($instance + '\', [StringComparison]::OrdinalIgnoreCase)) {
            Write-Host "Skipped unsafe delete path: $rel"
            continue
        }
        if (-not (Test-Path -LiteralPath $target -PathType Container)) { continue }

        # Do not follow a junction or symbolic link outside the instance.
        $current = $target
        $unsafe = $false
        while ($current.Length -gt $instance.Length) {
            if ((Get-Item -LiteralPath $current -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) {
                $unsafe = $true
                break
            }
            $current = [IO.Path]::GetDirectoryName($current)
        }
        if ($unsafe) {
            Write-Host "Skipped linked delete path: $rel"
            continue
        }
        Remove-Item -LiteralPath $target -Recurse -Force
        Write-Host "Deleted obsolete folder: $rel"
    }

    $copied = 0
    foreach ($rel in $FoldersToInstall) {
        $from = Join-Path $source $rel
        if (-not (Test-Path -LiteralPath $from -PathType Container)) {
            Write-Host "Not in the zip, skipped: $rel"
            continue
        }
        $to = Join-Path $instance $rel
        New-Item -ItemType Directory -Path $to -Force | Out-Null
        Copy-Item -Path (Join-Path $from '*') -Destination $to -Recurse -Force
        Write-Host "Installed: $rel"
        $copied++
    }
    if ($copied -eq 0) { throw 'The zip did not contain any of the expected folders.' }

    Install-Mods $instance $work
    Set-ResourcePacks $instance

    Remove-Item -LiteralPath $work -Recurse -Force -ErrorAction SilentlyContinue
    Exit-WithMessage 'Done! Restart the game for the changes to take effect.' 0
} catch {
    Exit-WithMessage ("Install failed: " + $_.Exception.Message) 1
}
