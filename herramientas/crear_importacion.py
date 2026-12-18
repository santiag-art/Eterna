#!/usr/bin/env python3
"""Convierte audios y fotos en el archivo .json que se importa desde el panel privado.

Uso:  python3 crear_importacion.py pedido.json importar.json
Necesita ffmpeg y Pillow (pip install pillow).

pedido.json (todo es opcional; cualquier otra sección, como mensajes o cartas, pasa igual):
{
  "voces": [{ "archivo": "audio1.ogg", "titulo": "Para tu primer día del año", "fecha": "2027-01-01" }],
  "recuerdos": [{ "fecha": "2025-01-18", "titulo": "Nuestro primer día", "nota": "...", "fotos": ["foto1.jpg"] }],
  "stickers": [{ "archivo": "estrella.png", "titulo": "Estrella" }],
  "fotoBienvenida": "nosotros.jpg"
}
Los stickers van mejor en PNG con fondo transparente.
"""
import base64, json, subprocess, sys, tempfile
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageOps


def audio_a_url(ruta):
    # AAC mono a 64 kbps en .m4a: suena bien, pesa poco y Safari lo reproduce
    with tempfile.TemporaryDirectory() as d:
        salida = Path(d) / 'a.m4a'
        subprocess.run(['ffmpeg', '-y', '-i', str(ruta), '-vn', '-c:a', 'aac', '-b:a', '64k', '-ac', '1', '-ar', '44100',
                        '-movflags', '+faststart', str(salida)], check=True, capture_output=True)
        return 'data:audio/mp4;base64,' + base64.b64encode(salida.read_bytes()).decode()


def foto_a_url(ruta, lado=1200, calidad=80):
    img = ImageOps.exif_transpose(Image.open(ruta)).convert('RGB')
    img.thumbnail((lado, lado))
    buf = BytesIO()
    img.save(buf, 'JPEG', quality=calidad)
    return 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode()


def sticker_a_url(ruta, lado=500):
    # PNG con transparencia, de hasta 500 px
    img = ImageOps.exif_transpose(Image.open(ruta)).convert('RGBA')
    img.thumbnail((lado, lado))
    buf = BytesIO()
    img.save(buf, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()


def main(entrada, salida):
    base = Path(entrada).parent
    pedido = json.loads(Path(entrada).read_text(encoding='utf-8'))
    for v in pedido.get('voces', []):
        v['audio'] = audio_a_url(base / v.pop('archivo'))
    for r in pedido.get('recuerdos', []):
        r['fotos'] = [foto_a_url(base / f) for f in r.get('fotos', [])]
    if isinstance(pedido.get('fotoBienvenida'), str):
        # una sola foto, más chica (queda guardada junto a los textos)
        pedido['fotoBienvenida'] = foto_a_url(base / pedido['fotoBienvenida'], lado=900, calidad=72)
    for st in pedido.get('stickers', []):
        st['imagen'] = sticker_a_url(base / st.pop('archivo'))
    Path(salida).write_text(json.dumps(pedido, ensure_ascii=False), encoding='utf-8')
    print(f'Listo: {salida} ({Path(salida).stat().st_size / 1e6:.1f} MB)')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(*sys.argv[1:])
