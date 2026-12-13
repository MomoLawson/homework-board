# 晚自习作业板

面向教室希沃大屏的离线作业板。单文件 HTML + Windows PowerShell 本地启动器，不使用浏览器存储，学习数据保存在 HTML 同级的 `作业数据/`。

## 目录

- `作业板.html`：构建产物，直接使用这个文件。
- `config.yaml`：配置模板。
- `server.ps1` / `启动作业板.bat`：本地启动器。
- `使用说明.md`：完整使用说明。
- `src/`：构建源码。
  - `head.html`、`style.css`、`experimental.css`、`body.html`、`app.js`
- `scripts/build.py`：生成 `作业板.html`。
- `scripts/package.py`：生成更新包 zip（按需使用，包名带当前日期）。
- `更新包/`：Windows 更新脚本与说明；payload 为生成目录，不纳入 git。

## 修改后构建

```bash
python3 scripts/build.py
```

这是唯一的默认构建步骤。

## 更新包

只有在明确需要更新包时（例如要拿到教室电脑上更新）才执行：

```bash
python3 scripts/package.py
```

包名自动使用当天日期，例如 `作业板更新包_20261213.zip`；同一目录下旧日期的包会被自动删除，避免误用。平时不要运行，也不要把更新包当作提交内容。

## 数据

`作业数据/`、升级备份目录和预览图不纳入 git。真实作业数据只在本地数据文件夹中保存。
