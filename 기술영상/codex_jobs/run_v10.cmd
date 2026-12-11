@echo off
chcp 65001 >nul
cd /d "C:\game project\조선입지전\기술영상\codex_jobs"
codex exec --skip-git-repo-check -s danger-full-access -C "C:\game project\조선입지전\기술영상\codex_jobs" - < prompt_v10.txt > codex_run_v10.log 2>&1
