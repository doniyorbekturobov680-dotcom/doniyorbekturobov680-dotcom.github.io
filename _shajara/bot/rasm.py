"""Botdagi hadis va nasab rasmlari -> shajara/bot/{hadis,nasab}[-krill].jpg (1080 px). Kerak: playwright, pillow.
Ishlatish: ombor ildizida `python3 -m http.server 8899`, keyin `python3 _shajara/bot/rasm.py`"""
import io, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
B = pathlib.Path(__file__).resolve().parents[2] / 'shajara/bot'
with sync_playwright() as p:
    b = p.chromium.launch()
    for tur in ('hadis', 'nasab'):
        for q in ('', '-krill'):
            g = b.new_context(viewport={'width': 540, 'height': 900}, device_scale_factor=2, service_workers='block').new_page()
            g.on('pageerror', lambda e: print('XATO', e))
            g.goto(f'http://127.0.0.1:8899/_shajara/bot/rasm.html?tur={tur}' + ('&yozuv=krill' if q else '')); g.wait_for_selector('body[data-tayyor]'); g.wait_for_timeout(700)
            r = Image.open(io.BytesIO(g.locator('#k').screenshot())).convert('RGB'); r = r.crop((0, 0, 1080, r.height - 2)); r.save(B / f'{tur}{q}.jpg', quality=90, optimize=True); print(tur + q, r.size, (B / f'{tur}{q}.jpg').stat().st_size)
