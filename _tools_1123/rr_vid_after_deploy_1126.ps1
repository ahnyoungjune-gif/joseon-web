# wait for sp_deploy_1124.py to finish, then make the roadrunner diorama video (hidden window)
$COZY = 'C:\game project\' + [char]0xC870 + [char]0xC120 + [char]0xC785 + [char]0xC9C0 + [char]0xC804 + '\_port\cozy'
while (Get-CimInstance Win32_Process -Filter "name='python.exe'" | ? { $_.CommandLine -match 'sp_deploy_1124' }) { Start-Sleep 15 }
Start-Process -FilePath python -ArgumentList '-u', 'sp_vid_1124.py', 'roadrunner' -WorkingDirectory "$COZY\nar6\sp1124" -WindowStyle Hidden -RedirectStandardOutput "$COZY\nar6\sp1124\rr_vid.log" -RedirectStandardError "$COZY\nar6\sp1124\rr_vid.err"
