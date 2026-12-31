import json
desc="""L'or a touché 5 594 dollars l'once le 29 janvier 2026. Il en vaut environ 3 520 ce 31 décembre : plus d'un tiers de baisse en onze mois, la pire année depuis 2013. Pourquoi la valeur refuge a-t-elle craqué ? On reprend les chiffres, on remonte à 1944 pour comprendre ce qui fait vraiment le prix de l'or (Bretton Woods, Nixon 1971, Volcker, la vente britannique de 1999, 2013, le gel des réserves russes en 2022), et on regarde les trois scénarios pour 2027.

00:00 Introduction
Chapitres : 29 janvier, le sommet · Onze mois de descente · 1944 → 2025 : ce qui fait le prix de l'or · Pourquoi l'or a craqué · Et maintenant ?

Sources :
- Reuters via Admiral Markets (27/12/2026) : record de 5 594,82 $ le 29/01, chute de près de 10 % le 30/01 (Kevin Warsh), hausses de la Fed des 16/09 et 09/12, FedWatch 85 %, WGC (675 t sur 9 mois, Chine 63 t et Pologne 40 t au T3, sorties d'ETF de 1,6 Md$ en novembre, perspectives 2027), Julius Baer, Capital Economics : admiralmarkets.com/analytics/traders-blog/gold-worst-year-since-2013
- Quartz (28/12/2026), WGC, Metals Focus (Nikos Kavalis) : qz.com/how-gold-went-from-above-5-000-to-its-worst-year-since-2013
- Le Private Banker (31/12/2026), baisse annuelle de 16 à 19 % selon la mesure, argent > -40 % : leprivatebanker.com/2026/12/31/gold-heads-for-its-worst-year-since-2013-down-about-19-as-silver-falls-more-than-40-and-the-dollar-climbs/
- MetalCharts (31/12/2026), cours du jour et écart au record : metalcharts.org/gold-all-time-high
- Babypips (30/12/2026), compte rendu du FOMC, taux à 10 ans : babypips.com/news/daily-financial-forex-market-recap-2026-12-30
- Plus500 / Reuters (30/12/2026), dollar + 8 % en 2026 : us.plus500.com/en/newsandmarketinsights/oil-gold-dollar-asian-stocks-year-end-2026
- France Transactions (30/12/2026), lingot d'1 kg : francetransactions.com/actus/news-bourse/marches/or-cours-chute-envolee-taux-dollars.html
- Histoire : accords de Bretton Woods, choc Nixon, Paul Volcker, vente d'or britannique 1999-2002, achats des banques centrales 2022-2024 (World Gold Council, Wikipédia)

Ceci n'est pas un conseil en investissement.
Photos : Wikimedia Commons (licences libres, auteurs crédités dans la vidéo). Vidéos : Pexels."""
P={"title":"L'or a perdu un tiers : fin de la valeur refuge ?","description":desc,"category":"ÉCONOMIE",
"chapters":{"03":"29 JANVIER : LE SOMMET","05":"ONZE MOIS DE DESCENTE","08":"1944 → 2025 : CE QUI FAIT LE PRIX DE L'OR","14":"POURQUOI L'OR A CRAQUÉ","19":"ET MAINTENANT ?"},
"people":{"trump":{"name":"Donald Trump","role":"Président des États-Unis"},"warsh":{"name":"Kevin Warsh","role":"Président de la Fed"},"nixon":{"name":"Richard Nixon","role":"Président des États-Unis (1969-1974)"},"volcker":{"name":"Paul Volcker","role":"Président de la Fed (1979-1987)"},"gbrown":{"name":"Gordon Brown","role":"Chancelier de l'Échiquier (1997-2007)"}},
"publishAt":"2026-12-31T17:00:00.000Z"}
assert len(P['title'])<=60,len(P['title'])
json.dump(P,open('production.json','w'),ensure_ascii=False,indent=1);open('desc.txt','w').write(desc);print(len(P['title']))
