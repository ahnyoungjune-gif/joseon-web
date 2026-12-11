# 조선입지전 전투시험장 → 유니티 새 프로젝트(C:\game project\JoseonArenaUnity)에 옮겨 넣고 빌드한다.
param([string]$zip, [switch]$nobuild)
$ErrorActionPreference = "Continue"
$src = "C:\game project\MallangBattleUnity"; $p = "C:\game project\JoseonArenaUnity"; $web = "C:\game project\조선입지전\전투시험장"
$fresh = -not (Test-Path "$p\ProjectSettings")
if ($fresh) {
  New-Item -ItemType Directory -Force "$p\Assets\Resources" | Out-Null
  robocopy "$src\Packages" "$p\Packages" /E /NFL /NDL /NJH /NJS | Out-Null
  robocopy "$src\ProjectSettings" "$p\ProjectSettings" /E /NFL /NDL /NJH /NJS | Out-Null
  robocopy "$src\Assets\Settings" "$p\Assets\Settings" /E /NFL /NDL /NJH /NJS | Out-Null
  Copy-Item "$src\Assets\Settings.meta" "$p\Assets\" -Force
  Copy-Item "$src\Assets\InputSystem_Actions.inputactions*" "$p\Assets\" -Force
  Copy-Item "$src\Assets\Resources\*.mat*" "$p\Assets\Resources\" -Force
}
$d = "$p\Assets\MallangPort"; New-Item -ItemType Directory -Force $d | Out-Null
$zf = Get-ChildItem "C:\game project\*\$zip" | Select-Object -First 1
Expand-Archive -Force $zf.FullName $d
$R = "$d\Resources"; foreach ($x in "glb","snd","vo","sk","hfx") { New-Item -ItemType Directory -Force "$R\$x" | Out-Null }
# 3D 모델 (예전 프로젝트에서 고쳐 둔 glb 를 먼저, 없으면 웹 .wasm(=glb))
Get-ChildItem "$src\Assets\Mallang\Resources\Models\*.glb" | ForEach-Object { Copy-Item $_.FullName "$R\glb\$($_.BaseName).bytes" -Force }
foreach ($f in (Get-ChildItem "$web\armor\*.wasm","$web\rides\*.wasm","$web\ships\*.wasm","$web\*.wasm")) { $t = "$R\glb\$($f.BaseName).bytes"; if (-not (Test-Path $t)) { Copy-Item $f.FullName $t } }
# 소리
robocopy "$web\snd" "$R\snd" /E /NFL /NDL /NJH /NJS | Out-Null
robocopy "$web\vo" "$R\vo" /E /NFL /NDL /NJH /NJS | Out-Null
# 그림 (webp → png)
python -c "import sys,glob,os;from PIL import Image;[Image.open(f).save(os.path.join(sys.argv[2],os.path.splitext(os.path.basename(f))[0]+'.png')) for f in glob.glob(os.path.join(sys.argv[1],'*.webp'))]" "$web\sk" "$R\sk"
python -c "import sys,glob,os;from PIL import Image;[Image.open(f).save(os.path.join(sys.argv[2],os.path.splitext(os.path.basename(f))[0]+'.png')) for f in glob.glob(os.path.join(sys.argv[1],'*.webp'))]" "$web\hfx" "$R\hfx"
"glb " + (Get-ChildItem "$R\glb").Count + " · snd " + (Get-ChildItem "$R\snd" -Recurse -File).Count + " · vo " + (Get-ChildItem "$R\vo").Count + " · sk " + (Get-ChildItem "$R\sk").Count + " · hfx " + (Get-ChildItem "$R\hfx").Count
if ($nobuild) { return }
Set-Location $p
$U = "C:\Program Files\Unity\Hub\Editor\6000.6.8f1\Editor\Unity.exe"
if ($fresh -or -not (Test-Path "$p\Assets\TextMesh Pro")) {
  & $U -batchmode -quit -projectPath $p -executeMethod MallangPort.EditorTools.PortSetup.Prepare -logFile "$p\prep.log" | Out-Null
  Select-String -Path "$p\prep.log" -Pattern "error CS|PORT |Exception" | Select-Object -First 25 | ForEach-Object { $_.Line.Substring(0, [Math]::Min(300, $_.Line.Length)) }
}
& $U -batchmode -quit -projectPath $p -executeMethod MallangPort.EditorTools.PortSetup.Build -logFile "$p\build.log" | Out-Null
Select-String -Path "$p\build.log" -Pattern "error CS|BUILD |Exception" | Select-Object -First 30 | ForEach-Object { $_.Line.Substring(0, [Math]::Min(300, $_.Line.Length)) }
