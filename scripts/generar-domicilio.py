"""Genera los comprobantes ficticios y esperado.json de la ficha de domicilio.

Uso (venv fuera del repositorio con reportlab instalado):
    python scripts/generar-domicilio.py
"""
import json
from pathlib import Path

from reportlab.lib.pagesizes import letter
from reportlab.lib.units import cm
from reportlab.pdfgen import canvas

RAIZ = Path(__file__).resolve().parent.parent
BANDA = "DOCUMENTO FICTICIO — SOLO PARA DEMOSTRACIÓN"
DOC = "comprobante.pdf"

CASOS = {
    "domicilio-correcto": {
        "emisor": "Servicios Eléctricos del Norte (ficticio)",
        "tipo": "Recibo de energía eléctrica",
        "titular": "Mariana López Ficticia",
        "calle": "Calle de los Olmos 245",
        "colonia": "Jardines de Ejemplo",
        "cp": "31200",
        "municipio": "Chihuahua",
        "estado": "Chihuahua",
        "servicio": "SEN-0045-7781",
        "emision": ("2026-11-05", "5 de noviembre de 2026"),
        "periodo": "1 de octubre de 2026 al 31 de octubre de 2026",
        "total": "$486.00 M.N.",
    },
    "domicilio-con-observaciones": {
        "emisor": "Aguas y Saneamiento del Desierto (ficticio)",
        "tipo": "Recibo de agua potable",
        "titular": "Talleres Mesa Roja Ficticios, S.A. de C.V.",
        "calle": "Avenida del Ejemplo 1180",
        "colonia": "Parque Industrial Muestra",
        "cp": "31183",
        "municipio": "Chihuahua",
        "estado": "Chihuahua",
        "servicio": "ASD-902215",
        "emision": ("2026-06-18", "18 de junio de 2026"),
        "periodo": "15 de mayo de 2026 al 14 de junio de 2026",
        "total": "$1,932.50 M.N.",
    },
}


def dibujar(ruta, d):
    c = canvas.Canvas(str(ruta), pagesize=letter, invariant=1)
    c.setTitle(DOC)
    c.setAuthor("Demostración ficticia")
    ancho, alto = letter
    c.setFont("Helvetica-Bold", 8.5)
    c.drawCentredString(ancho / 2, alto - 1.2 * cm, BANDA)
    c.drawCentredString(ancho / 2, 1.2 * cm, BANDA + "  |  Página 1 de 1")
    c.line(2 * cm, alto - 1.45 * cm, ancho - 2 * cm, alto - 1.45 * cm)
    c.line(2 * cm, 1.7 * cm, ancho - 2 * cm, 1.7 * cm)

    y = alto - 3 * cm

    def linea(texto, negrita=False, tam=11, salto=0.65):
        nonlocal y
        c.setFont("Helvetica-Bold" if negrita else "Helvetica", tam)
        c.drawString(2.2 * cm, y, texto)
        y -= salto * cm

    linea(d["emisor"], True, 15, 0.8)
    linea(d["tipo"], False, 12, 1.4)
    linea("TITULAR DEL SERVICIO", True)
    linea(d["titular"], salto=1.1)
    linea("DOMICILIO DEL SERVICIO", True)
    linea(d["calle"])
    linea(f"Colonia {d['colonia']}")
    linea(f"C.P. {d['cp']}")
    linea(f"Municipio de {d['municipio']}")
    linea(f"Estado de {d['estado']}", salto=1.1)
    linea("DATOS DEL RECIBO", True)
    linea(f"Número de servicio: {d['servicio']}")
    linea(f"Fecha de emisión: {d['emision'][1]}")
    linea(f"Periodo facturado: {d['periodo']}")
    linea(f"Total a pagar: {d['total']}", salto=1.4)
    linea("Comprobante inventado: no corresponde a ninguna persona, empresa ni servicio real.", tam=9)
    c.showPage()
    c.save()


def dato(valor, cita):
    return {"valor": valor, "documento": DOC, "pagina": 1, "cita": cita}


def esperado(d):
    return {
        "titular": dato(d["titular"], d["titular"]),
        "domicilio": {
            "calleNumero": dato(d["calle"], d["calle"]),
            "colonia": dato(d["colonia"], f"Colonia {d['colonia']}"),
            "codigoPostal": dato(d["cp"], f"C.P. {d['cp']}"),
            "municipio": dato(d["municipio"], f"Municipio de {d['municipio']}"),
            "estado": dato(d["estado"], f"Estado de {d['estado']}"),
        },
        "emisor": dato(d["emisor"], d["emisor"]),
        "tipoComprobante": dato(d["tipo"], d["tipo"]),
        "numeroServicio": dato(d["servicio"], f"Número de servicio: {d['servicio']}"),
        "fechaEmision": dato(d["emision"][0], f"Fecha de emisión: {d['emision'][1]}"),
        "periodoFacturado": dato(d["periodo"], f"Periodo facturado: {d['periodo']}"),
    }


for slug, datos in CASOS.items():
    carpeta = RAIZ / "expedientes-demo" / slug
    carpeta.mkdir(parents=True, exist_ok=True)
    dibujar(carpeta / DOC, datos)
    (carpeta / "esperado.json").write_text(
        json.dumps(esperado(datos), ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print("ok", slug)
