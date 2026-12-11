# 11/26 14:26 user: console windows popping up. Cause: jobs started with CREATE_NO_WINDOW, so each ffmpeg child opened its own console.
# Fix: start every job inside its own HIDDEN console (Start-Process -WindowStyle Hidden); children share it and stay invisible.
$COZY = 'C:\game project\' + [char]0xC870 + [char]0xC120 + [char]0xC785 + [char]0xC9C0 + [char]0xC804 + '\_port\cozy'
$T = 'C:\ai game\web\_tools_1123'
$jobs = @(
  @("$COZY\nar6\sp1124", 'sp_vid_1124.py', 'sp_vid_h'),
  @("$COZY\nar6\lm1124", 'wl_vid_1126.py', 'wl_vid_h'),
  @("$COZY", 'tech_redo_loop_1126.py', 'tech_loop_h'),
  @("$T\spcall_pc", 'run.py', 'run_h'),
  @("$T", 'sp_stretch_1126.py', 'sp_stretch_h'),
  @("$COZY\bld", 'bld_wood_1125.py', 'bld_wood_h')
)
foreach ($j in $jobs) {
  Start-Process -FilePath python -ArgumentList '-u', $j[1] -WorkingDirectory $j[0] -WindowStyle Hidden -RedirectStandardOutput (Join-Path $j[0] ($j[2] + '.log')) -RedirectStandardError (Join-Path $j[0] ($j[2] + '.err'))
  "started " + $j[1]
}
