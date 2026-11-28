import json, re, subprocess, os, io, random
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm
S="/tmp/claude-1000/-home-sebas-Projects-sih-hackathon/3b65f6ce-bb9a-485e-bafd-c33a19545cda/scratchpad"
R="/home/sebas/Projects/sih-hackathon"
BAN="DOCUMENTO FICTICIO — SOLO PARA DEMOSTRACIÓN"
body=ParagraphStyle("b",fontName="Helvetica",fontSize=10,leading=14,spaceAfter=7)
head=ParagraphStyle("h",parent=body,fontName="Helvetica-Bold",spaceBefore=4)
title=ParagraphStyle("t",parent=body,fontName="Helvetica-Bold",fontSize=13,leading=17,alignment=1,spaceAfter=10)

PAGES={}  # (slug,file)->list of page plain texts (source)
def render(path, pages, key):
    PAGES[key]=[]
    n=len(pages)
    cnt={"p":0}
    def deco(c,d):
        cnt["p"]+=1
        c.saveState(); c.setFont("Helvetica-Bold",8.5)
        c.drawCentredString(letter[0]/2,letter[1]-1.2*cm,BAN)
        c.line(2*cm,letter[1]-1.45*cm,letter[0]-2*cm,letter[1]-1.45*cm)
        c.line(2*cm,1.7*cm,letter[0]-2*cm,1.7*cm)
        c.drawCentredString(letter[0]/2,1.2*cm,BAN+"  |  Página %d de %d"%(cnt["p"],n))
        c.restoreState()
    doc=SimpleDocTemplate(path,pagesize=letter,leftMargin=2.2*cm,rightMargin=2.2*cm,topMargin=2.4*cm,bottomMargin=2.4*cm,title=key[1],author="Demostración ficticia")
    fl=[]
    for i,pg in enumerate(pages):
        txt=[]
        for p in pg:
            if p.startswith("# "): fl.append(Paragraph(p[2:],title)); txt.append(p[2:])
            elif p.startswith("## "): fl.append(Paragraph(p[3:],head)); txt.append(p[3:])
            else: fl.append(Paragraph(p,body)); txt.append(p)
        PAGES[key].append(re.sub(r"\s+"," "," ".join(txt)))
        if i<n-1: fl.append(PageBreak())
    doc.build(fl,onFirstPage=deco,onLaterPages=deco)
    assert cnt["p"]==n,(key,cnt["p"],n)

def acta(p):
    acc=p["acc"]
    lista="; ".join(f'{a[0]}, quien suscribe {a[1]} acciones'.replace(",000"," 000") for a in acc)
    P1=[f"# ESCRITURA NÚMERO {p['esc']}",
    f"En la ciudad de {p['ciudad']}, a {p['fecha']}, ante mí, {p['notario']}, Titular de la Notaría Pública número {p['nn']} de esta demarcación, comparecen las personas físicas siguientes, todas mexicanas, mayores de edad, con capacidad legal para contratar y obligarse, quienes se identificaron a mi satisfacción y a quienes conozco por sus generales:",
    *[f"{a[0]}, de nacionalidad mexicana, quien comparece por su propio derecho." for a in acc],
    "Los comparecientes me exhiben el permiso para el uso de la denominación expedido por la Secretaría de Economía, cuyo original agrego al apéndice de esta escritura bajo la letra A, y manifiestan su voluntad de constituir una sociedad mercantil conforme a las siguientes",
    "## DECLARACIONES",
    "I. Que es su deseo constituir una sociedad anónima de capital variable, regida por la Ley General de Sociedades Mercantiles y por los estatutos que se contienen en esta escritura.",
    "II. Que el capital social ha sido íntegramente suscrito y pagado en la forma y términos que se señalan en la cláusula QUINTA de los estatutos.",
    "III. Que los comparecientes se obligan a cumplir con la inscripción de esta escritura en el Registro Público de Comercio, a través del Sistema Integral de Gestión Registral (SIGER), dentro de los plazos de ley.",
    "IV. Que ninguno de los comparecientes se encuentra impedido legalmente para ejercer el comercio ni para desempeñar los cargos que se les confieren en esta escritura.",
    "Expuesto lo anterior, los comparecientes otorgan las siguientes cláusulas:"]
    P2=["## ESTATUTOS SOCIALES",
    f"PRIMERA. DENOMINACIÓN. La sociedad se denominará {p['den']}, denominación que irá siempre seguida de las palabras Sociedad Anónima de Capital Variable o de su abreviatura S.A. de C.V.",
    f"SEGUNDA. DOMICILIO. El domicilio de la sociedad será {p['dom']}, sin perjuicio de que pueda establecer sucursales, agencias u oficinas en cualquier otro lugar de la República o del extranjero y de pactar domicilios convencionales para el cumplimiento de sus obligaciones.",
    f"TERCERA. DURACIÓN. La duración de la sociedad será de {p['dur']}, contados a partir de la fecha de otorgamiento de esta escritura.",
    f"CUARTA. OBJETO. La sociedad tendrá por objeto: {p['obj']} Asimismo, podrá celebrar toda clase de actos, contratos y convenios, civiles o mercantiles, que sean necesarios o convenientes para la realización de su objeto.",
    f"QUINTA. CAPITAL SOCIAL. El capital social es variable. El capital mínimo fijo, sin derecho a retiro, es la cantidad de {p['cap']}, representado por {p['nacc']} acciones nominativas, ordinarias, con valor nominal de {p['val']} cada una, íntegramente suscritas y pagadas. La parte variable del capital será ilimitada.",
    "SEXTA. SUSCRIPCIÓN Y PAGO. El capital social queda suscrito y pagado por los accionistas en la siguiente proporción:",
    *[f"{a[0]}: {a[1]} acciones, equivalentes al {a[2]} del capital social, pagadas en efectivo en la caja de la sociedad." for a in acc],
    "Las acciones conferirán iguales derechos a sus tenedores y los títulos o certificados provisionales llevarán la firma de los administradores."]
    P3=["## ADMINISTRACIÓN Y VIGILANCIA",
    p["admtxt"],
    "OCTAVA. REPRESENTACIÓN. La representación legal de la sociedad corresponderá a quien ejerza la administración, quien contará con las facultades generales para pleitos y cobranzas, actos de administración y actos de dominio, y podrá otorgar y revocar poderes generales o especiales conforme a estos estatutos.",
    "NOVENA. ASAMBLEAS. Las asambleas de accionistas serán ordinarias o extraordinarias y se convocarán con una anticipación mínima de quince días naturales mediante publicación en el sistema electrónico establecido por la Secretaría de Economía.",
    "DÉCIMA. EJERCICIO SOCIAL. El ejercicio social coincidirá con el año calendario, salvo el primero, que correrá de la fecha de esta escritura al treinta y uno de diciembre del mismo año.",
    "## CLÁUSULA TRANSITORIA",
    p["trans"],
    "## CIERRE",
    f"{p['cierre']} Leída que fue esta escritura a los comparecientes y explicado su valor y consecuencias legales, la firman ante mí. DOY FE. Firmas: {', '.join(a[0] for a in acc)}. Firma y sello del Notario, {p['notario']}."]
    return [P1,P2,P3]

def poder(p):
    P1=[f"# ESCRITURA NÚMERO {p['esc']}",
    f"En la ciudad de {p['ciudad']}, a {p['fecha']}, ante mí, {p['notario']}, Titular de la Notaría Pública número {p['nn']}, comparece {p['otorgante']}, en representación de {p['den']}, personalidad que acredita con la escritura número {p['escacta']} que contiene el acta constitutiva de la sociedad, inscrita en el Registro Público de Comercio bajo el folio mercantil electrónico {p['folio']}, y quien manifiesta, bajo protesta de decir verdad, que sus facultades no le han sido revocadas ni limitadas y que la sociedad subsiste con capacidad legal.",
    f"El compareciente declara que es su voluntad conferir {p['tipo']} a favor de {p['apoderado']}, mexicana o mexicano, mayor de edad, quien se identificó a satisfacción del suscrito Notario, bajo las siguientes",
    "## CLÁUSULAS",
    ]+p["clausulas"]
    P2=p["p2"]
    return [P1,P2]

# ============ DATA ============
E={}  # expedientes
def nums(n): return f"{n:,}"

# ---- 1 LIMPIA
L=dict(esc="48,215",ciudad="Monterrey, Nuevo León",fecha="15 de marzo de 2019",notario="Lic. Ernesto Baltazar Quintanilla Ovalle",nn="187",
 den="Comercializadora Valle Norte, S.A. de C.V.",dom="la ciudad de Monterrey, Nuevo León, con oficinas en Avenida Ficticia 1250, Colonia Valle de Ejemplo, C.P. 64000",
 dur="99 años",obj="la compra, venta, distribución, importación y exportación de abarrotes, productos de consumo y artículos para el hogar, así como la prestación de servicios de comercialización y logística relacionados.",
 cap="$1,000,000.00 M.N.",nacc="1,000",val="$1,000.00 M.N.",
 acc=[("Héctor Manuel Rangel Cavazos","600","60%"),("Marisol Elena Treviño Ibarra","300","30%"),("Jorge Luis Cantú Ramos","100","10%")],
 admtxt="SÉPTIMA. ADMINISTRACIÓN. La administración de la sociedad estará a cargo de un Administrador Único, designado por la asamblea de accionistas, quien durará en su cargo hasta que su sucesor tome posesión. La vigilancia estará a cargo de un Comisario.",
 trans="ÚNICA. Los accionistas, constituidos en asamblea general, designan como Administrador Único a Héctor Manuel Rangel Cavazos y como Comisario a Jorge Luis Cantú Ramos, quienes aceptan sus cargos y protestan su fiel desempeño.",
 cierre="Se hace constar que la sociedad quedó registrada ante el Servicio de Administración Tributaria con el RFC CVN190315AB1 y que se solicitó su inscripción con el folio mercantil electrónico N-2019034871.")
pl=poder(dict(esc="51,730",ciudad="Monterrey, Nuevo León",fecha="12 de agosto de 2021",notario="Lic. Ernesto Baltazar Quintanilla Ovalle",nn="187",
 otorgante="Héctor Manuel Rangel Cavazos, en su carácter de Administrador Único",den="Comercializadora Valle Norte, S.A. de C.V.",escacta="48,215",folio="N-2019034871",
 tipo="un poder general",apoderado="Laura Patricia Garza Salinas",
 clausulas=["PRIMERA. Poder general para pleitos y cobranzas, con todas las facultades generales y las especiales que requieran cláusula especial conforme a la ley, en los términos del primer párrafo del artículo 2554 del Código Civil Federal y sus correlativos de los códigos civiles de los estados, incluyendo la facultad de desistirse, transigir, comprometer en árbitros, absolver posiciones, recusar y recibir pagos.",
 "SEGUNDA. Poder general para actos de administración, en los términos del segundo párrafo del artículo 2554 del Código Civil Federal, para administrar los bienes y negocios de la sociedad, celebrar contratos laborales y comparecer ante autoridades del trabajo.",
 "TERCERA. Poder general para actos de dominio, en los términos del tercer párrafo del artículo 2554 del Código Civil Federal, con facultad para enajenar, gravar y disponer de los bienes de la sociedad."],
 p2=["CUARTA. Facultad para suscribir títulos de crédito, en los términos del artículo 9 de la Ley General de Títulos y Operaciones de Crédito, para girar, aceptar, endosar, avalar y suscribir toda clase de títulos de crédito a nombre de la sociedad.",
 "QUINTA. Facultad de sustituir. La apoderada podrá sustituir el poder en todo o en parte, reservándose siempre su ejercicio, y otorgar poderes especiales.",
 "SEXTA. VIGENCIA. El presente poder estará vigente por tiempo indefinido en tanto no sea revocado por escrito por la sociedad.",
 "## CIERRE",
 "Leída que fue esta escritura a la compareciente y explicado su valor y consecuencias legales, la firma ante mí. DOY FE. Firmas: Héctor Manuel Rangel Cavazos; Laura Patricia Garza Salinas. Firma y sello del Notario, Lic. Ernesto Baltazar Quintanilla Ovalle."]))
E["empresa-limpia"]={"acta":acta(L),"poder-general":pl}

# ---- 2 PROBLEMAS
G=dict(esc="33,902",ciudad="Saltillo, Coahuila de Zaragoza",fecha="22 de junio de 2018",notario="Lic. Patricia Iliana Zepeda Lozano",nn="56",
 den="Grupo Industrial Sierra Alta, S.A. de C.V.",dom="la ciudad de Saltillo, Coahuila de Zaragoza, con nave industrial en Carretera Ficticia kilómetro 14, Parque Industrial Ejemplo, C.P. 25200",
 dur="75 años",obj="la fabricación, ensamble, transformación y venta de componentes metálicos, estructuras y herramientas para la industria manufacturera.",
 cap="$2,000,000.00 M.N.",nacc="2,000",val="$1,000.00 M.N.",
 acc=[("Rodrigo Aníbal Ledezma Fierro","1,100","55%"),("Gabriela Montserrat Orozco Villa","500","25%"),("Fernando Ismael Ledezma Fierro","400","20%")],
 admtxt="SÉPTIMA. ADMINISTRACIÓN. La administración de la sociedad estará a cargo de un Administrador Único, quien podrá ser socio o persona ajena a la sociedad y durará en su cargo hasta que su sucesor tome posesión. La vigilancia estará a cargo de un Comisario.",
 trans="ÚNICA. Los accionistas, constituidos en asamblea general, designan como Administrador Único a Rodrigo Aníbal Ledezma Fierro y como Comisario a Fernando Ismael Ledezma Fierro, quienes aceptan sus cargos y protestan su fiel desempeño.",
 cierre="Se hace constar que se solicitó la inscripción de esta escritura en el Registro Público de Comercio con el folio mercantil electrónico N-2018057302.")
ref=[["# ESCRITURA NÚMERO 37,481",
 "En la ciudad de Saltillo, Coahuila de Zaragoza, a 9 de septiembre de 2022, ante mí, Lic. Armando Josué Treviño Cepeda, Titular de la Notaría Pública número 12 de esta demarcación, comparece Gabriela Montserrat Orozco Villa, en su carácter de delegada especial de la asamblea general extraordinaria de accionistas de Grupo Industrial Sierra Alta, S.A. de C.V., celebrada el 25 de agosto de 2022, cuya acta se protocoliza en esta escritura, y quien me exhibe el libro de actas, la lista de asistencia y el acta que agrego al apéndice.",
 "## ANTECEDENTES",
 "I. La sociedad se constituyó mediante la escritura número 33,902 de fecha 22 de junio de 2018, otorgada ante la fe de la Lic. Patricia Iliana Zepeda Lozano, Notaria Pública número 56 de Saltillo, Coahuila de Zaragoza, inscrita bajo el folio mercantil electrónico N-2018057302.",
 "II. Se encontraba presente el cien por ciento del capital social, por lo que la asamblea se declaró legalmente instalada sin necesidad de convocatoria previa.",
 "## ACUERDOS"],
 ["PRIMERO. Se aprueba el cambio de denominación social de la sociedad, para que en lo sucesivo se denomine Sierra Alta Manufacturas, S.A. de C.V., modificándose en consecuencia la cláusula PRIMERA de los estatutos sociales.",
 "SEGUNDO. Se revoca el nombramiento de Rodrigo Aníbal Ledezma Fierro como Administrador Único y se designa en su lugar, como nueva Administradora Única, a Gabriela Montserrat Orozco Villa, quien acepta el cargo y protesta su fiel desempeño.",
 "TERCERO. Los poderes otorgados con anterioridad por el administrador sustituido subsistirán hasta que sean revocados expresamente por la nueva administración.",
 "CUARTO. Se autoriza a la delegada especial para que protocolice el acta y gestione la inscripción de la presente escritura en el Registro Público de Comercio.",
 "## CIERRE",
 "La compareciente manifiesta que la presente escritura se encuentra pendiente de inscripción en el Registro Público de Comercio. Leída que fue esta escritura y explicado su valor y consecuencias legales, la firma ante mí. DOY FE. Firma y sello del Notario, Lic. Armando Josué Treviño Cepeda."]]
pe=poder(dict(esc="34,610",ciudad="Saltillo, Coahuila de Zaragoza",fecha="14 de marzo de 2019",notario="Lic. Patricia Iliana Zepeda Lozano",nn="56",
 otorgante="Rodrigo Aníbal Ledezma Fierro, en su carácter de Administrador Único",den="Grupo Industrial Sierra Alta, S.A. de C.V.",escacta="33,902",folio="N-2018057302",
 tipo="un poder especial",apoderado="Iván Eduardo Salgado Preciado",
 clausulas=["PRIMERA. Poder especial para pleitos y cobranzas, con todas las facultades generales y las especiales que requieran cláusula especial conforme a la ley, en los términos del primer párrafo del artículo 2554 del Código Civil Federal, para ser ejercido ante autoridades judiciales, administrativas y del trabajo.",
 "SEGUNDA. Poder especial para actos de administración, en los términos del segundo párrafo del artículo 2554 del Código Civil Federal, limitado a la administración de la planta de la sociedad ubicada en Saltillo, Coahuila."],
 p2=["TERCERA. LIMITACIONES. Las facultades conferidas se limitan estrictamente a las descritas en las cláusulas anteriores. El apoderado ejercerá su encargo de manera individual y rendirá cuentas a la administración de la sociedad.",
 "CUARTA. VIGENCIA. El presente poder estará vigente por tiempo indefinido en tanto no sea revocado por escrito por la sociedad.",
 "## CIERRE",
 "Leída que fue esta escritura al compareciente y explicado su valor y consecuencias legales, la firma ante mí. DOY FE. Firmas: Rodrigo Aníbal Ledezma Fierro; Iván Eduardo Salgado Preciado. Firma y sello de la Notaria, Lic. Patricia Iliana Zepeda Lozano."]))
E["empresa-con-problemas"]={"acta":acta(G),"reforma":ref,"poder-especial":pe}

# ---- 3 LISTA
D=dict(esc="27,764",ciudad="Hermosillo, Sonora",fecha="8 de septiembre de 2017",notario="Lic. Mariana Itzel Beltrán Cuéllar",nn="31",
 den="Logística Desierto Dorado, S.A. de C.V.",dom="la ciudad de Hermosillo, Sonora, con oficinas en Calle Ficticia 480, Colonia Parque de Ejemplo, C.P. 83000",
 dur="indefinida",obj="la prestación de servicios de transporte terrestre de carga, almacenaje, distribución y logística, así como el arrendamiento de equipo de transporte.",
 cap="$3,000,000.00 M.N.",nacc="3,000",val="$1,000.00 M.N.",
 acc=[("Ramón Eduardo Bustamante Quiroga","1,350","45%"),("Aurelio Zambrano Heredia","1,050","35%"),("Dulce Karina Ochoa Ibarra","600","20%")],
 admtxt="SÉPTIMA. ADMINISTRACIÓN. La administración de la sociedad estará a cargo de un Consejo de Administración integrado por tres miembros propietarios, designados por la asamblea de accionistas, quienes durarán un año en su cargo. La vigilancia estará a cargo de un Comisario.",
 trans="ÚNICA. Los accionistas, constituidos en asamblea general, designan como integrantes del Consejo de Administración a Ramón Eduardo Bustamante Quiroga como Presidente, Aurelio Zambrano Heredia como Secretario y Dulce Karina Ochoa Ibarra como Consejera, y como Comisario a Leonel Archundia Pérez, quienes aceptan sus cargos y protestan su fiel desempeño.",
 cierre="Se hace constar que la sociedad quedó registrada ante el Servicio de Administración Tributaria con el RFC LDD170908QZ5 y que se solicitó su inscripción con el folio mercantil electrónico N-2017091156.")
pd=poder(dict(esc="29,118",ciudad="Hermosillo, Sonora",fecha="3 de febrero de 2020",notario="Lic. Mariana Itzel Beltrán Cuéllar",nn="31",
 otorgante="Ramón Eduardo Bustamante Quiroga, en su carácter de Presidente del Consejo de Administración",den="Logística Desierto Dorado, S.A. de C.V.",escacta="27,764",folio="N-2017091156",
 tipo="un poder general",apoderado="Miguel Ángel Corral Soto",
 clausulas=["PRIMERA. Poder general para pleitos y cobranzas, con todas las facultades generales y las especiales que requieran cláusula especial conforme a la ley, en los términos del primer párrafo del artículo 2554 del Código Civil Federal y sus correlativos de los códigos civiles de los estados.",
 "SEGUNDA. Poder general para actos de administración, en los términos del segundo párrafo del artículo 2554 del Código Civil Federal, para administrar los bienes y negocios de la sociedad y celebrar contratos de transporte y almacenaje.",
 "TERCERA. Poder general para actos de dominio, en los términos del tercer párrafo del artículo 2554 del Código Civil Federal, con facultad para enajenar y gravar los bienes de la sociedad."],
 p2=["CUARTA. Facultad para suscribir títulos de crédito, en los términos del artículo 9 de la Ley General de Títulos y Operaciones de Crédito, para girar, aceptar, endosar y avalar títulos de crédito a nombre de la sociedad.",
 "QUINTA. VIGENCIA. El presente poder estará vigente por tiempo indefinido en tanto no sea revocado por escrito por la sociedad.",
 "## CIERRE",
 "Leída que fue esta escritura al compareciente y explicado su valor y consecuencias legales, la firma ante mí. DOY FE. Firmas: Ramón Eduardo Bustamante Quiroga; Miguel Ángel Corral Soto. Firma y sello de la Notaria, Lic. Mariana Itzel Beltrán Cuéllar."]))
E["empresa-en-lista"]={"acta":acta(D),"poder-general":pd}

# ============ RENDER ============
scan_src={}
for slug,docs in E.items():
    for name,pages in docs.items():
        fn=f"{name}-constitutiva" if name=="acta" else name
        fn={"acta":"acta-constitutiva","reforma":"reforma-estatutos"}.get(name,name)+".pdf"
        key=(slug,fn)
        if slug=="empresa-con-problemas" and name=="poder-especial":
            render(f"{S}/poder-especial-src.pdf",pages,key); continue
        render(f"{R}/expedientes-demo/{slug}/{fn}",pages,key)

# ============ SCAN ============
import numpy as np
from PIL import Image
subprocess.run(["pdftoppm","-r","150","-png",f"{S}/poder-especial-src.pdf",f"{S}/scan"],check=True)
imgs=[]
rng=np.random.default_rng(7)
for f in sorted(x for x in os.listdir(S) if x.startswith("scan-") and x.endswith(".png")):
    im=Image.open(f"{S}/{f}").convert("L")
    im=im.rotate(1.0,resample=Image.BICUBIC,expand=False,fillcolor=250)
    a=np.asarray(im).astype(np.float32)
    a=a*0.96+rng.normal(0,6,a.shape)+ (rng.random(a.shape)<0.002)*-60
    imgs.append(Image.fromarray(np.clip(a,0,255).astype(np.uint8)))
imgs[0].save(f"{R}/expedientes-demo/empresa-con-problemas/poder-especial.pdf",save_all=True,append_images=imgs[1:],resolution=150,quality=75)

# ============ ESPERADO ============
def norm(s): return re.sub(r"\s+"," ",s)
def D_(slug,fn,pg,cita,valor=None):
    src=PAGES[(slug,fn)][pg-1]
    assert norm(cita) in src,(slug,fn,pg,cita)
    return {"valor":valor if valor is not None else cita,"documento":fn,"pagina":pg,"cita":cita}
N=lambda v:{"valor":v,"documento":None,"pagina":None,"cita":None}
AC="acta-constitutiva.pdf"
def esperado(slug,P,rfc_in_doc,adm,integr,apod,reformas=[]):
    d=lambda pg,cita,valor=None,fn=AC:D_(slug,fn,pg,cita,valor)
    acc=[{"nombre":d(1,a[0]),"acciones":d(2,f"{a[0]}: {a[1]} acciones",a[1]) if False else d(2,f"{a[1]} acciones",a[1]) ,"porcentaje":d(2,f"{a[2]} del capital social",a[2])} for a in P["acc"]]
    # nombres from page 2 (suscripcion) to share page with acciones
    for x,a in zip(acc,P["acc"]): x["nombre"]=d(2,a[0])
    iso=lambda t:t
    return {"datosGenerales":{
      "denominacion":d(2,P["den"]),
      "rfc":d(3,P["rfc"]) if rfc_in_doc else N(None),
      "fechaConstitucion":d(1,P["fecha"],P["iso"]),
      "numeroEscritura":d(1,"ESCRITURA NÚMERO "+P["esc"],P["esc"]),
      "notario":d(1,P["notario"]),
      "ciudadNotaria":d(1,P["ciudad"]),
      "folioMercantil":d(3,P["folio"]),
      "domicilioSocial":d(2,P["dom"].split(", con")[0]) if False else d(2,P["domcita"],P["domval"]),
      "duracion":d(2,"La duración de la sociedad será de "+P["dur"],P["dur"])},
     "objetoSocial":d(2,P["obj"].split(",")[0],P["obj"]),
     "capitalSocial":{"capitalTotal":d(2,P["cap"]),"accionistas":acc},
     "administracion":{"tipo":adm,"integrantes":integr},
     "apoderados":apod,"reformas":reformas}
def facs(fn,pg_map,docslug,slug):
    out={}
    for k,(pg,cita) in pg_map.items():
        out[k]=D_(slug,fn,pg,cita,"sí") if cita else {"valor":"no","documento":None,"pagina":None,"cita":None}
    return out
def apod(slug,fn,nombre,esc,fecha,iso,fmap):
    return {"nombre":D_(slug,fn,1,nombre),"escritura":D_(slug,fn,1,"ESCRITURA NÚMERO "+esc,esc),"fecha":D_(slug,fn,1,fecha,iso),
      "facultades":facs(fn,fmap,None,slug),"revocado":{"valor":"no","documento":None,"pagina":None,"cita":None}}
full=lambda: {"pleitosCobranzas":(1,"Poder general para pleitos y cobranzas"),"actosAdministracion":(1,"Poder general para actos de administración"),"actosDominio":(1,"Poder general para actos de dominio"),"titulosCredito":(2,"Facultad para suscribir títulos de crédito")}

def finish(slug,exp,fuentes_key):
    json.dump(exp,open(f"{R}/expedientes-demo/{slug}/esperado.json","w"),ensure_ascii=False,indent=2)

# limpia
L.update(rfc="CVN190315AB1",iso="2019-03-15",folio="N-2019034871",domcita="la ciudad de Monterrey, Nuevo León",domval="Monterrey, Nuevo León (Avenida Ficticia 1250, Colonia Valle de Ejemplo, C.P. 64000)")
s="empresa-limpia"
exp=esperado(s,L,True,D_(s,AC,3,"Administrador Único",None),
  [{"nombre":D_(s,AC,3,"Héctor Manuel Rangel Cavazos"),"cargo":D_(s,AC,3,"Administrador Único")},{"nombre":D_(s,AC,3,"Jorge Luis Cantú Ramos"),"cargo":D_(s,AC,3,"Comisario")}],
  [apod(s,"poder-general.pdf","Laura Patricia Garza Salinas","51,730","12 de agosto de 2021","2021-08-12",full())])
finish(s,exp,None)
# problemas
G.update(rfc=None,iso="2018-06-22",folio="N-2018057302",domcita="la ciudad de Saltillo, Coahuila de Zaragoza",domval="Saltillo, Coahuila de Zaragoza (Carretera Ficticia kilómetro 14, Parque Industrial Ejemplo, C.P. 25200)")
s="empresa-con-problemas"; RF="reforma-estatutos.pdf"; PE="poder-especial.pdf"
exp=esperado(s,G,False,D_(s,AC,3,"Administrador Único",None),
  [{"nombre":D_(s,AC,3,"Rodrigo Aníbal Ledezma Fierro"),"cargo":D_(s,AC,3,"Administrador Único","Administrador Único (original; sustituido por la escritura 37,481)")},
   {"nombre":D_(s,RF,2,"Gabriela Montserrat Orozco Villa"),"cargo":D_(s,RF,2,"nueva Administradora Única","Administradora Única (vigente desde la escritura 37,481)")}],
  [apod(s,PE,"Iván Eduardo Salgado Preciado","34,610","14 de marzo de 2019","2019-03-14",{"pleitosCobranzas":(1,"Poder especial para pleitos y cobranzas"),"actosAdministracion":(1,"Poder especial para actos de administración"),"actosDominio":(1,None),"titulosCredito":(1,None)})],
  [{"escritura":D_(s,RF,1,"ESCRITURA NÚMERO 37,481","37,481"),"fecha":D_(s,RF,1,"9 de septiembre de 2022","2022-09-09"),
    "descripcion":D_(s,RF,2,"se denomine Sierra Alta Manufacturas, S.A. de C.V.","Cambio de denominación a Sierra Alta Manufacturas, S.A. de C.V. y sustitución del Administrador Único (Gabriela Montserrat Orozco Villa en lugar de Rodrigo Aníbal Ledezma Fierro); pendiente de inscripción")}])
finish(s,exp,None)
# lista
D.update(rfc="LDD170908QZ5",iso="2017-09-08",folio="N-2017091156",domcita="la ciudad de Hermosillo, Sonora",domval="Hermosillo, Sonora (Calle Ficticia 480, Colonia Parque de Ejemplo, C.P. 83000)")
s="empresa-en-lista"
exp=esperado(s,D,True,D_(s,AC,3,"Consejo de Administración",None),
  [{"nombre":D_(s,AC,3,"Ramón Eduardo Bustamante Quiroga"),"cargo":D_(s,AC,3,"como Presidente","Presidente")},
   {"nombre":D_(s,AC,3,"Aurelio Zambrano Heredia"),"cargo":D_(s,AC,3,"como Secretario","Secretario")},
   {"nombre":D_(s,AC,3,"Dulce Karina Ochoa Ibarra"),"cargo":D_(s,AC,3,"como Consejera","Consejera")}],
  [apod(s,"poder-general.pdf","Miguel Ángel Corral Soto","29,118","3 de febrero de 2020","2020-02-03",full())])
finish(s,exp,None)

# ============ FUENTES ============
F={
 "CVN190315AB1":{"siger":{"folioMercantil":"N-2019034871","denominacion":"Comercializadora Valle Norte, S.A. de C.V.","fechaInscripcion":"2019-03-28","actosInscritos":["Constitución de sociedad","Otorgamiento de poder general (escritura 51,730)"]},
   "listas":[],"juicios":[],"ine":[{"nombre":"Laura Patricia Garza Salinas","vigente":True,"vigenciaHasta":"2031-05-14"},{"nombre":"Héctor Manuel Rangel Cavazos","vigente":True,"vigenciaHasta":"2030-02-20"}],
   "maps":{"domicilio":"Avenida Ficticia 1250, Colonia Valle de Ejemplo, Monterrey, Nuevo León, C.P. 64000","tipoLugar":"oficina","coincideConGiro":True},"fechaConsulta":"2026-11-28"},
 "GIS180622KX4":{"siger":{"folioMercantil":"N-2018057302","denominacion":"Grupo Industrial Sierra Alta, S.A. de C.V.","fechaInscripcion":"2018-07-06","actosInscritos":["Constitución de sociedad"]},
   "listas":[],"juicios":[{"tipo":"Civil","expediente":"1432/2023","juzgado":"Juzgado Tercero de Primera Instancia en Materia Civil de Saltillo (ficticio)","estado":"en trámite"}],
   "ine":[{"nombre":"Iván Eduardo Salgado Preciado","vigente":False,"vigenciaHasta":"2024-06-30"},{"nombre":"Gabriela Montserrat Orozco Villa","vigente":True,"vigenciaHasta":"2032-09-12"}],
   "maps":{"domicilio":"Carretera Ficticia kilómetro 14, Parque Industrial Ejemplo, Saltillo, Coahuila de Zaragoza, C.P. 25200","tipoLugar":"nave industrial","coincideConGiro":True},"fechaConsulta":"2026-11-28"},
 "LDD170908QZ5":{"siger":{"folioMercantil":"N-2017091156","denominacion":"Logística Desierto Dorado, S.A. de C.V.","fechaInscripcion":"2017-09-21","actosInscritos":["Constitución de sociedad","Otorgamiento de poder general (escritura 29,118)"]},
   "listas":[{"lista":"SAT 69-B","nombreBuscado":"Aurelio Zambrano Heredia","nombreEncontrado":"Aurelio Zamarano Heredia","similitud":0.93}],"juicios":[],
   "ine":[{"nombre":"Miguel Ángel Corral Soto","vigente":True,"vigenciaHasta":"2029-11-03"}],
   "maps":{"domicilio":"Calle Ficticia 480, Colonia Parque de Ejemplo, Hermosillo, Sonora, C.P. 83000","tipoLugar":"terreno baldío","coincideConGiro":False},"fechaConsulta":"2026-11-28"}}
json.dump(F,open(f"{R}/data/fuentes-ficticias.json","w"),ensure_ascii=False,indent=2)
json.dump({"|".join(k):v for k,v in PAGES.items()},open(f"{S}/pages.json","w"),ensure_ascii=False)
print("ok")
