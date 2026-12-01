from pathlib import Path

root = Path(__file__).resolve().parents[2] / "html"
for caminho in root.glob("*.html"):
    texto = caminho.read_text(encoding="utf-8")
    novo = (
        texto.replace("../js /", "../js/")
        .replace('href="#vendas"', 'href="relatorios.html"')
        .replace("styclass=", "class=")
    )
    if novo != texto:
        caminho.write_text(novo, encoding="utf-8", newline="\n")
        print("updated", caminho.name)
    else:
        print("unchanged", caminho.name)
