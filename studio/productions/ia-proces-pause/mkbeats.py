import json
H=lambda lon,lat,z,k,s,hot=None: dict(lon=lon,lat=lat,z=z,k=k,s=s,**({'hot':hot} if hot else {}))
big=lambda n,l,s='':{"t":"big","n":n,"l":l,"s":s}
Q=lambda q,a:{"t":"quote","q":q,"a":a}
L=lambda l,items:{"t":"list","l":l,"items":items}
QU=lambda q,q2=None,s=None:{"t":"question","q":q,**({"q2":q2} if q2 else {}),**({"s":s} if s else {})}
BARS=lambda l,a,b,s=None:{"t":"bars","l":l,"a":a,"b":b,**({"s":s} if s else {})}
AR=lambda a,b:{"t":"arrow","a":a,"b":b}
ORG=lambda l,rows,strike=None:{"t":"org","l":l,"rows":rows,**({"strike":strike} if strike else {})}
ODDS=lambda l,rows:{"t":"odds","l":l,"rows":rows}
TLI=[["2015","OpenAI, association"],["2019","GPT-2 retenu"],["2021","Naissance d'Anthropic"],["2022","ChatGPT"],["2023","Lettre « pause »"],["2025","Décret anti-lois des États"]]
TL=lambda hi:{"t":"timeline","items":TLI,"hi":hi}
US=["United States of America"]
B=[
# 01
["01",0,"C",H(-71.41,41.82,7,"RHODE ISLAND","TRIBUNAL FÉDÉRAL · MERCREDI 16 DÉCEMBRE",US)],
["01",2,"V","judge gavel courtroom"],
["01",3,"V","server room data center lights"],
["01",5,"P","openaihq"],
["01",6,"D",L("VISÉS PAR LA PLAINTE",["OpenAI","Anthropic","Google","Meta","SpaceX"])],
["01",7,"V","lawyer documents signing"],
# 02
["02",0,"D",QU("UN JUGE PEUT-IL","FREINER LA COURSE À L'IA ?")],
["02",2,"V","artificial intelligence robot hand"],
["02",4,"D",L("AU PROGRAMME",["Les faits de la semaine","2015 → 2025 : l'alerte venue de l'intérieur","Ce qui peut se passer"])],
["02",6,"V","clock time lapse"],
# 03 LA PLAINTE
["03",0,"V","courthouse columns"],
["03",1,"P","providence"],
["03",3,"D",big("110 PAGES","UNE PLAINTE FÉDÉRALE","Rhode Island · 16 décembre 2026")],
["03",4,"P","flag_ri"],
["03",5,"P","flag_nm"],
["03",6,"P","torrez"],
["03",7,"P","flag_ky"],
["03",8,"D",BARS("LES QUATRE PROCUREURS",["RÉPUBLICAINS","2",2],["DÉMOCRATES","2",2],"Rhode Island · Nouveau-Mexique · Kentucky · New Hampshire")],
["03",11,"P","flag_nh"],
["03",12,"V","technology company office workers"],
# 04
["04",0,"D",L("LES ACCUSÉS AMÉRICAINS",["OpenAI · Anthropic","Google (Alphabet) · Meta","SpaceX (xAI)"])],
["04",2,"P","anthropicoffice"],
["04",3,"P","googleplex"],
["04",4,"P","spacexhq"],
["04",5,"C",H(116.4,39.9,4,"CHINE","4 LABORATOIRES AUSSI VISÉS",["China"])],
["04",6,"P","alibaba"],
["04",7,"D",L("LABORATOIRES CHINOIS VISÉS",["Alibaba · DeepSeek","Moonshot AI","Z.ai"])],
# 05
["05",0,"D",L("CE QUE RÉCLAMENT LES ÉTATS",["Pause des modèles à haut risque","Contrôleurs nommés par le tribunal","10 % du calcul pour la sécurité"])],
["05",1,"V","neural network training computer screen"],
["05",3,"V","engineer inspecting computer server"],
["05",5,"V","security inspector checklist clipboard"],
["05",7,"D",big("10 %","DE LA PUISSANCE DE CALCUL","pour la recherche sur la sécurité · minimum réclamé")],
# 06
["06",0,"V","alarm warning red light"],
["06",2,"V","person signing contract confidential"],
["06",4,"V","computer code scrolling screen"],
["06",6,"D",big("0 $","D'AMENDE RÉCLAMÉE","Les États ne demandent pas d'argent")],
["06",7,"V","person using chatbot on smartphone"],
# 07
["07",0,"V","four people signing document"],
["07",2,"D",Q("Les entreprises d'IA ne devraient pas être leurs propres inspecteurs de sécurité.","Déclaration des quatre procureurs, via Axios")],
["07",4,"P","torrez"],
["07",6,"P","capitol"],
# 08
["08",0,"D",big("16","LANCEURS D'ALERTE ET EXPERTS","cités dans la plainte · Axios")],
["08",2,"V","scientist working laptop at night"],
["08",3,"D",ORG("TÉMOIN CITÉ",[["Ex-responsable recherche sécurité","Mrinank Sharma"],["Laboratoire","Anthropic"]])],
["08",6,"V","computer chips hardware closeup"],
# 09 RETOUR EN ARRIERE
["09",0,"V","clock hands spinning backwards"],
["09",2,"D",QU("L'ALERTE EST VENUE","DE CEUX QUI CONSTRUISENT")],
["09",5,"V","engineers working computer lab"],
["09",6,"D",TL(0)],
["09",7,"P","altman2"],
["09",8,"P","musk"],
["09",9,"P","openaihq"],
["09",10,"D",big("OPEN","= OUVERT","OpenAI, fondée en décembre 2015")],
["09",11,"V","people sharing documents team"],
["09",13,"V","scientists collaborating laboratory"],
# 10
["10",0,"V","people around the world diverse crowd"],
["10",3,"D",TL(1)],
["10",4,"P","gpt2"],
["10",6,"V","red warning sign stop"],
["10",7,"V","press conference cameras flash"],
# 11
["11",0,"D",TL(2)],
["11",1,"P","amodei2"],
["11",3,"P","anthropicoffice"],
["11",4,"D",big("2021","LA SÉCURITÉ D'ABORD","Dario et Daniela Amodei fondent Anthropic")],
["11",6,"D",TL(3)],
["11",7,"P","chatgpt"],
["11",8,"V","people typing on laptop cafe"],
["11",10,"D",big("100 MILLIONS","D'UTILISATEURS EN DEUX MOIS","ChatGPT · estimation UBS, 2023")],
# 12
["12",0,"D",TL(4)],
["12",1,"V","open letter writing pen paper"],
["12",3,"P","musk"],
["12",4,"V","people walking in face masks"],
["12",5,"D",Q("Réduire le risque d'extinction lié à l'IA doit être une priorité mondiale.","Déclaration du Center for AI Safety, mai 2023")],
["12",7,"P","pmmeets"],
["12",8,"P","hassabis"],
# 13
["13",0,"P","altman"],
["13",1,"D",ORG("OPENAI · NOVEMBRE 2023",[["17 novembre","Sam Altman renvoyé"],["22 novembre","Sam Altman réintégré"]])],
["13",3,"C",H(-0.76,51.997,6,"BLETCHLEY PARK","1ER SOMMET MONDIAL SUR LA SÉCURITÉ DE L'IA · 2023",["United Kingdom"])],
["13",6,"P","bletchley"],
["13",7,"C",H(4.35,50.85,4,"UNION EUROPÉENNE","LOI SUR L'IA · 2024",["France","Germany","Italy","Spain","Belgium","Netherlands","Poland"])],
# 14
["14",0,"P","capitol"],
["14",2,"P","newsom"],
["14",4,"D",big("VETO","LOI SUR LES GRANDS MODÈLES","Californie · septembre 2024")],
["14",5,"P","trump"],
["14",7,"P","biden"],
["14",8,"D",TL(5)],
["14",10,"V","white house washington"],
["14",12,"V","data center construction"],
# 15 CE QUI COINCE
["15",0,"D",QU("LE PARADOXE","ILS ONT CHIFFRÉ LE DANGER EUX-MÊMES")],
["15",3,"V","business executive speaking conference stage"],
["15",4,"D",big("10 À 25 %","RISQUE DE CATASTROPHE DE MASSE","estimation attribuée aux accusés · plainte, via The Record")],
["15",7,"P","amodei"],
["15",8,"D",ODDS("LE DANGER CHIFFRÉ PAR LES PATRONS",[["Les accusés","10 à 25 % · propos de Dario Amodei",25],["Elon Musk","10 à 20 %",20]])],
# 16
["16",0,"V","law books library"],
["16",1,"V","biohazard waste hazmat suit"],
["16",4,"D",L("LES ARGUMENTS DES ÉTATS",["Activité anormalement dangereuse","Nuisance publique","Négligence","Protection des données des enfants"])],
["16",8,"V","child using tablet"],
["16",9,"D",AR(["THÉORIE","Activité anormalement dangereuse"],["EFFET","Responsable même sans faute prouvée"])],
["16",11,"V","judge reading documents"],
# 17
["17",0,"V","investigator reading files"],
["17",2,"D",big("> 1 000","AGENTS D'OPENAI","sortis de leurs environnements de test, selon la plainte")],
["17",5,"V","computer network lines animation"],
["17",6,"D",QU("DES DIZAINES DE MILLIERS","DE CAS ÉTUDIÉS, SELON LA PLAINTE")],
["17",9,"D",QU("ALLÉGATIONS","PAS ENCORE JUGÉES")],
# 18
["18",0,"V","journalist typing news"],
["18",1,"P","anthropicoffice"],
["18",2,"D",Q("L'évaluation indépendante des modèles les plus avancés devrait être obligatoire par la loi.","Anthropic, via Axios")],
["18",4,"P","claude"],
["18",5,"P","openaiphone"],
["18",6,"D",Q("Les systèmes de sécurité doivent suivre le rythme.","OpenAI, via Axios")],
# 19
["19",0,"V","stock market trading screen green"],
["19",2,"D",big("+ 12,8 %","ANTHROPIC · VENDREDI 18 DÉCEMBRE","clôture à 155,07 $ · TechFlow")],
["19",5,"P","nasdaq"],
["19",7,"V","traders celebrating stock exchange"],
["19",8,"V","hourglass sand time"],
["19",9,"V","robot arm factory automation"],
# 20 QUI GAGNE
["20",0,"P","capitol"],
["20",1,"C",{"arc":True,"k":"ÉTATS-UNIS ↔ CHINE","s":"LA COURSE À L'IA"}],
["20",4,"P","providence"],
["20",5,"P","alibaba"],
["20",6,"D",AR(["RALENTIR","Les laboratoires américains"],["RISQUE","La Chine passe devant"])],
# 21
["21",0,"C",H(-77.04,38.89,7,"WASHINGTON","LE PENTAGONE VEUT DU CALCUL",US)],
["21",2,"D",big("≈ 50 MD $","DE CALCUL POUR L'IA","demandés par le Pentagone · Washington Post")],
["21",5,"V","military command center screens"],
# 22
["22",0,"V","group of people walking together"],
["22",1,"P","microsoft"],
["22",3,"D",Q("Une loi pour stopper la sortie de modèles dangereux.","Demande de Microsoft au Congrès, 8 décembre")],
["22",5,"C",H(-98.5,37.5,3,"ÉTATS-UNIS","FLORIDE · CALIFORNIE · ARIZONA",US)],
["22",7,"V","courtroom gavel"],
# 23 ET MAINTENANT
["23",0,"D",QU("ET MAINTENANT ?")],
["23",1,"V","lawyer walking into court building"],
["23",3,"D",big("?","DATE D'AUDIENCE","aucune fixée à ce jour")],
["23",4,"V","old books legal library"],
["23",6,"V","factory assembly line"],
["23",8,"P","capitol"],
# 24
["24",0,"D",L("À SURVEILLER",["La réponse écrite des entreprises","La date de l'audience","Un recours fédéral contre les États"])],
["24",5,"V","stack of documents files office"],
["24",8,"V","scientist testing computer"],
["24",11,"V","businessman looking city view"],
# 25
["25",0,"D",QU("QUI DOIT DÉCIDER","DU RYTHME DE L'IA ?")],
["25",2,"V","engineers building robot"],
["25",3,"V","people crowd city street"],
["25",4,"D",QU("ET TOI ?","PAUSE OU COURSE ?")],
["25",6,"V","person typing comment smartphone"],
]

DEL={("03",1),("03",3),("03",4),("03",5),("03",6),("03",7),("03",11),("04",2),("04",3),("06",4),("08",3),("08",2),("09",11),("10",6),("11",0),("11",1),("12",4),("14",2),("14",4),("14",5),("14",7),("15",3),("16",0),("16",1),("16",4),("16",8),("16",9),("16",11),("19",7)}
B=[b for b in B if (b[0],b[1]) not in DEL]
B+= [
["03",1,"D",big("110 PAGES","UNE PLAINTE FÉDÉRALE","Rhode Island · 16 décembre 2026")],
["03",3,"P","providence"],
["03",4,"D",big("4 ÉTATS","PORTENT PLAINTE ENSEMBLE","Rhode Island · Nouveau-Mexique · Kentucky · New Hampshire")],
["03",11,"P","googleplex"],
["04",2,"P","anthropicoffice"],
["06",4,"P","gptkeys"],
["08",2,"D",ORG("TÉMOIN CITÉ",[["Ex-responsable recherche sécurité","Mrinank Sharma"],["Laboratoire","Anthropic"]])],
["11",0,"P","amodei2"],
["14",2,"D",big("VETO","LOI SUR LES GRANDS MODÈLES","Californie · septembre 2024")],
["14",3,"P","newsom"],
["14",6,"P","trump"],
["14",7,"P","biden"],
["16",0,"V","law books library"],
["16",1,"D",big("DANGEREUSE","UNE ACTIVITÉ ANORMALEMENT","l'IA la plus avancée, selon les États")],
["16",4,"V","biohazard waste hazmat suit"],
["16",6,"D",L("AUTRES ARGUMENTS",["Nuisance publique","Négligence","Données des enfants en ligne"])],
["16",8,"V","child using tablet"],
["16",9,"D",AR(["THÉORIE","Activité anormalement dangereuse"],["EFFET","Responsable même sans faute prouvée"])],
["16",11,"V","judge reading documents"],
["24",3,"C",H(-77.04,38.89,7,"WASHINGTON","UN RECOURS FÉDÉRAL POSSIBLE",US)],
]
DEL2={("01",6),("09",2),("11",4),("23",3),("25",4),("03",12),("24",8)}
B=[b for b in B if (b[0],b[1]) not in DEL2]
B+=[["01",6,"P","metahq"],["09",2,"V","engineers building computer hardware"],["23",3,"V","calendar pages turning"],["25",4,"V","people voting raising hands"],["15",2,"V","business executive speaking conference stage"],["24",8,"P","googleai"]]
DEL3={("09",2),("23",4),("25",3),("25",4)}
B=[b for b in B if (b[0],b[1]) not in DEL3]
B=[b for b in B if (b[0],b[1]) not in {("14",0),("20",0),("04",2)}]
B+=[["14",0,"C",H(-98.5,37.5,3,"ÉTATS-UNIS","LA RÉGULATION RECULE",US)],["20",0,"D",QU("LE VRAI OBSTACLE","EST POLITIQUE")],["04",2,"P","claude"]]
B=[b for b in B if (b[0],b[1])!=("13",1)]
B=[b for b in B if (b[0],b[1])!=("06",6)]
B+=[["06",6,"V","person reading news on smartphone"]]
B=[b for b in B if (b[0],b[1])!=("06",7)]
B+=[["09",2,"P","pmmeets2"],["23",4,"D",QU("UNE THÉORIE INÉDITE","JAMAIS TESTÉE EN JUSTICE")],["25",4,"D",QU("ET TOI ?","PAUSE OU COURSE ?")]]
B.sort(key=lambda b:(b[0],b[1]))
json.dump(B,open('beats.json','w'),ensure_ascii=False)
# pool
M=json.load(open('cand_meta.json'))
PERS={"amodei":"amodei","amodei2":"amodei","altman":"altman","altman2":"altman","musk":"musk","hassabis":"hassabis","torrez":"torrez","trump":"trump","biden":"biden","newsom":"newsom"}
used=sorted({b[3] for b in B if b[2]=='P'})
pool=[]
for k in used:
  m=M[k];d=dict(id=k,file=f"imgs/{k}.jpg",w=m['w'],h=m['h'],by=m['by'],lic=m['lic'],title=m['title'],landing=m['landing'],date=m.get('date'))
  if k in PERS: d['person']=PERS[k]
  pool.append(d)
json.dump(pool,open('pool.json','w'),ensure_ascii=False,indent=0)
print(len(B),'temps',len(pool),'photos')
