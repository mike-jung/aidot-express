# First-run GUI for the server bundle. All database work belongs to run.mjs.
[CmdletBinding()]
param([switch]$Service)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[Windows.Forms.Application]::EnableVisualStyles()

function Get-AidotLocalDirectory([string]$Value) {
    if ($Value -notmatch '^[A-Za-z]:[\\/]' -or $Value -match '[\x00-\x1f%"'']') {
        throw '드라이브 문자로 시작하는 로컬 폴더를 지정하세요.'
    }
    $full = [IO.Path]::GetFullPath($Value).TrimEnd('\')
    if ($full.Length -le 3 -or $full -match '(^|\\)[^\\]*[. ](\\|$)') {
        throw '드라이브 바로 아래에 새 데이터 폴더를 지정하세요.'
    }
    for ($folder = [IO.DirectoryInfo]::new($full); $null -ne $folder; $folder = $folder.Parent) {
        if ($folder.Exists -and ($folder.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
            throw '링크를 거치지 않는 실제 폴더를 지정하세요.'
        }
    }
    return $full
}

function Get-AidotNextStep([string]$Directory) {
    # Single quotes in the bundle location are escaped for the displayed PowerShell command.
    $location = $PSScriptRoot.Replace("'", "''")
    $pathArg = $Directory.Replace("'", "''")
    if ($Service) {
        return "& '$location\service\install.ps1' -DataDir '$pathArg'"
    }
    return "& '$location\start.cmd' --data-dir '$pathArg'"
}

function Invoke-AidotDbSetup([string]$Directory, [hashtable]$Settings) {
    # The child receives the settings through a private pipe. Never place a
    # password in argv, the environment, a temporary file or diagnostic output.
    $nodePath = Join-Path $PSScriptRoot 'runtime\node.exe'
    $runnerPath = Join-Path $PSScriptRoot 'app\scripts\server\run.mjs'
    if (!(Test-Path -LiteralPath $nodePath -PathType Leaf) -or !(Test-Path -LiteralPath $runnerPath -PathType Leaf)) {
        throw '서버 실행 파일이 없습니다. 설치 파일을 새 폴더에 다시 풀어 주세요.'
    }
    $job = [Diagnostics.Process]::new()
    $job.StartInfo.FileName = $nodePath
    $job.StartInfo.WorkingDirectory = $PSScriptRoot
    $job.StartInfo.Arguments = '"{0}" --prepare-only --data-dir "{1}" --db-config -' -f $runnerPath, $Directory
    $job.StartInfo.UseShellExecute = $false
    $job.StartInfo.CreateNoWindow = $true
    $job.StartInfo.RedirectStandardInput = $true
    $job.StartInfo.RedirectStandardOutput = $true
    $job.StartInfo.RedirectStandardError = $true
    $utf8 = [Text.UTF8Encoding]::new($false)
    $job.StartInfo.StandardOutputEncoding = $utf8
    $job.StartInfo.StandardErrorEncoding = $utf8
    $bytes = $null
    try {
        $bytes = $utf8.GetBytes(($Settings | ConvertTo-Json -Compress))
        [void]$job.Start()
        $std = $job.StandardOutput.ReadToEndAsync()
        $err = $job.StandardError.ReadToEndAsync()
        $inputPipe = $job.StandardInput.BaseStream
        try { $inputPipe.Write($bytes, 0, $bytes.Length) } finally { $inputPipe.Close() }
        while (!$job.WaitForExit(100)) { [Windows.Forms.Application]::DoEvents() }
        [void]$std.GetAwaiter().GetResult()
        $message = $err.GetAwaiter().GetResult()
        if ($job.ExitCode -eq 0) { return $true }
        if ($message -match '(?m)\[DB_SETUP\]\s*([^\r\n]+)') {
            $advice = $Matches[1].Trim()
            if ($Settings.ContainsKey('password') -and $advice.Contains($Settings.password)) {
                return $false
            }
            if ($advice.Length -gt 200) { $advice = $advice.Substring(0, 197) + '…' }
            return $advice
        }
        return $false
    } finally {
        if ($null -ne $bytes) { [Array]::Clear($bytes, 0, $bytes.Length) }
        $job.Dispose()
    }
}

function New-AidotControl($Parent, [string]$Kind, [string]$Text, [int]$X, [int]$Y, [int]$W, [int]$H) {
    $c = New-Object -TypeName ('System.Windows.Forms.' + $Kind)
    $c.Text = $Text
    $c.SetBounds($X,$Y,$W,$H)
    if ($Kind -eq 'Label') {
        $c.TextAlign = 'MiddleLeft'
        $c.UseMnemonic = $false
        $c.ForeColor = $muted
    }
    if ($Kind -eq 'Button' -or $Kind -eq 'RadioButton') {
        $c.FlatStyle = 'Flat'
        $c.FlatAppearance.BorderColor = $border
        $c.BackColor = [Drawing.Color]::White
        $c.ForeColor = $ink
        $c.Cursor = [Windows.Forms.Cursors]::Hand
        $c.UseMnemonic = $false
    }
    if ($Kind -eq 'TextBox') {
        $c.ForeColor = $ink
        $c.AccessibleName = $Text
    }
    $Parent.Controls.Add($c)
    return $c
}

function New-AidotField($Parent, [string]$Name, [string]$Initial, [int]$X, [int]$Y, [int]$Width) {
    [void](New-AidotControl $Parent Label $Name $X $Y $Width 24)
    $field = New-AidotControl $Parent TextBox $Initial $X ($Y + 27) $Width 30
    $field.AccessibleName = $Name
    return $field
}

function Set-AidotFile($Field, [string]$Filter) {
    $picker = [Windows.Forms.OpenFileDialog]::new()
    try {
        $picker.Filter = $Filter
        $picker.RestoreDirectory = $true
        if ($picker.ShowDialog($form) -eq 'OK') { $Field.Text = $picker.FileName }
    } finally { $picker.Dispose() }
}

function Test-AidotLocalLinuxEngine {
    # Only probe the local named pipe, never a configured remote Docker context.
    $probe = [Diagnostics.Process]::new()
    try {
        $probe.StartInfo.FileName = (Get-Command docker.exe -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
        $probe.StartInfo.Arguments = '--host npipe:////./pipe/docker_engine version --format "{{.Server.Os}}/{{.Server.Arch}}"'
        $probe.StartInfo.UseShellExecute = $false
        $probe.StartInfo.CreateNoWindow = $true
        $probe.StartInfo.RedirectStandardOutput = $true
        $probe.StartInfo.RedirectStandardError = $true
        [void]$probe.StartInfo.EnvironmentVariables.Remove('DOCKER_CONTEXT')
        [void]$probe.Start()
        $out = $probe.StandardOutput.ReadToEndAsync()
        [void]$probe.StandardError.ReadToEndAsync()
        if (!$probe.WaitForExit(1500)) { $probe.Kill(); return $false }
        return ($probe.ExitCode -eq 0 -and $out.GetAwaiter().GetResult().Trim() -match '^linux/(amd64|x86_64)$')
    } catch { return $false }
    finally { $probe.Dispose() }
}

function Get-AidotDockerState {
    $os = $hypervisor = $firmware = $null
    try { $os = (Get-CimInstance Win32_OperatingSystem -Property ProductType -OperationTimeoutSec 2).ProductType } catch {}
    if ($os -in @(2,3)) { return 'server' }
    try { $hypervisor = (Get-CimInstance Win32_ComputerSystem -Property HypervisorPresent -OperationTimeoutSec 2).HypervisorPresent } catch {}
    # Hyper-V can own the virtualization extensions, leaving the CPU flag false.
    if ($true -eq $hypervisor) { return 'enabled' }
    try {
        $firmware = @((Get-CimInstance Win32_Processor -Property VirtualizationFirmwareEnabled -OperationTimeoutSec 2).VirtualizationFirmwareEnabled)
    } catch {}
    if ($firmware -contains $true -or (Test-AidotLocalLinuxEngine)) { return 'enabled' }
    if ($null -ne $hypervisor -and !$hypervisor -and $firmware -contains $false -and $firmware -notcontains $null) {
        return 'disabled'
    }
    # Missing CIM or a stopped engine is not proof that virtualization is off.
    return 'unknown'
}

function Show-AidotDbForm {
    $manifest = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $PSScriptRoot 'SERVER_MANIFEST.json') | ConvertFrom-Json
    if ($manifest.edition -notin @('full','public') -or $manifest.platform -ne 'win32') { throw 'Invalid server bundle' }
    $programData = [Environment]::GetFolderPath('CommonApplicationData')
    $defaultDir = if ($Service) { Join-Path $programData ('AidotExpressServer-' + $manifest.edition) } else { Join-Path $PSScriptRoot 'data' }
    $ink = [Drawing.ColorTranslator]::FromHtml('#102D59')
    $muted = [Drawing.ColorTranslator]::FromHtml('#465B77')
    $accent = [Drawing.ColorTranslator]::FromHtml('#184B98')
    $border = [Drawing.ColorTranslator]::FromHtml('#C7D6EF')
    $errorColor = [Drawing.ColorTranslator]::FromHtml('#9B351C')
    $white = [Drawing.Color]::White
    $font = [Drawing.Font]::new('맑은 고딕',10)
    $bold = [Drawing.Font]::new('맑은 고딕',10,[Drawing.FontStyle]::Bold)
    $titleFont = [Drawing.Font]::new('맑은 고딕',19,[Drawing.FontStyle]::Bold)
    $form = [Windows.Forms.Form]::new()
    $form.Text = 'Aidot Express  |  데이터베이스 설정'
    $form.Font = $font
    $form.ForeColor = $ink
    $form.BackColor = $white
    $form.StartPosition = 'CenterScreen'
    $form.FormBorderStyle = 'FixedDialog'
    $form.MaximizeBox = $false
    $form.ShowIcon = $false
    $form.AutoScroll = $true
    $form.ClientSize = [Drawing.Size]::new(730, [Math]::Min(622, [Windows.Forms.Screen]::PrimaryScreen.WorkingArea.Height - 58))
    $area = New-AidotControl $form Panel '' 0 0 710 620
    $title = New-AidotControl $area Label '데이터베이스 설정' 28 13 410 50
    $title.Font = $titleFont; $title.ForeColor = $ink
    $badge = New-AidotControl $area Label 'Aidot Express  /  서버 설치' 448 23 236 34
    $badge.TextAlign = 'MiddleRight'; $badge.Font = $bold; $badge.ForeColor = $accent
    (New-AidotControl $area Panel '' 30 73 654 2).BackColor = $accent

    $options = New-AidotControl $area Panel '' 30 95 654 44
    $modes = @()
    $labels = @('Docker로 새 DB 설치', '기존 DB 연결', 'SQLite 사용')
    for ($i = 0; $i -lt 3; $i++) {
        $r = New-AidotControl $options RadioButton $labels[$i] ($i * 220) 0 214 44
        $r.Appearance = 'Button'
        $r.TextAlign = 'MiddleCenter'
        $r.Font = $bold
        $modes += $r
    }

    $panels = @()
    foreach ($i in 0..2) {
        $panel = New-AidotControl $area Panel '' 30 151 654 254
        $panel.Visible = $false
        $panels += $panel
    }
    $docker = $panels[0]
    [void](New-AidotControl $docker Label '이 PC의 Docker에서 MariaDB를 실행합니다. 데이터는 전용 볼륨에 보관합니다.' 0 0 652 31)
    $dockerPort = New-AidotField $docker '로컬 포트' '13306' 0 43 120
    $dockerDb = New-AidotField $docker 'DB 이름' 'aidot_express' 140 43 260
    $dockerUser = New-AidotField $docker '새 계정' 'aidot' 420 43 234
    $image = New-AidotField $docker '오프라인 이미지 파일  (선택)' '' 0 113 544
    $imagePicker = New-AidotControl $docker Button '파일 선택' 554 137 100 31
    $imagePicker.Add_Click({ Set-AidotFile $image 'Docker 이미지 (*.tar)|*.tar' })
    $dockerState = Get-AidotDockerState
    $dockerBlock = switch ($dockerState) {
        'server'   { 'Windows Server에서는 Docker Desktop을 지원하지 않습니다. [기존 DB 연결]을 선택하세요.' }
        'disabled' { 'BIOS 가상화가 꺼져 있습니다. [기존 DB 연결]을 선택하거나 가상화를 켠 뒤 다시 실행하세요.' }
    }
    $dockerHint = New-AidotControl $docker Label "Windows에서는 BIOS 가상화가 필요합니다. Docker를 Linux 컨테이너 모드로 실행하세요.`r`n폐쇄망에서는 설치본의 docker 폴더에 이미지를 넣거나 위에서 선택하세요." 0 180 650 62
    if ($dockerBlock) {
        foreach ($field in @($dockerPort, $dockerDb, $dockerUser, $image, $imagePicker)) { $field.Enabled = $false }
        $dockerHint.ForeColor = $errorColor
        $dockerHint.Text = $dockerBlock
    }

    $existing = $panels[1]
    $dbHost = New-AidotField $existing 'MariaDB / MySQL 주소' '' 0 0 290
    $dbPort = New-AidotField $existing '포트' '3306' 308 0 102
    $dbName = New-AidotField $existing '전용 DB 이름' 'aidot_express' 428 0 226
    $dbUser = New-AidotField $existing '계정' '' 0 63 290
    $password = New-AidotField $existing '비밀번호' '' 308 63 346
    $password.UseSystemPasswordChar = $true
    $ca = New-AidotField $existing 'TLS 인증서 발급 기관 파일  (선택)' '' 0 126 355
    $caPicker = New-AidotControl $existing Button '파일 선택' 365 150 96 31
    $caPicker.Add_Click({ Set-AidotFile $ca 'CA 인증서 (*.crt, *.pem)|*.crt;*.pem|모든 파일|*.*' })
    $tls = New-AidotControl $existing CheckBox 'TLS 사용' 480 151 174 30
    $localTls = @{ value=$false }
    $tls.Add_Click({ $localTls.value = $tls.Checked })
    $syncTls = {
        $local = $dbHost.Text.Trim() -in @('localhost','127.0.0.1','::1')
        $tls.Enabled = $local -and !$ca.Text.Trim()
        $tls.Checked = !$tls.Enabled -or $localTls.value
        $tls.Text = if ($tls.Enabled) { 'TLS 사용' } else { 'TLS 사용  (필수)' }
    }
    $dbHost.Add_TextChanged($syncTls)
    $ca.Add_TextChanged($syncTls)
    & $syncTls
    $consent = New-AidotControl $existing CheckBox '시스템 DB와 aidot-app 생성 및 테이블 변경에 동의합니다.' 0 195 652 40

    $sqlite = $panels[2]
    [void](New-AidotControl $sqlite Label "이 PC에서 파일 하나에 데이터를 보관합니다.`r`n별도 DB 서버 없이 소규모 시험을 진행할 때 권장합니다." 2 12 650 75)
    $directory = New-AidotField $area '서버 데이터 폴더' $defaultDir 30 404 546
    $browse = New-AidotControl $area Button '폴더 선택' 585 428 99 31
    $browse.Add_Click({
        $picker = [Windows.Forms.FolderBrowserDialog]::new()
        try {
            $picker.Description = '서버 데이터를 저장할 폴더를 선택하세요.'
            if ([IO.Directory]::Exists($directory.Text)) { $picker.SelectedPath = $directory.Text }
            if ($picker.ShowDialog($form) -eq 'OK') { $directory.Text = $picker.SelectedPath }
        } finally { $picker.Dispose() }
    })
    $status = New-AidotControl $area Label '' 30 467 654 57
    $close = New-AidotControl $area Button '나중에' 413 550 116 43
    $save = New-AidotControl $area Button '확인 후 저장' 540 550 144 43
    $save.ForeColor = $white; $save.BackColor = $accent; $save.Font = $bold
    $close.Add_Click({ $form.Close() })
    $form.CancelButton = $close
    $form.AcceptButton = $save
    $state = @{ busy=$false; complete=$false }
    $form.Add_FormClosing({ param($sender, $eventArgs) if ($state.busy) { $eventArgs.Cancel = $true } })
    $change = {
        foreach ($idx in 0..2) {
            $mode = $modes[$idx]
            $panels[$idx].Visible = $mode.Checked
            $mode.BackColor = if ($mode.Checked) { $accent } else { $white }
            $mode.FlatAppearance.CheckedBackColor = $accent
            $mode.ForeColor = if ($mode.Checked) { $white } else { $ink }
        }
        $password.Clear()
        $consent.Checked = $false
        $status.ForeColor = $muted
        $status.Text = if ($Service) { '설정을 저장한 뒤 관리자 PowerShell에서 서비스 설치 명령을 실행하세요.' } else { '첫 설치용입니다. 이미 설정된 폴더는 변경하지 않습니다.' }
        $save.Enabled = !($modes[0].Checked -and $dockerBlock)
        if ($dockerBlock -and $modes[1].Checked) { $status.Text = $dockerBlock }
        elseif ($dockerBlock -and $modes[0].Checked) { $status.Text = '[기존 DB 연결] 탭에서 MariaDB 또는 MySQL의 주소와 계정을 입력하세요.' }
        elseif ($dockerState -eq 'unknown' -and $modes[1].Checked) { $status.Text = '로컬 Docker 실행을 확인하지 못했습니다. Docker를 시작하면 첫 번째 탭에서 설치할 수 있습니다.' }
    }
    foreach ($mode in $modes) { $mode.Add_CheckedChanged($change) }
    if ($dockerBlock -or $dockerState -eq 'unknown') { $modes[1].Checked = $true } else { $modes[0].Checked = $true }
    $save.Add_Click({
        if ($state.busy -or $state.complete -or ($modes[0].Checked -and $dockerBlock)) { return }
        $status.ForeColor = $errorColor
        $settings = @{}
        try {
            $target = Get-AidotLocalDirectory $directory.Text.Trim()
            if ($Service -and !$target.StartsWith($programData.TrimEnd('\') + '\', [StringComparison]::OrdinalIgnoreCase)) {
                $status.Text = "서비스 데이터 폴더는 $programData 아래에 지정하세요."
                return
            }
            if ([IO.File]::Exists((Join-Path $target '.env'))) {
                $status.Text = '이미 설정이 저장된 폴더입니다. 기존 설정을 유지하려면 창을 닫으세요.'
                return
            }
            if ($modes[1].Checked) {
                if (!$consent.Checked) { $status.Text = '전용 DB 사용 및 테이블 변경 동의 항목을 확인하세요.'; return }
                if (!$dbHost.Text.Trim() -or !$dbName.Text.Trim() -or !$dbUser.Text.Trim() -or !$password.Text) {
                    $status.Text = '주소, 포트, DB 이름, 계정과 비밀번호를 모두 입력하세요.'
                    return
                }
                $settings = @{
                    mode='existing'; host=$dbHost.Text.Trim(); database=$dbName.Text.Trim()
                    user=$dbUser.Text.Trim(); ssl=$tls.Checked; allowMigration=$true
                }
                if ($ca.Text.Trim()) { $settings.caFile = $ca.Text.Trim() }
                $dbPortText = $dbPort.Text.Trim()
            } elseif ($modes[0].Checked) {
                $settings = @{mode='docker'; database=$dockerDb.Text.Trim(); user=$dockerUser.Text.Trim()}
                if ($image.Text.Trim()) { $settings.imageFile = $image.Text.Trim() }
                $dbPortText = $dockerPort.Text.Trim()
            } else { $settings = @{mode='sqlite'} }
            if ($settings.mode -ne 'sqlite') {
                if ($dbPortText -notmatch '^[0-9]{1,5}$' -or [int]$dbPortText -lt 1 -or [int]$dbPortText -gt 65535) {
                    $status.Text = '포트는 1에서 65535 사이의 숫자로 입력하세요.'
                    return
                }
                $settings.port = [int]$dbPortText
            }
            if ($settings.mode -eq 'existing') { $settings.password = $password.Text }
            $state.busy = $true
            $status.ForeColor = $accent
            $status.Text = '서버 설정을 확인하고 있습니다. 처음 준비할 때는 몇 분이 걸릴 수 있습니다.'
            $area.Enabled = $false
            $form.UseWaitCursor = $true
            $form.Refresh()
            $result = Invoke-AidotDbSetup $target $settings
            if ($result -is [bool] -and $result) {
                $state.complete = $true
                $area.Visible = $false
                $next = New-AidotControl $form Panel '' 0 0 710 445
                $done = New-AidotControl $next Label '설정을 저장했습니다' 28 22 650 57
                $done.Font = $titleFont; $done.ForeColor = $ink
                $where = if ($Service) { '관리자 PowerShell에서 아래 명령을 실행해 서비스를 등록하고 시작하세요.' } else { 'PowerShell에서 아래 명령을 실행해 서버를 시작하세요.' }
                [void](New-AidotControl $next Label $where 30 88 650 48)
                $command = New-AidotControl $next TextBox '' 30 149 654 115
                $command.Multiline = $true; $command.Height = 115; $command.ScrollBars = 'Vertical'
                $command.ReadOnly = $true; $command.BackColor = $white
                $command.Text = Get-AidotNextStep $target
                [void](New-AidotControl $next Label '서버가 시작되면 https://127.0.0.1:7901 에서 콘솔을 확인하세요.' 30 280 654 40)
                $copy = New-AidotControl $next Button '명령 복사' 413 350 116 43
                $copy.Add_Click({
                    try { [Windows.Forms.Clipboard]::SetText($command.Text); $copy.Text = '복사 완료' }
                    catch { $command.SelectAll(); [void]$command.Focus() }
                }.GetNewClosure())
                $finish = New-AidotControl $next Button '닫기' 540 350 144 43
                $finish.BackColor = $accent; $finish.ForeColor = $white
                $finish.Add_Click({ $form.Close() })
                $form.AcceptButton = $finish
                $form.CancelButton = $finish
                return
            }
            $status.ForeColor = $errorColor
            if ($modes[0].Checked -and $result -is [string] -and $result -match 'Docker|Linux 컨테이너') {
                $dockerHint.Text = "Windows 10/11에서는 BIOS·UEFI 가상화를 켠 뒤 Docker Desktop에서 Linux 컨테이너를 실행하세요.`r`nWindows Server에서는 [기존 DB 연결]을 권장합니다."
            }
            $status.Text = if ($result -is [string]) { $result } else { '연결할 수 없습니다. 입력한 정보와 서버 상태를 확인한 후 다시 시도하세요.' }
        } catch {
            $status.ForeColor = $errorColor
            $status.Text = '설정을 완료하지 못했습니다. 폴더 경로와 쓰기 권한, 설치 파일을 확인하세요.'
        } finally {
            if ($settings.ContainsKey('password')) { $settings.Remove('password'); $password.Clear() }
            $state.busy = $false; $area.Enabled = $true; $form.UseWaitCursor = $false
        }
    })
    try { [void]$form.ShowDialog() }
    finally {
        $password.Clear()
        $form.Dispose()
        $font.Dispose()
        $bold.Dispose()
        $titleFont.Dispose()
    }
}

try { Show-AidotDbForm }
catch {
    [void][Windows.Forms.MessageBox]::Show('설치 파일을 확인하세요. PowerShell에서 start.cmd를 실행해 설정할 수도 있습니다.', 'Aidot Express', 'OK', 'Error')
    exit 1
}
