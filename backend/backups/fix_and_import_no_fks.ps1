$src = 'hospital_db_backup_20250626_214155_sanitized.sql'
$dst = 'hospital_db_backup_20250626_214155_no_fks.sql'
$fks = @()
$out = @()
$inCreate = $false
$tbl = ''

Get-Content -Encoding UTF8 $src | ForEach-Object {
    $line = $_
    if ($line -match '^\s*CREATE TABLE `([^`]+)`') {
        $inCreate = $true
        $tbl = $matches[1]
        $out += $line
        return
    }
    if ($inCreate) {
        # detect CONSTRAINT FOREIGN KEY lines
        if ($line -match '^\s*CONSTRAINT `([^`]+)`\s+FOREIGN KEY\s*\(([^)]+)\)\s+REFERENCES\s+`([^`]+)`\s*\(([^)]+)\)(.*)$') {
            $cname = $matches[1]
            $cols = $matches[2].Trim()
            $ref = $matches[3]
            $refcols = $matches[4].Trim()
            $rest = $matches[5].Trim()
            # normalize spacing
            $fks += "ALTER TABLE `$tbl` ADD CONSTRAINT `$cname` FOREIGN KEY ($cols) REFERENCES `$ref` ($refcols)$rest;"
            return
        }
        # If this is the closing line of CREATE TABLE (starts with ) ENGINE=...), remove trailing comma on previous line if present
        if ($line -match '^\)\s*ENGINE=') {
            if ($out.Count -gt 0) {
                $prev = $out[-1]
                if ($prev.TrimEnd().EndsWith(',')) {
                    $out[-1] = $prev.TrimEnd().Substring(0, $prev.TrimEnd().Length - 1)
                }
            }
            $out += $line
            $inCreate = $false
            $tbl = ''
            return
        }
        # otherwise include the line
        $out += $line
        return
    }
    # not in create table
    $out += $line
}

# Append collected FK statements at the end
$out += ''
$out += "-- Recréation des contraintes FOREIGN KEY après création de toutes les tables"
$out += "SET FOREIGN_KEY_CHECKS=0;"
$out += $fks
$out += "SET FOREIGN_KEY_CHECKS=1;"

# Write out file
$out -join "`n" | Set-Content -Encoding UTF8 -Path $dst
Write-Host "Generated $dst with $($fks.Count) FK statements moved to the end."

# Now import the generated file
$mysql = 'C:\\xampp\\mysql\\bin\\mysql.exe'
& $mysql -u root -e "DROP DATABASE IF EXISTS hospital_db; CREATE DATABASE hospital_db CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;"

Write-Host "Importing $dst ..."
# Use cmd.exe type to avoid PowerShell piping issues
$cmd = "cmd.exe /c type \"$dst\" | \"$mysql\" --default-character-set=utf8mb4 -u root hospital_db"
Write-Host "Executing: $cmd"
$proc = Start-Process -FilePath cmd.exe -ArgumentList "/c type `"$dst`" | `"$mysql`" --default-character-set=utf8mb4 -u root hospital_db" -NoNewWindow -Wait -PassThru -RedirectStandardError temp_import_err.log -RedirectStandardOutput temp_import_out.log

Write-Host "Import finished. ExitCode: $($proc.ExitCode)"
Write-Host "--- stdout (tail 20) ---"
Get-Content temp_import_out.log -Tail 20 | ForEach-Object { Write-Host $_ }
Write-Host "--- stderr (tail 50) ---"
Get-Content temp_import_err.log -Tail 50 | ForEach-Object { Write-Host $_ }

if ($proc.ExitCode -eq 0) {
    Write-Host "Listing tables and counts..."
    & $mysql -u root -D hospital_db -N -e "SHOW TABLES;" | ForEach-Object {
        $t = $_
        $c = & $mysql -u root -D hospital_db -N -e "SELECT COUNT(*) FROM \`$t\`;"
        Write-Host "$t : $c"
    }
} else {
    Write-Host "Import failed with exit code $($proc.ExitCode)"
}
