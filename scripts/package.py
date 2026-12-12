from pathlib import Path
import shutil, zipfile

base = Path(__file__).resolve().parent.parent
pkg = base / '更新包'
payload = pkg / 'payload'
payload.mkdir(parents=True, exist_ok=True)
for name in ['作业板.html', 'config.yaml', 'server.ps1', '使用说明.md', '启动作业板.bat']:
    shutil.copy2(base / name, payload / name)
zip_path = base / '作业板更新包_20261206.zip'
with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as z:
    for p in pkg.rglob('*'):
        if p.is_file():
            z.write(p, p.relative_to(pkg))
print('packaged', zip_path, zip_path.stat().st_size)
