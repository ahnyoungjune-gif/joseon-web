param([string]$p)
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile($p)
[System.Windows.Forms.Clipboard]::SetImage($img)
"ok " + $img.Width
