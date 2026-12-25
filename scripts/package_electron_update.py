"""把 Electron 的 win-unpacked 目录打包成日常更新 zip。
zip 内固定包含 payload/ 与 update.ps1（GBK 编码，源文件位于 更新包/update-electron.ps1）。
"""
from pathlib import Path
import os
import sys
import zipfile

base = Path(__file__).resolve().parent.parent
unpacked = base / 'dist-electron' / 'win-unpacked'
updater = base / '更新包' / 'update-electron.ps1'
tag = os.environ.get('GITHUB_REF_NAME', '') or sys.argv[1] if len(sys.argv) > 1 else os.environ.get('GITHUB_REF_NAME', '')
if not tag:
    tag = 'dev'
if not unpacked.is_dir():
    raise SystemExit(f'win-unpacked not found: {unpacked}')
if not updater.exists():
    raise SystemExit(f'updater not found: {updater}')
out = base / f'homework-board-update-{tag}.zip'
count = 0
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    z.write(updater, 'update.ps1')
    for extra in ['更新包/更新作业板.bat']:
        p = base / extra
        if p.exists():
            z.write(p, p.name)
    for path in sorted(unpacked.rglob('*')):
        if not path.is_file():
            continue
        rel = path.relative_to(unpacked)
        # 不把 uninstaller 或临时文件放进 payload
        if rel.name.lower().startswith('uninstall ') or rel.name.endswith('.tmp'):
            continue
        z.write(path, 'payload/' + rel.as_posix())
        count += 1
print('packaged', out.name, out.stat().st_size, 'files', count)
