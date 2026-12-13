"""生成更新包 zip。

只在用户明确要求「需要更新包」时才运行，不是每次构建的默认步骤。
包名自动使用当前日期：作业板更新包_YYYYMMDD.zip
"""
from pathlib import Path
from datetime import datetime
import shutil, zipfile

base = Path(__file__).resolve().parent.parent
pkg = base / '更新包'
payload = pkg / 'payload'
payload.mkdir(parents=True, exist_ok=True)

for name in ['作业板.html', 'config.yaml', 'server.ps1', '使用说明.md', '启动作业板.bat']:
    shutil.copy2(base / name, payload / name)

# 每次打包前清掉 payload 里不属于本次文件的多余内容，避免旧文件混进包
keep = {'作业板.html', 'config.yaml', 'server.ps1', '使用说明.md', '启动作业板.bat'}
for p in payload.iterdir():
    if p.is_file() and p.name not in keep:
        p.unlink()

zip_path = base / f"作业板更新包_{datetime.now().strftime('%Y%m%d')}.zip"

# 删除旧日期的包，避免误用
for old in sorted(base.glob('作业板更新包_*.zip')):
    if old.resolve() != zip_path.resolve():
        old.unlink()
        print('removed stale', old.name)

with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as z:
    for p in sorted(pkg.rglob('*')):
        if p.is_file() and '.DS_Store' not in p.parts:
            z.write(p, p.relative_to(pkg))
print('packaged', zip_path.name, zip_path.stat().st_size)
