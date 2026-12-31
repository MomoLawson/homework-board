from pathlib import Path
import base64
root=Path(__file__).parent
base=root.parent
src=base/'src'
head=(src/'head.html').read_text(encoding='utf-8')
css=(src/'style.css').read_text(encoding='utf-8')
exp=(src/'experimental.css').read_text(encoding='utf-8')
body=(src/'body.html').read_text(encoding='utf-8')
conf=(base/'config.yaml').read_text(encoding='utf-8')
app=(src/'app.js').read_text(encoding='utf-8')
icons=(src/'vendor'/'lucide-icons.js').read_text(encoding='utf-8')
yaml=(src/'vendor'/'js-yaml.umd.min.js').read_text(encoding='utf-8')
logo=(base/'branding'/'logo.svg').read_bytes()
logo_uri='data:image/svg+xml;base64,' + base64.b64encode(logo).decode('ascii')
head=head.replace('__LOGO_DATA_URI__', logo_uri)
body=body.replace('__LOGO_DATA_URI__', logo_uri)
html = head + '<style>\n' + css + '\n</style>\n<style id="experimentalGlassStyle" media="not all">\n' + exp + '\n</style>\n</head>\n' + body + '<script type="text/yaml" id="defaultConfig">\n' + conf + '</script>\n\n<script>\n' + icons + '\n</script>\n<script>\n' + yaml + '\n</script>\n<script>\n' + app + '\n</script>\n</body>\n</html>\n'
out=base/'作业板.html'
out.write_text(html,encoding='utf-8')
print('built',out,len(html.encode()))

# Electron 渲染层：打包时直接使用同一份构建产物
electron_renderer = base / 'electron' / 'renderer'
electron_renderer.mkdir(parents=True, exist_ok=True)
(electron_renderer / '作业板.html').write_text(html, encoding='utf-8')
countdown_src = src / 'countdown.html'
if countdown_src.exists():
    (electron_renderer / 'countdown.html').write_text(countdown_src.read_text(encoding='utf-8'), encoding='utf-8')
print('electrons assets ready', electron_renderer)
