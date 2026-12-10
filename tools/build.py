"""Gera index.html a partir de index.src.html: monta a vitrine do topo e a galeria
e corrige width/height de todas as imagens. Uso: python tools/build.py"""
import re
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent

# (arquivo, legenda, filtros)  - as 16 primeiras aparecem de cara
FOTOS = [
    ("lacinhos", "Francesinha com lacinhos", "francesinha arte"),
    ("francesinha-ouro", "Francesinha com fio dourado", "francesinha brilho"),
    ("marsala-cromado", "Marsala com cromado", "cores arte brilho"),
    ("cerejeira-rosa", "Cerejeira e francesinha pink", "arte nude"),
    ("azul-gotas", "Azul com gotinhas", "cores arte"),
    ("francesinha-flores", "Francesinha com flores", "francesinha arte"),
    ("caramelo-cateye", "Caramelo olho de gato", "nude brilho"),
    ("lilas-aurora", "Lilás aurora", "cores brilho"),
    ("branco-espiral", "Espirais brancas e prata", "arte francesinha"),
    ("vermelho-preto-ouro", "Vermelho, preto e ouro", "cores arte"),
    ("rosa-bebe-glitter", "Rosa bebê com glitter", "nude brilho"),
    ("cromado-prata", "Cromado prata", "brilho arte"),
    ("francesinha-quadrada-ouro", "Francesinha com folha de ouro", "francesinha arte"),
    ("verde-lima", "Francesinha verde-limão", "cores francesinha"),
    ("francesinha-glitter-rosa", "Francesinha de glitter", "francesinha brilho"),
    ("marsala-linhas", "Marsala com linhas", "cores arte"),
    ("lacinhos-2", "Lacinhos com strass", "francesinha arte"),
    ("rosa-marmore-prata", "Rosa e mármore prata", "arte nude"),
    ("verde-salvia", "Verde sálvia", "cores"),
    ("verde-glitter", "Verde com glitter", "cores brilho"),
    ("francesinha-dourada", "Francesinha branca e ouro", "francesinha brilho"),
    ("preto-coracoes", "Preto com coraçõezinhos", "arte cores"),
    ("azul-francesinha-quadrada", "Francesinha azul com strass", "francesinha cores"),
    ("perolado-longo", "Perolado", "nude brilho"),
    ("francesinha-lilas-flores", "Francesinha lilás com flores", "francesinha arte"),
    ("preto-roxo-cateye", "Preto e roxo olho de gato", "brilho cores"),
    ("baby-boomer-strass", "Baby boomer com strass", "nude francesinha"),
    ("vermelho-poa", "Vermelho com poá", "cores arte"),
    ("francesinha-listras", "Francesinha com listras", "francesinha arte"),
    ("lilas-glitter", "Lilás com glitter", "cores brilho"),
    ("azul-claro-francesinha", "Azul piscina", "cores francesinha"),
    ("rosa-milkshake", "Rosa milkshake", "nude"),
    ("preto-dourado-x", "Preto com fios dourados", "arte cores"),
    ("francesinha-rosa-flor", "Francesinha rosa com florzinha", "francesinha arte"),
    ("vermelho-marmore", "Vermelho e mármore", "cores arte brilho"),
    ("nude-fio-prata", "Nude com fio prata", "nude arte"),
    ("lilas-solido", "Lavanda", "cores"),
    ("francesinha-strass", "Francesinha com strass", "francesinha"),
    ("preto-glitter", "Preto glitter", "brilho cores"),
    ("francesinha-preta-strass", "Francesinha preta com strass", "francesinha arte"),
    ("roxo-glitter-stiletto", "Flocos roxos", "arte brilho"),
    ("rosa-curta", "Rosa com contorno branco", "nude"),
    ("francesinha-branca-fina", "Francesinha branca fina", "francesinha"),
]
VISIVEIS = 16

COLUNAS = [
    ["lacinhos", "verde-lima", "caramelo-cateye", "francesinha-glitter-rosa"],
    ["francesinha-ouro", "azul-gotas", "cerejeira-rosa", "cromado-prata"],
    ["marsala-cromado", "francesinha-flores", "rosa-bebe-glitter", "vermelho-preto-ouro"],
]


def dim(nome):
    return Image.open(RAIZ / "img" / f"{nome}.webp").size


def galeria():
    linhas = []
    for i, (f, cap, tags) in enumerate(FOTOS):
        w, h = dim(f + "-sm")
        extra = " data-extra" if i >= VISIVEIS else ""
        linhas.append(
            f'    <figure class="foto" data-tags="{tags}"{extra}>'
            f'<button type="button" aria-label="Ampliar: {cap}">'
            f'<img src="img/{f}-sm.webp" data-full="img/{f}.webp" width="{w}" height="{h}" alt="{cap}" loading="lazy" decoding="async">'
            f'</button><figcaption>{cap}</figcaption></figure>'
        )
    return "\n".join(linhas)


def vitrine():
    out = []
    for c, col in enumerate(COLUNAS):
        imgs = []
        for rodada in range(2):  # duplicado para o loop infinito
            for j, f in enumerate(col):
                w, h = dim(f + "-sm")
                eager = 'fetchpriority="high"' if rodada == 0 and j < 2 else 'loading="lazy"'
                imgs.append(f'<img src="img/{f}-sm.webp" width="{w}" height="{h}" alt="" {eager} decoding="async">')
        out.append(f'      <div class="vitrine__col vitrine__col--{c + 1}"><div class="vitrine__trilho">{"".join(imgs)}</div></div>')
    return "\n".join(out)


def corrigir_dims(html):
    def troca(m):
        src = m.group(2)
        w, h = Image.open(RAIZ / src).size
        tag = re.sub(r'\swidth="\d+"', "", m.group(0))
        tag = re.sub(r'\sheight="\d+"', "", tag)
        return tag.replace(f'src="{src}"', f'src="{src}" width="{w}" height="{h}"', 1)
    return re.sub(r'<img\b([^>]*?)src="(img/[^"]+)"[^>]*>', troca, html)


src = (RAIZ / "index.src.html").read_text(encoding="utf-8")
html = src.replace("{{GALERIA}}", galeria()).replace("{{MARQUEE}}", vitrine())
html = corrigir_dims(html)
(RAIZ / "index.html").write_text(html, encoding="utf-8")
print("index.html gerado:", len(FOTOS), "fotos")
