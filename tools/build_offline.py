"""Bundle the source and demo clip into one portable HTML file. Python 3.8+."""
from base64 import b64encode
from pathlib import Path

root = Path(__file__).resolve().parents[1]
def read(name):
    return (root / name).read_text(encoding="utf-8")

page = read("index.html")
def replace_once(token, value):
    global page
    if page.count(token) != 1:
        raise ValueError(f"Expected one occurrence of {token!r} in the project")
    page = page.replace(token, value)

replace_once('<link rel="stylesheet" href="css/style.css">',
             '<style>\n' + read("css/style.css") + '</style>')
for source in ("js/engine.js", "js/studio.js"):
    replace_once(f'<script src="{source}"></script>',
                 '<script>\n' + read(source) + '</script>')
clip = b64encode((root / "assets/eyes.webm").read_bytes()).decode("ascii")
replace_once("assets/eyes.webm", "data:video/webm;base64," + clip)
output = root / "offline/Luma-ASCII-Studio.html"
output.parent.mkdir(exist_ok=True)
output.write_text(page, encoding="utf-8")
print("Created", output)
