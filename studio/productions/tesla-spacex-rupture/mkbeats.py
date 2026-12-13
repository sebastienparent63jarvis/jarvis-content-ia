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
TL=lambda hi:{"t":"timeline","items":[["1995","Zip2"],["1999","X.com → PayPal"],["2002","SpaceX"],["2004","Tesla"],["2008","L'année du tout ou rien"],["2026","SpaceX en Bourse"]],"hi":hi}
US=["United States of America"]
B=[
["01",0,"C",H(-74.01,40.71,10,"WALL STREET","LUNDI 7 DÉCEMBRE",US)],
["01",2,"V","stock market screen red numbers"],
["01",3,"D",big("≈ 168 MD $","DE VALEUR BOURSIÈRE ENVOLÉE","Tesla, lundi 7 décembre · Yahoo Finance")],
["01",4,"P","musk"],
["01",7,"P","spacexhq"],
["02",0,"D",QU("TESLA + SPACEX","POURQUOI ÇA N'A PAS MARCHÉ ?")],
["02",2,"V","trader looking at screens"],
["02",5,"D",L("AU PROGRAMME",["Les faits de la semaine","1971 → 2026 : l'empire Musk","Ce qui peut se passer"])],
["02",7,"V","businessman looking at city window"],
# ch 03 LE DIVORCE
["03",0,"V","wall street new york"],
["03",1,"P","sec"],
["03",3,"V","reading document paper"],
["03",4,"V","business meeting negotiation table"],
["03",6,"D",Q("Incapables de s'accorder sur les conditions, notamment la valorisation.","Avis de Tesla à la SEC, 7 décembre")],
["03",7,"P","spacexhq"],
["04",0,"V","empty conference room"],
["04",1,"D",ORG("DEUX COMITÉS SPÉCIAUX · OCTOBRE",[["Côté Tesla","comité indépendant"],["Côté SpaceX","comité indépendant"],["Elon Musk","hors des négociations"]])],
["04",2,"P","musk2"],
["04",4,"D",BARS("CE QUE MUSK DÉTIENT",["TESLA","≈ 20 %",20],["SPACEX · DROITS DE VOTE","> 80 %",80])],
["04",7,"V","people leaving office meeting room"],
["05",0,"V","wedding rings"],
["05",2,"D",BARS("VALEUR EN BOURSE · 4 DÉCEMBRE",["SPACEX","1 800 MD $",1800],["TESLA","1 600 MD $",1600])],
["05",5,"P","starship"],
["05",6,"P","msfirst"],
["05",6+0,"X",None],
["05",7,"D",big("3 400 MD $","ENSEMBLE","SpaceX + Tesla · 4 décembre")],
["06",0,"V","stock market graph falling"],
["06",1,"D",big("368 $","CLÔTURE DE TESLA · LUNDI","− 10,4 % · Yahoo Finance")],
["06",5,"V","stock trader monitors"],
["06",7,"C",H(8.68,50.11,6,"FRANCFORT","TESLA : − 15,4 % SUR LA SEMAINE",["Germany"])],
["07",0,"P","musk3"],
["07",1,"V","scrolling social media on smartphone"],
["07",3,"D",Q("Ce type, Elon, est vraiment difficile en affaires.","Elon Musk, sur X, 8 décembre")],
["07",5,"V","man laughing at phone"],
["07",7,"V","businessman thinking office window"],
# ch 08 retour
["08",0,"D",TL(0)],
["08",2,"C",H(28.19,-25.75,6,"PRETORIA","28 JUIN 1971",["South Africa"])],
["08",4,"P","pretoria"],
["08",5,"C",H(-75.0,48.0,3,"CANADA","1989 · À 17 ANS",["Canada"])],
["08",6,"V","university campus students"],
["08",8,"P","kimbal"],
["08",10,"V","old computer 1990s internet"],
["09",0,"P","compaq"],
["09",1,"D",big("307 M $","COMPAQ RACHÈTE ZIP2","1999 · Musk empoche 22 M $")],
["09",4,"V","online banking laptop"],
["09",7,"P","ebay"],
["09",9,"D",big("1,5 MD $","EBAY RACHÈTE PAYPAL","2002 · Musk touche ≈ 176 M $")],
["09",10,"P","musk5"],
["10",0,"D",big("100 M $","DE SA POCHE POUR SPACEX","2002")],
["10",3,"P","spacexhq"],
["10",4,"D",TL(3)],
["10",6,"V","electric car charging"],
["10",8,"P","eberhard"],
["10",9,"D",ORG("TESLA · 2003-2004",[["Cofondateur (2003)","Martin Eberhard"],["Cofondateur (2003)","Marc Tarpenning"],["Président du conseil (2004)","Elon Musk"]])],
["11",0,"P","falcon1"],
["11",2,"V","rocket explosion smoke"],
["11",4,"P","muskheat"],
["11",7,"C",H(167.73,9.05,3,"ATOLL DE KWAJALEIN","28 SEPTEMBRE 2008 · ORBITE",["Marshall Is."])],
["11",9,"D",big("1,6 MD $","CONTRAT DE LA NASA","décembre 2008 · ravitaillement de la Station spatiale")],
["11",11,"P","dragoniss"],
["12",0,"V","car factory robots"],
["12",2,"P","msmfg"],
["12",3,"P","dragondock"],
["12",6,"P","f9lz"],
["12",8,"P","f9land"],
["12",9,"D",big("1 000 MD $","TESLA EN BOURSE","octobre 2021")],
["13",0,"P","muskq"],
["13",1,"D",big("≈ 44 MD $","MUSK RACHÈTE TWITTER","2022 · devenu X")],
["13",4,"V","social media app smartphone"],
["13",5,"V","artificial intelligence server data center"],
["13",8,"P","trump"],
["13",10,"C",H(-77.04,38.9,7,"WASHINGTON","JANVIER → MAI 2025",US)],
["14",0,"P","gigatexas"],
["14",2,"D",big("1 000 MD $","PLAN DE RÉMUNÉRATION DE MUSK","approuvé en novembre 2025 · sur 10 ans, sous conditions")],
["14",5,"V","shareholders meeting audience applause"],
["14",6,"D",AR(["xAI","intelligence artificielle"],["SPACEX","février 2026"])],
["14",9,"D",big("135 $","SPACEX ENTRE EN BOURSE","12 juin 2026 · plus grosse introduction de l'histoire")],
# ch 15
["15",0,"V","business people discussing documents"],
["15",2,"D",BARS("RÉSULTAT D'EXPLOITATION ATTENDU · 2027",["SPACEX","> 110 MD $",110],["TESLA","≈ 18 MD $",18])],
["15",6,"V","electric car assembly line"],
["15",8,"P","musk6"],
["15",9,"D",big("3,5 %","MARGE D'EXPLOITATION DE TESLA","sur les quatre derniers trimestres · Electrek")],
["16",0,"P","starbase"],
["16",1,"V","businessmen handshake refusing"],
["16",3,"D",big("≥ 20 %","LA PRIME RÉCLAMÉE POUR TESLA","selon le Wall Street Journal, cité par Electrek")],
["16",7,"D",big("> 475 $","PAR ACTION TESLA POUR UN ACCORD","estimation de l'analyste Dan Ives")],
["16",10,"V","stock exchange trading floor"],
["17",0,"P","falcon1b"],
["17",2,"D",big("≈ 50 %","DILUTION POSSIBLE POUR SPACEX","fusion tout en actions · TechCrunch")],
["17",5,"V","two people arguing across table"],
["17",6,"V","empty chairs negotiation table"],
["18",0,"P","muskdragon"],
["18",1,"V","video conference call laptop"],
["18",3,"P","musk2"],
["18",6,"D",Q("Un étrange numéro de kabuki.","Elon Musk, 20 octobre")],
["18",8,"V","japanese theater stage"],
["19",0,"V","shipping containers port"],
["19",1,"C",{"arc":True,"k":"TESLA EN CHINE","s":"SPACEX ET LA SÉCURITÉ NATIONALE"}],
["19",4,"P","teslastore"],
["19",5,"V","us capitol building"],
# ch 20
["20",0,"V","stock exchange board numbers"],
["20",1,"C",H(-97.16,25.99,7,"STARBASE · TEXAS","SPACEX",US)],
["20",3,"D",big("+ 4 %","SPACEX · VENDREDI 11 DÉCEMBRE","144,76 $ · The Motley Fool")],
["20",7,"V","man relieved smiling office"],
["20",9,"V","nasdaq stock exchange screen"],
["21",0,"P","models"],
["21",1,"V","stock chart decline"],
["21",3,"D",big("475 $ → 375 $","OBJECTIF DE COURS DE BAIRD","décembre 2026")],
["21",7,"V","bank office building"],
["21",8,"V","self driving car city"],
["21",10,"P","optimus"],
["22",0,"P","optimus2"],
["22",1,"V","semiconductor chip factory"],
["22",3,"C",H(-97.74,30.27,6,"TEXAS","TERAFAB · USINE DE PUCES",US)],
["22",5,"D",big("≥ 16,8 MD $","DÉJÀ ENGAGÉS DANS TERAFAB","selon TechCrunch")],
["22",7,"V","factory workers assembly"],
# ch 23
["23",0,"V","man looking at stock charts night"],
["23",1,"V","bank building exterior"],
["23",2,"D",Q("Aucune transaction en vue.","Macquarie, après la fin des négociations")],
["23",5,"V","businessman thinking"],
["23",6,"D",Q("Un accord pourrait encore se faire un jour, mais il est clairement abandonné pour l'instant.","Dan Ives, analyste")],
["24",0,"V","people betting phone app"],
["24",2,"D",big("77 %","UN ACCORD AVANT LE 1ER JANVIER ?","Kalshi, au 3 décembre")],
["24",6,"D",big("25 %","UN ACCORD AVANT LE 1ER AVRIL ?","Kalshi, au 8 décembre")],
["24",9,"V","reading financial documents"],
["25",0,"P","musk4"],
["25",3,"V","rocket launch night"],
["25",5,"D",QU("ET TOI ?","TESLA ET SPACEX DOIVENT-ELLES FUSIONNER ?")],
["25",7,"V","person typing on smartphone"],
]
B=[b for b in B if b[2]!='X']
json.dump(B,open('beats.json','w'),ensure_ascii=False)
s=json.load(open('subs.json'));seg={g['id']:g for g in s['segs']}
GAP=0.55
from collections import Counter
dur=Counter()
for k,b in enumerate(B):
    g=seg[b[0]];a=g['lines'][b[1]]['s'] if not(k==0 or B[k-1][0]!=b[0]) else 0
    nb=B[k+1] if k+1<len(B) else None
    e=(g['lines'][nb[1]]['s'] if nb and nb[0]==b[0] else g['duration']+GAP)
    d=e-a;dur[b[2]]+=d
    if d<1.6 or d>8: print('!!',b[0],b[1],b[2],round(d,2))
c=Counter(b[2] for b in B);T=sum(dur.values())
print(len(B),{k:f"{v} plans / {100*dur[k]/T:.0f}% temps" for k,v in c.items()})
pool={p['id'] for p in json.load(open('pool.json'))}
print('manquants', {b[3] for b in B if b[2]=='P'}-pool)
