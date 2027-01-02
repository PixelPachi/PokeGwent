// Données : cartes, types, dresseurs. Format d'une ligne :
// numéro|nom|puissance|rangée (c contact, d distance, s soutien)|types de deck (n = neutre)|évolue de|capacité|exemplaires|exemplaires au départ
// Les Brèches du temps : les cartes de ce booster, ses Ultra légendaires (Légendaires avec un pouvoir en plus) et ses Paradoxes épiques
const TEMPS = '984 985 986 988 989 1005 990 991 992 994 995 1006 343 344 566 567 564 565 299 476 201 480 479 605 606 577 578 579 1009 1020 1021 1010 1022 1023 585 5852 5853 5854 586 5862 5863 5864'.split(' ');
// Légendaires qui ont un pouvoir en plus de leur protection. Règle : toute Ultra-Chimère ajoutée reçoit ultraboost
const LEGPV = ['146', '244', '245', '492', '243', '889', '385', '1025', '1004', '795', '10275', '10171', '10181', '1014', '1015', '1016'];
// cartes ajoutées après la répartition des boosters : leur booster est choisi ici, pour ne pas déplacer les autres
const AJOUT = { 1004: 'minuit', 795: 'foret', 10275: 'foret', 10171: 'minuit', 10181: 'terres', 1014: 'arene', 1015: 'minuit', 1016: 'foret', 10047: 'arene', 10042: 'terres' };
const ULTRA = ['1009', '1020', '1021', '1010', '1022', '1023'], PARADOXE = TEMPS.slice(0, 12);
const RAW = `
4|Salamèche|4|c|feu||||1
5|Reptincel|5|c|feu|4|||1
6|Dracaufeu|8|d|feu|5|||1
155|Héricendre|4|d|feu||||1
156|Feurisson|5|d|feu|155|||1
157|Typhlosion|6|d|feu|156|vengeur||0
37|Goupix|3|s|feu||||1
38|Feunard|6|s|feu|37|soin||0
58|Caninos|4|c|feu||lien|2|2
59|Arcanin|8|c|feu|58|||0
77|Ponyta|4|c|feu||||1
78|Galopa|6|c|feu|77|duel||1
126|Magmar|5|d|feu||tir||1
467|Maganon|7|d|feu|126|explose||0
218|Limagma|2|s|feu||horde|3|3
219|Volcaropod|6|s|feu|218|rempart||0
228|Malosse|3|c|feu tenebres||horde|3|0
229|Démolosse|6|c|feu tenebres|228|poison||0
136|Pyroli|6|c|feu|133|||1
324|Chartor|5|s|feu||moral||1
513|Flamajou|4|d|feu||espion||1
514|Flamoutan|7|c|feu|513|pillage||0
776|Boumata|5|c|feu dragon||explose||0
255|Poussifeu|3|c|feu||||0
256|Galifeu|5|c|feu combat|255|||0
257|Braségali|7|c|feu combat|256|duel||0
607|Funécire|2|s|feu spectre||||0
608|Mélancolux|4|s|feu spectre|607|poison||0
609|Lugulabre|6|s|feu spectre|608|vengeur||0
935|Charbambin|3|s|feu||||0
936|Carmadura|6|d|feu|935|tir||0
937|Malvalame|6|c|feu spectre|935|duel||0
721|Volcanion|10|c|feu eau||heros||0
146|Sulfura|8|d|feu||explose||0
244|Entei|7|c|feu||bourrasque||0
643|Reshiram|10|d|feu dragon||heros||0
7|Carapuce|4|c|eau||||1
8|Carabaffe|5|c|eau|7|||1
9|Tortank|6|s|eau|8|tir||1
158|Kaiminus|4|c|eau||pillage||1
159|Crocrodil|5|c|eau|158|||1
160|Aligatueur|8|c|eau|159|duel||0
129|Magicarpe|1|c|eau||horde|3|3
130|Léviator|8|c|eau|129|orage||0
72|Tentacool|2|d|eau||horde|3|0
73|Tentacruel|5|d|eau|72|poison||0
54|Psykokwak|3|d|eau||||1
55|Akwakwak|6|d|eau|54|||1
120|Stari|3|d|eau||tresor||1
121|Staross|7|d|eau|120|explose||0
131|Lokhlass|7|s|eau glace||moral||0
134|Aquali|6|s|eau|133|soin||0
183|Marill|3|s|eau fee||lien|3|2
223|Rémoraid|4|d|eau||espion||1
224|Octillery|6|d|eau|223|tir||0
116|Hypotrempe|3|d|eau||||1
117|Hypocéan|5|d|eau|116|||1
230|Hyporoi|8|d|eau dragon|117|||0
171|Lanturn|5|s|eau elek||soin||1
393|Tiplouf|4|d|eau||||0
394|Prinplouf|5|d|eau|393|||0
395|Pingoléon|6|d|eau|394|royal||0
656|Grenousse|3|c|eau||||0
657|Croâporal|5|c|eau|656|||0
658|Amphinobi|7|c|eau|657|pillage||0
186|Tarpaud|4|c|eau||berceuse||0
349|Barpau|1|d|eau||||0
350|Milobellus|7|s|eau|349|soin||0
245|Suicune|7|s|eau||alerte||0
484|Palkia|10|d|eau dragon||heros||0
1|Bulbizarre|4|s|plante||||1
2|Herbizarre|5|s|plante|1|||1
3|Florizarre|7|s|plante|2|rempart||1
152|Germignon|4|d|plante||||1
153|Macronium|4|d|plante|152|||1
154|Méganium|7|d|plante|153|||0
43|Mystherbe|2|c|plante||horde|3|3
44|Ortide|4|c|plante|43|poison||1
45|Rafflesia|8|c|plante|44|||0
182|Joliflor|5|s|plante|44|soin||0
69|Chétiflor|3|d|plante||||1
70|Boustiflor|3|d|plante|69|appetit||1
71|Empiflor|7|d|plante|70|||0
102|Noeunoeuf|3|d|plante||lien|3|2
103|Noadkoko|7|s|plante|102|||0
114|Saquedeneu|5|c|plante||||1
465|Bouldeneu|6|c|plante|114|rempart||0
189|Cotovol|4|d|plante||espion||1
286|Chapignon|6|c|plante combat||duel||1
315|Rosélia|4|d|plante||soin|1|0
407|Roserade|6|d|plante|315|poison||0
357|Tropius|5|s|plante||moral||1
470|Phyllali|6|c|plante|133|||0
841|Pomdrapi|5|c|plante dragon||explose||0
387|Tortipouss|4|c|plante||||0
388|Boskara|5|c|plante|387|||0
389|Torterra|7|c|plante|388|rempart||0
252|Arcko|3|d|plante||||0
253|Massko|5|d|plante|252|||0
254|Jungko|6|d|plante|253|tir||0
275|Tengalice|5|s|plante||pillage||0
708|Brocélôme|3|c|plante spectre||||0
709|Desséliande|5|c|plante spectre|708|vengeur||0
492|Shaymin|5|s|plante||soin||0
640|Viridium|10|c|plante combat||heros||0
172|Pichu|2|c|elek|||2|2
25|Pikachu|4|c|elek|172|tir|2|2
26|Raichu|7|c|elek|25|||1
81|Magnéti|2|s|elek acier||horde|3|3
82|Magnéton|6|s|elek acier|81|||1
462|Magnézone|8|s|elek acier|82|rempart||0
100|Voltorbe|3|d|elek||tir||1
101|Électrode|5|d|elek|100|explose||0
125|Élektek|7|c|elek|239|duel||1
466|Élekable|8|c|elek|125|||0
135|Voltali|6|d|elek|133|orage||1
179|Wattouat|3|s|elek||||1
180|Lainergie|5|s|elek|179|||1
181|Pharamp|7|s|elek|180|moral||0
311|Posipi|3|d|elek||lien|2|1
312|Négapi|3|d|elek||lien|2|1
417|Pachirisu|4|c|elek||espion||1
587|Emolga|5|d|elek||espion||0
403|Lixy|4|c|elek||||0
404|Luxio|5|c|elek|403|||0
405|Luxray|8|c|elek|404|pillage||0
921|Pohm|2|c|elek||horde|3|0
922|Pohmotte|5|c|elek combat|921|||0
923|Pohmarmotte|7|c|elek combat|922|soin||0
309|Dynavolt|4|d|elek||||0
310|Élecsprint|6|d|elek|309|orage||0
239|Élekid|3|c|elek||||0
777|Togedemaru|3|s|elek||rempart||0
848|Toxizap|3|d|elek||||0
849|Salarsen|6|d|elek|848|berceuse||0
243|Raikou|7|c|elek||orage||0
644|Zekrom|10|d|elek dragon||heros||0
147|Minidraco|3|d|dragon||||1
148|Draco|5|d|dragon|147|||1
149|Dracolosse|9|d|dragon|148|||1
371|Draby|3|c|dragon||||1
372|Drackhaus|5|s|dragon|371|rempart||1
373|Drattak|8|c|dragon|372|tir||0
443|Griknot|3|c|dragon||||1
444|Carmache|5|c|dragon|443|||1
445|Carchacrok|9|c|dragon|444|duel||0
329|Vibraninf|5|d|dragon||||1
330|Libégon|6|d|dragon|329|orage||0
334|Altaria|6|s|dragon|333|soin||1
704|Mucuscule|2|s|dragon||tresor||1
705|Colimucus|5|s|dragon|704|||1
706|Muplodocus|8|s|dragon|705|rempart||0
714|Sonistrelle|3|d|dragon||espion||1
715|Bruyverne|7|d|dragon|714|||0
885|Fantyrm|2|d|dragon spectre||horde|3|3
886|Dispareptil|5|d|dragon spectre|885|||0
887|Lanssorien|8|d|dragon spectre|886|tir||0
621|Drakkarmin|6|c|dragon||||1
780|Draïeul|6|s|dragon||moral||0
610|Coupenotte|3|c|dragon||||0
611|Incisache|5|c|dragon|610|||0
612|Tranchodon|8|c|dragon|611|duel||0
633|Solochi|3|d|dragon tenebres||||0
634|Diamat|5|d|dragon tenebres|633|||0
635|Trioxhydre|7|d|dragon tenebres|634|triple||0
884|Duralugon|5|s|dragon||||0
1018|Pondralugon|7|s|dragon|884|royal||0
380|Latias|10|s|dragon||heros||0
381|Latios|10|d|dragon||heros||0
56|Férosinge|5|c|combat||berserk|3|3
447|Riolu|6|c|combat||berserk|2|2
759|Nounourson|7|c|combat||berserk|2|2
739|Crabagarre|6|c|combat||berserk|2|1
674|Pandespiègle|6|c|combat||berserk|2|2
453|Cradopaud|6|d|combat||berserk|2|2
296|Makuhita|6|s|combat||berserk|2|2
214|Scarhino|5|c|combat||cri||1
66|Machoc|4|c|combat||||1
67|Machopeur|6|c|combat|66|||1
68|Mackogneur|8|c|combat|67|rempart||1
236|Debugant|4|c|combat||||1
106|Kicklee|7|c|combat|236|duel||1
107|Tygnon|7|c|combat|236|tir||1
237|Kapoera|5|c|combat|236|moral||1
307|Méditikka|4|d|combat||||1
308|Charmina|7|d|combat|307|soin||1
532|Charpenti|5|s|combat||||1
533|Ouvrifier|6|s|combat|532|||1
534|Bétochef|7|s|combat|533|rempart||0
619|Kungfouine|4|d|combat||||1
620|Shaofouine|7|d|combat|619|tir||0
538|Judokrak|6|s|combat||moral||1
539|Karaclée|6|c|combat||duel||0
559|Baggiguane|4|c|combat||espion||1
560|Baggaïd|8|c|combat|559|pillage||0
701|Brutalibré|7|d|combat||pillage||0
865|Palarticho|8|c|combat||duel||0
870|Hexadron|3|c|combat||horde|3|0
852|Poulpaf|3|c|combat||||0
853|Krakos|7|c|combat|852|triple||0
638|Cobaltium|10|d|combat acier||heros||0
889|Zamazenta|9|s|combat acier||armure||0
173|Mélo|2|s|fee||||1
35|Mélofée|3|s|fee|173|charme|2|2
36|Mélodelfe|6|s|fee|35|soin||0
175|Togepi|2|d|fee||tresor||1
176|Togetic|5|d|fee|175|||1
468|Togekiss|8|d|fee|176|moral||0
209|Snubbull|4|c|fee||||1
210|Granbull|7|c|fee|209|duel||1
280|Tarsal|3|d|fee||charme|2|1
281|Kirlia|5|d|fee|280|||1
282|Gardevoir|7|d|fee|281|voix||0
303|Mysdibule|4|c|fee||charme|2|2
439|Mime Jr.|2|s|fee||||1
122|M. Mime|5|s|fee|439|rempart||1
669|Flabébé|2|s|fee||horde|3|3
670|Floette|5|s|fee|669|||0
671|Florges|8|s|fee|670|||0
700|Nymphali|6|s|fee|133|voix||1
702|Dedenne|5|c|elek fee||tir||0
703|Strassie|5|c|fee||tresor||0
707|Trousselin|4|s|fee||pillage||1
742|Bombydou|3|d|fee||charme|2|1
743|Rubombelle|6|d|fee|742|soin||0
764|Guérilande|4|s|fee||soin||1
778|Mimiqui|3|c|fee spectre||copie||0
184|Azumarill|7|c|eau fee|183|duel||0
546|Doudouvet|3|d|plante fee||espion||1
547|Farfaduvet|6|d|plante fee|546|||0
859|Grimalin|4|c|fee tenebres||pillage||1
860|Fourbelin|5|c|fee tenebres|859|||1
861|Angoliath|8|c|fee tenebres|860|rempart||0
868|Crèmy|3|s|fee||charme|2|1
869|Charmilly|7|s|fee|868|moral||0
926|Pâtachiot|4|c|fee||charme|2|2
927|Briochien|7|c|fee|926|rempart||0
957|Forgerette|3|c|fee||||1
958|Forgella|5|c|fee|957|||1
959|Forgelina|8|c|fee|958|pillage||0
682|Fluvetin|3|s|fee||||0
683|Cocotine|6|s|fee|682|berceuse||0
786|Tokopiyon|10|s|fee||heros||0
888|Zacian|10|c|fee acier||heros||0
19|Rattata|2|c|n||horde|4|3
20|Rattatac|5|c|n|19|pillage||1
113|Leveinard|2|s|n||soin|1|1
242|Leuphorie|6|s|n|113|moral||0
132|Métamorph|3|c|n||copie||1
133|Évoli|3|d|n||||1
128|Tauros|4|c|n||lien|3|2
446|Goinfrex|2|c|n||appetit||1
143|Ronflex|2|c|n|446|sommeil||0
39|Rondoudou|3|s|n||berceuse||1
40|Grodoudou|5|s|n|39|berceuse||0
115|Kangourex|7|c|n||duel||0
241|Écrémeuh|3|s|n||soin||0
137|Porygon|3|d|n||automate|1|1
233|Porygon2|5|d|n|137|rempart||0
474|Porygon-Z|7|d|n|233|pillage||0
151|Mew|7|s|n||heros||0
150|Mewtwo|15|d|n||heros||0
92|Fantominus|3|d|spectre||||1
93|Spectrum|6|d|spectre|92|poison||1
94|Ectoplasma|8|d|spectre|93|berceuse||0
622|Gringolem|5|s|spectre||||1
623|Golemastoc|8|s|spectre|622|rempart||0
679|Monorpale|5|c|spectre||||1
680|Dimoclès|6|c|spectre|679|hantise||1
681|Exagide|8|c|spectre|680|duel||0
355|Skelénox|4|s|spectre||offrande||1
356|Téraclope|5|s|spectre|355|hantise||1
477|Noctunoir|9|s|spectre|356|offrande||0
353|Polichombr|4|d|spectre||cortege|3|2
354|Branette|7|d|spectre|353|poison||0
200|Feuforêve|4|d|spectre||hantise||1
429|Magirêve|6|d|spectre|200|hantise||0
425|Baudrive|4|d|spectre||revenant||1
426|Grodrive|7|d|spectre|425|explose||0
562|Tutafeh|4|s|spectre||revenant||1
563|Tutankafer|7|s|spectre|562|soin||0
971|Toutombe|5|c|spectre||cortege|3|3
972|Tomberro|7|c|spectre|971|vengeur||0
592|Viskuse|4|s|eau spectre||cortege|3|1
593|Moyade|7|s|eau spectre|592|hantise||0
10238|Zorua de Hisui|3|d|n spectre||appel|3|0
10239|Zoroark de Hisui|6|d|n spectre|10238|copie||0
261|Medhyèna|2|c|tenebres||horde|3|3
262|Grahyèna|6|c|tenebres|261|pillage||1
198|Cornèbre|4|d|tenebres||espion|1|1
430|Corboss|8|d|tenebres|198|moral||0
509|Chacripan|3|s|tenebres||espion|1|1
510|Léopardus|6|s|tenebres|509|racket||0
827|Goupilou|3|d|tenebres||racket|2|1
828|Roublenard|6|d|tenebres|827|racket||1
197|Noctali|6|d|tenebres|133|embuscade||1
359|Absol|7|c|tenebres||embuscade||1
246|Embrylex|3|c|roche|||2|2
247|Ymphect|5|c|roche|246|rempart||0
248|Tyranocif|9|c|tenebres|247|tempete||0
551|Mascaïman|3|d|tenebres||embuscade|2|2
552|Escroco|5|d|tenebres|551|||1
553|Crocorible|8|d|tenebres|552|pillage||0
570|Zorua|3|s|tenebres||embuscade|2|1
571|Zoroark|7|s|tenebres|570|copie||0
624|Scalpion|3|c|tenebres|||3|2
625|Scalproie|6|c|tenebres|624|||1
983|Scalpereur|9|c|tenebres|625|royal||0
629|Vostourno|3|s|tenebres||vengeur|2|1
630|Vaututrice|6|s|tenebres|629|vengeur||0
1003|Dinglu|10|c|tenebres||heros||0
1004|Yuyu|4|d|tenebres feu||espion||0
795|Cancrelove|6|c|insecte combat||ultraboost||0
10275|Ogerpon Pierre|5|c|plante roche||gourdin||0
10171|Sulfura de Galar|7|d|tenebres vol||racket||0
10181|Zygarde 10 %|6|c|sol dragon||patience||0
1014|Félicanis|8|c|poison combat||dard||0
1015|Fortusimia|6|d|poison psy||transfert||0
1016|Favianos|7|s|poison fee||charme||0
10047|Méga-Scarhino|10|c|insecte combat|214|heros||0
10042|Méga-Ptéra|10|d|roche vol|142|heros||0
95|Onix|4|c|roche|||2|1
208|Steelix|10|c|acier|95|armure||0
123|Insécateur|6|c|insecte||pillage||1
212|Cizayox|9|c|acier|123|tir||0
227|Airmure|7|d|acier||armure||1
304|Galekid|3|c|acier||armure|2|2
305|Galegon|6|c|acier|304|armure||1
306|Galeking|10|c|acier|305|armure||0
374|Terhal|3|s|acier|||3|2
375|Métang|6|s|acier|374|assemblage||1
376|Métalosse|10|s|acier|375|assemblage||0
436|Archéomire|3|s|acier||forge|2|2
437|Archéodong|8|s|acier|436|forge||0
597|Grindur|3|d|acier||poison||1
598|Noacier|8|d|acier|597|poison||0
599|Tic|2|d|acier||automate|1|1
600|Clic|5|d|acier|599|||1
601|Cliticlic|9|d|acier|600|moral||0
410|Dinoclier|4|c|acier||forge|1|1
411|Bastiodon|8|c|acier|410|rempart||0
968|Ferdeter|7|d|acier||royal||1
999|Mordudor|2|s|spectre||tresor||1
1000|Gromago|9|s|acier|999|pillage||0
823|Corvaillus|9|d|acier|822|armure||0
385|Jirachi|6|s|acier||tresor||0
63|Abra|2|d|psy||teleport|2|2
64|Kadabra|5|d|psy|63|telek||1
65|Alakazam|8|d|psy|64|vision||0
79|Ramoloss|3|s|psy||futur|2|1
80|Flagadoss|7|s|psy|79|futur||0
96|Soporifik|3|s|psy||berceuse||1
97|Hypnomade|6|s|psy|96|berceuse||0
177|Natu|2|d|psy||vision||1
178|Xatu|6|d|psy|177|futur||1
196|Mentali|6|d|psy|133|telek||1
202|Qulbutoké|5|c|psy||riposte||1
574|Scrutella|3|c|psy|||3|3
575|Mesmérella|5|c|psy|574|||1
576|Sidérella|8|c|psy|575|telek||0
821|Minisange|3|d|vol||horde|3|3
822|Bleuseille|6|d|vol|821|formation||1
396|Étourmi|3|c|vol|||2|2
397|Étourvol|5|c|vol|396|formation||1
398|Étouraptor|8|c|vol|397|pillage||1
163|Hoothoot|4|s|vol||altitude|2|1
164|Noarfang|7|s|vol|163|berceuse||1
278|Goélise|4|s|vol||bourrasque|2|1
279|Bekipan|7|s|vol|278|tresor||1
940|Zapétrel|5|d|vol||altitude|2|1
941|Fulgulairo|9|d|vol|940|tir||1
962|Lestombaile|7|c|vol||altitude||1
973|Flamenroule|6|s|vol||formation||1
142|Ptéra|8|c|vol||tir||1
333|Tylton|4|s|vol||formation|2|1
23|Abo|3|c|poison||dard|2|2
24|Arbok|8|c|poison|23|dard||1
41|Nosferapti|2|d|poison||horde|3|3
42|Nosferalto|7|d|poison|41|pillage||1
169|Nostenfer|10|d|poison|42|dard||0
88|Tadmorv|4|s|poison|||2|2
89|Grotadmorv|9|s|poison|88|gaz||0
109|Smogo|3|d|poison||dard|2|1
110|Smogogo|8|d|poison|109|gaz||1
32|Nidoran♂|3|c|poison|||2|2
33|Nidorino|7|c|poison|32|dard||1
34|Nidoking|10|c|poison|33|choc||0
336|Séviper|7|c|poison||choc||1
451|Rapion|5|s|poison||pics||1
452|Drascore|9|s|poison|451|pics||0
27|Sabelette|3|c|sol|||2|2
28|Sablaireau|7|c|sol|27|mouvant||1
50|Taupiqueur|2|d|sol||enfoui|2|2
51|Triopikeur|7|d|sol|50|enfoui||1
104|Osselait|3|s|sol||fouille||1
105|Ossatueur|7|s|sol|104|tir||0
231|Phanpy|3|c|sol|||2|2
232|Donphan|8|c|sol|231|seisme||0
322|Chamallot|3|s|sol|||2|2
323|Camérupt|8|s|sol|322|seisme||0
449|Hippopotas|4|c|sol||mouvant||1
450|Hippodocus|8|c|sol|449|tempete||0
529|Rototaupe|3|d|sol||fouille||1
530|Minotaupe|9|d|sol|529|enfoui||0
207|Scorplane|5|s|sol||mouvant||1
10|Chenipan|2|c|insecte||horde|3|3
11|Chrysacier|3|c|insecte|10|cocon|2|1
12|Papilusion|9|c|insecte|11|ordre||0
13|Aspicot|2|d|insecte||horde|3|3
14|Coconfort|3|d|insecte|13|cocon|2|1
15|Dardargnan|9|d|insecte|14|nuee||0
165|Coxy|2|s|insecte||horde|3|2
166|Coxyclaque|7|s|insecte|165|moral||1
167|Mimigal|3|s|insecte|||2|1
168|Migalos|9|s|insecte|167|dard||0
127|Scarabrute|9|c|insecte||duel||1
193|Yanma|4|d|insecte||nuee|2|1
469|Yanmega|9|d|insecte|193|tir||0
204|Pomdepik|3|c|insecte||ponte|2|1
205|Foretress|10|c|insecte|204|armure||0
213|Caratroc|5|c|insecte||sediment||1
290|Ningale|2|c|insecte||ponte|2|1
291|Ninjask|6|d|insecte|290|nuee||1
292|Munja|1|s|insecte|290|revenant||0
401|Crikzik|2|s|insecte||ponte|2|1
402|Mélokrik|7|s|insecte|401|ordre||1
415|Apitrini|2|d|insecte||ponte|2|1
416|Apireine|9|s|insecte|415|ordre||0
588|Carabing|7|c|insecte||pillage||1
74|Racaillou|3|c|roche|||3|3
75|Gravalanch|6|c|roche|74|eboulement||0
76|Grolem|11|c|roche|75|eboulement||0
138|Amonita|3|d|roche||fossile|2|1
139|Amonistar|9|d|roche|138|eboulement||0
140|Kabuto|3|c|roche||fossile|2|1
141|Kabutops|10|c|roche|140|duel||0
185|Simularbre|6|s|roche||fermete||0
337|Séléroc|5|s|roche||berceuse||1
345|Lilia|3|s|roche||fossile||1
346|Vacilys|8|s|roche|345|sediment||0
524|Nodulithe|3|d|roche||rocher|2|2
525|Géolithe|7|d|roche|524|rocher||0
526|Gigalithe|11|d|roche|525|fermete||0
335|Mangriff|5|c|n||revanche||0
52|Miaouss|3|s|n||tresor|2|0
53|Persian|6|c|n|52|pillage||0
400|Castorno|6|c|n||rempart||0
287|Parecool|3|s|n|||2|0
289|Monaflèmit|6|s|n|287|paresse||0
263|Zigzaton|3|d|n||elan|2|0
264|Linéon|6|d|n|263|elan||0
216|Teddiursa|5|c|n||berserk|2|0
295|Brouhabam|5|c|n||cri||0
300|Skitty|2|s|n|||2|0
301|Delcatty|4|s|n|300|charme||0
206|Insolourdo|5|c|n||terrier|2|0
982|Deusolourdo|8|c|n|206|terrier||0
351|Morphéo|5|d|n||orage||0
234|Cerfrousse|5|c|n||voile||0
302|Ténéfix|4|c|spectre||espion||1
10007|Giratina Originel|10|c|spectre||heros||0
898|Sylveroy|10|d|spectre||heros||0
1025|Pêchaminus|5|s|spectre||revenant||0
220|Marcacrin|3|c|glace||tresor||1
221|Cochignon|6|c|glace|220|||1
473|Mammochon|9|c|glace|221|duel||0
361|Stalgamin|4|c|glace||chasse|3|3
362|Oniglali|7|c|glace|361|explose||0
478|Momartik|8|s|glace spectre|361|gel||0
459|Blizzi|4|d|glace plante||chasse||1
460|Blizzaroi|8|d|glace plante|459|alerte||0
582|Sorbébé|4|d|glace||automate||1
583|Sorboul|6|d|glace|582|||1
584|Sorbouboul|8|d|glace|583|tir||0
613|Polarhume|5|c|glace||||1
614|Polagriffe|9|c|glace|613|chasse||0
712|Grelaçon|5|c|glace||||1
713|Séracrawl|9|c|glace|712|rempart||0
471|Givrali|8|d|glace|133|gel||0
10103|Goupix d’Alola|5|d|glace||alerte||2
10104|Feunard d’Alola|8|d|glace fee|10103|alerte||0
124|Lippoutou|7|s|glace||soin||1
215|Farfuret|4|c|glace tenebres||espion||1
461|Dimoret|8|c|glace tenebres|215|pillage||0
1002|Baojian|10|c|glace tenebres||heros||0
10023|Kyurem Blanc|10|d|glace||heros||0
10193|Sylveroy du Froid|10|s|glace||heros||0
240|Magby|3|d|feu||||0
170|Loupio|3|s|eau elek||tresor||0
298|Azurill|2|s|n fee|||2|0
60|Ptitard|2|d|eau|||2|0
61|Têtarte|5|d|eau|60|||0
62|Tartard|8|c|eau combat|61|duel||0
399|Keunotor|2|c|n|||2|0
187|Granivol|2|d|plante vol||horde|3|0
188|Floravol|4|d|plante vol|187|||0
285|Balignon|3|c|plante||berceuse||0
406|Rozbouton|2|d|plante poison||dard||0
273|Grainipiot|3|s|plante|||2|0
274|Pifeuil|4|s|plante tenebres|273|embuscade||0
840|Verpom|2|d|plante dragon||armure||0
10166|Canarticho de Galar|4|c|combat||riposte||0
440|Ptiravi|2|s|n||forge||0
174|Toudoudou|2|s|n fee||berceuse||0
288|Vigoroth|5|c|n|287|appetit|1|0
293|Chuchmur|3|c|n|||2|0
294|Ramboum|4|c|n|293|moral||0
360|Okéoké|2|c|psy||riposte||0
199|Roigada|8|s|eau psy|79|vision||0
472|Scorvol|9|s|sol vol|207|pillage||0
589|Lançargot|10|c|insecte acier|588|duel||0
900|Hachécateur|9|c|insecte roche|123|rocher||0
438|Manzaï|3|s|roche||rocher||0
338|Solaroc|5|s|roche psy||||0
557|Crabicoque|3|c|insecte roche||rocher|2|0
558|Crabaraque|8|c|insecte roche|557|fermete||0
347|Anorith|3|c|roche insecte||fossile|2|0
348|Armaldo|9|c|roche insecte|347|eboulement||0
408|Kranidos|4|c|roche||fossile||0
409|Charkos|10|c|roche|408|duel||0
774|Météno|5|d|roche vol||armure||0
736|Larvibule|3|c|insecte||ponte|2|0
737|Chrysapile|4|c|insecte elek|736|cocon||0
738|Lucanon|10|d|insecte elek|737|tir||0
595|Statitik|3|d|insecte elek||ponte|2|0
596|Mygavolt|7|d|insecte elek|595|nuee||0
238|Lippouti|2|s|glace psy||berceuse||0
363|Obalie|3|c|eau glace|||2|0
364|Phogleur|5|c|eau glace|363|||0
365|Kaimorse|9|c|eau glace|364|pillage||0
615|Hexagel|7|s|glace||gel||0
872|Frissonille|2|c|glace insecte||appetit|2|0
873|Beldeneige|8|d|glace insecte|872|alerte||0
698|Amagara|3|s|roche glace||fossile|2|0
699|Dragmara|9|s|roche glace|698|gel||0
203|Girafarig|5|d|n psy||vision||0
981|Farigiraf|8|d|n psy|203|futur||0
190|Capumain|3|c|n||racket|2|0
424|Capidextre|6|c|n|190|pillage||0
772|Type:0|5|c|n||armure||0
773|Silvallié|8|c|n|772|forge||0
734|Ratentif|3|c|n||dard|2|0
735|Argouste|6|c|n|734|choc||0
659|Sapereau|3|c|n||fouille||0
660|Excavarenne|7|c|n sol|659|enfoui||0
626|Frison|7|c|n||eboulement||0
924|Compagnol|2|c|n||horde|3|0
925|Famignol|6|c|n|924|nuee||0
722|Brindibou|3|d|plante vol||trio|2|0
723|Efflèche|5|d|plante vol||trio|2|0
86|Otaria|3|s|eau|||2|0
87|Lamantine|8|s|eau glace|86|rempart||0
974|Piétacé|3|c|glace|||2|0
975|Balbalèze|10|c|glace|974|duel||0
875|Bekaglaçon|5|c|glace||tetegel|2|0
837|Charbi|3|c|roche||rocher|2|0
838|Wagomine|6|d|roche feu|837|sediment||0
839|Monthracite|10|d|roche feu|838|eboulement||0
984|Fort-Ivoire|6|c|sol combat||ancien||0
985|Hurle-Queue|6|s|fee psy||ancien||0
986|Fongus-Furie|6|c|plante tenebres||ancien||0
988|Rampe-Ailes|6|c|insecte combat||ancien||0
989|Pelage-Sablé|6|d|elek sol||ancien||0
1005|Rugit-Lune|6|d|dragon tenebres||ancien||0
990|Roue-de-Fer|6|c|sol acier||avenir||0
991|Hotte-de-Fer|6|s|glace eau||avenir||0
992|Paume-de-Fer|6|c|combat elek||avenir||0
994|Mite-de-Fer|6|d|feu poison||avenir||0
995|Épine-de-Fer|6|c|roche elek||avenir||0
1006|Garde-de-Fer|6|s|fee combat||avenir||0
343|Balbuto|3|s|sol psy||patience|2|0
344|Kaorine|6|s|sol psy|343|patience||0
566|Arkéapti|3|d|roche vol||patience|2|0
567|Aéroptéryx|6|d|roche vol|566|patience||0
564|Carapagos|3|c|eau roche||patience|2|0
565|Mégapagos|6|c|eau roche|564|patience||0
299|Tarinor|3|c|roche||patience|2|0
476|Tarinorme|6|c|roche acier|299|patience||0
201|Zarbi|4|s|psy|||3|0
480|Créhelf|10|s|psy||heros||0
479|Motisma|7|d|elek spectre|||1|0
605|Lewsor|4|s|psy|||2|0
606|Neitram|9|s|psy|605||1|0
577|Nucléos|3|d|psy|||3|0
578|Méios|5|d|psy|577||2|0
579|Symbios|9|d|psy|578||1|0
1009|Serpente-Eau|8|s|eau dragon||ancien||0
1020|Feu-Perçant|8|c|feu dragon||ancien||0
1021|Ire-Foudre|8|d|elek dragon||ancien||0
1010|Vert-de-Fer|8|c|plante psy||avenir||0
1022|Roc-de-Fer|8|c|roche psy||avenir||0
1023|Chef-de-Fer|8|s|acier psy||avenir||0
585|Vivaldaim Printemps|4|c|plante|||2|0
5852|Vivaldaim Été|4|d|plante feu|||2|0
5853|Vivaldaim Automne|4|c|plante sol|||2|0
5854|Vivaldaim Hiver|4|c|plante glace|||2|0
586|Haydaim Printemps|6|c|plante|585|soin||0
5862|Haydaim Été|6|d|plante feu|5852|tir||0
5863|Haydaim Automne|6|c|plante sol|5853|enfoui||0
5864|Haydaim Hiver|6|c|plante glace|5854|chasse||0
`;

const C = {};                       // toutes les cartes, par clé
// types codés mais pas encore ouverts (il manque leurs illustrations) : rien d'eux n'apparaît dans le jeu. Vider la liste pour les ouvrir
const BIENTOT = [];
// cartes codées qui attendent leur illustration : invisibles partout dans le jeu. Vider la chaîne pour les ouvrir
const ATTENTE = new Set();   // cartes prêtes qui attendent leur illustration
for (const l of RAW.trim().split('\n')) {
  if (ATTENTE.has(l.split('|')[0])) continue;
  if (BIENTOT.includes(l.split('|')[4])) continue;
  const [id, nom, pow, row, t, evo, ab, n, s] = l.split('|');
  C[id] = { k: id, id: +id, nom, pow: +pow, row, t: t.split(' '), evo, ab, n: +n || 1, s: +s,
            hero: ab === 'heros' || ULTRA.includes(id) || LEGPV.includes(id), grp: ab === 'lien' && (id === '311' || id === '312') ? 'pm' : id };
}
// Berserkers : à chaque rage, la carte devient la forme suivante (numéro, nom, puissance) sans quitter le terrain.
const RAGE = {
  56: [[57, 'Colossinge', 12], [979, 'Courrousinge', 17]], 447: [[448, 'Lucario', 14]], 759: [[760, 'Chelours', 15]], 739: [[740, 'Crabominable', 14]],
  674: [[675, 'Pandarbare', 14]], 453: [[454, 'Coatox', 14]], 296: [[297, 'Hariyama', 14]], 216: [[217, 'Ursaring', 12], [10272, 'Ursaking Lune Vermeille', 17]]
};
RAGE[875] = [[10185, 'Bekaglaçon Tête Dégel', 10]];   // lui ne s'enrage pas : c'est une attaque qui le fait changer (tetegel)
for (const k in RAGE) if (C[k]) C[k].rage = RAGE[k].map(([id, nom, pow]) => ({ id, nom, pow }));
// Exemplaires autorisés quand la ligne n'en donne pas : 3 pour une première forme qui peut évoluer
// (2 si elle a une capacité, 1 si c'est un espion), 2 pour une forme du milieu sans capacité, 1 pour tout le reste.
{
  const aSuite = new Set(Object.values(C).map(c => c.evo).filter(Boolean));
  for (const l of RAW.trim().split('\n')) { const p = l.split('|'), c = C[p[0]]; if (!c || p[7] && c.k !== '172') continue; c.n = !aSuite.has(c.k) || c.ab === 'espion' ? 1 : c.evo ? c.ab ? 1 : 2 : c.ab ? 2 : 3; }
}
// Pré-évolutions ajoutées après coup : la carte existante évolue désormais depuis celle-ci (son nombre d'exemplaires ne bouge pas)
const EVO = { 126: 240, 171: 170, 183: 298, 186: 61, 400: 399, 189: 188, 286: 285, 315: 406, 275: 274, 841: 840, 865: 10166, 113: 440, 39: 174, 289: 288, 295: 294, 202: 360, 185: 438, 124: 238 };
for (const k in EVO) if (C[EVO[k]]) C[k].evo = String(EVO[k]);
// Ralliement : ces petits Pokémon sans pouvoir en appellent un autre (comme les recrues du Gwent)
const RALLI = { 37: 58, 349: 129, 54: 79, 69: 43, 309: 311, 403: 179, 66: 532, 307: 296, 173: 175, 209: 303, 682: 868, 92: 200, 607: 425, 574: 96, 95: 74, 88: 109, 27: 104, 167: 165, 610: 443, 633: 570, 246: 551, 374: 436, 613: 220, 300: 52, 240: 218, 60: 186, 399: 19, 273: 722, 293: 56, 338: 337, 363: 220, 298: 39, 86: 363, 974: 361 };
for (const k in RALLI) if (C[k] && C[RALLI[k]] && !C[k].ab) { C[k].ab = 'ralli'; C[k].ral = String(RALLI[k]); }
// Neutres pensés pour certains types : jouables partout, mais bien meilleurs là
const AMI = { 335: ['feu'], 52: ['eau'], 53: ['eau'], 400: ['eau'], 287: ['plante'], 289: ['plante'], 263: ['elek'], 264: ['elek'], 216: ['combat'], 295: ['combat'], 300: ['fee'], 301: ['fee'], 206: ['spectre'], 982: ['spectre'], 351: ['glace', 'dragon'], 234: ['dragon'], 10238: ['spectre'], 10239: ['spectre'], 39: ['fee'], 40: ['fee'], 759: ['combat'], 780: ['dragon'], 396: ['vol'], 397: ['vol'], 398: ['vol'], 163: ['vol'], 164: ['vol'], 333: ['vol'],
  298: ['fee'], 174: ['fee'], 399: ['eau'], 288: ['plante'], 293: ['combat'], 294: ['combat'], 203: ['psy'], 981: ['psy'], 190: ['tenebres'], 424: ['tenebres'], 772: ['acier'], 773: ['acier'], 734: ['poison'], 735: ['poison'], 659: ['sol'], 660: ['sol'], 626: ['roche'], 924: ['insecte'], 925: ['insecte'] };
for (const k in AMI) if (C[k]) C[k].ami = AMI[k];
const SPE = {
  grele:   { nom: 'Grêle', n: 2, s: 1, meteo: 'c', txt: 'Tous les Pokémon en rangée Contact, des deux côtés, tombent à 1.' },
  brume:   { nom: 'Brouillard', n: 2, s: 1, meteo: 'd', txt: 'Tous les Pokémon en rangée Distance, des deux côtés, tombent à 1.' },
  sable:   { nom: 'Tempête de sable', n: 2, s: 0, meteo: 's', txt: 'Tous les Pokémon en rangée Soutien, des deux côtés, tombent à 1.' },
  zenith:  { nom: 'Zénith', n: 2, s: 1, txt: 'Dissipe toutes les météos.' },
  danse:   { nom: 'Danse-Lames', n: 1, s: 1, boost: 'c', txt: 'Double ta rangée Contact. Sans effet si elle est déjà doublée.' },
  verrou:  { nom: 'Verrouillage', n: 1, s: 0, boost: 'd', txt: 'Double ta rangée Distance. Sans effet si elle est déjà doublée.' },
  main:    { nom: 'Coup d’Main', n: 1, s: 0, boost: 's', txt: 'Double ta rangée Soutien. Sans effet si elle est déjà doublée.' },
  explo:   { nom: 'Explosion', n: 2, s: 1, txt: 'Détruit le ou les Pokémon les plus puissants du terrain, les tiens compris.' },
  hydromel:{ nom: 'Hydromel', ami: ['combat'], n: 2, s: 2, choix: 1, txt: 'Met une de tes rangées en rage jusqu’à la fin de la manche : ses berserkers, déjà posés ou à venir, se transforment.' },
  attrait: { nom: 'Attraction', ami: ['fee'], n: 2, s: 1, coeur: 1, txt: 'Donne un cœur au Pokémon adverse de ton choix (sauf un Légendaire). Au 2e cœur, il rejoint ton camp.' },
  rite:    { nom: 'Rite Funèbre', ami: ['spectre'], n: 1, s: 1, txt: 'Choisis jusqu’à 2 cartes de ton deck : elles rejoignent ta défausse.' },
  distorsion:{ nom: 'Distorsion', ami: ['psy'], n: 2, s: 1, choix: 1, txt: 'Choisis une rangée : des deux côtés et jusqu’à la fin de la manche, les plus faibles deviennent les plus forts. Un Pokémon à 2 en vaut 9, un Pokémon à 9 en vaut 2 (sauf un Légendaire). Les bonus restent.' },
  rappel:  { nom: 'Rappel', n: 3, s: 1, txt: 'Reprends en main un Pokémon posé de ton côté.' }
};
for (const k in SPE) C[k] = { k, spe: true, pow: 0, t: ['n'], ab: '', ...SPE[k] };

// jetons : créés en jeu, jamais dans un deck ni dans la collection. Non énumérables, pour rester hors des listes de cartes
for (const [k, nom, pow, t] of [['larve', 'Larve', 2, 'insecte'], ['rocher', 'Rocher', 2, 'roche']]) Object.defineProperty(C, k, { value: { k, id: k, nom, pow, row: 'c', t: [t], evo: '', ab: '', n: 0, s: 0, hero: false, jeton: true } });

// Archéduc archer : appelé par Brindibou et Efflèche réunis
Object.defineProperty(C, 'archeduc', { value: { k: 'archeduc', id: 'archeduc', nom: 'Archéduc', pow: 8, row: 'd', t: ['plante', 'vol'], evo: '', ab: 'tir', n: 0, s: 0, hero: false, jeton: true } });

// cartes de saison : gagnées à la fin d'une saison classée, jamais dans un booster, à créer ou à échanger. Non énumérables elles aussi.
// Leur coloris de rang (shiny/<numéro>r<ligue>.webp) prend la place du shiny
for (const [k, nom, pow, row, ab, n, ral] of [['352', 'Kecleon', 3, 'c', 'ralli', 2, '327'], ['327', 'Spinda', 3, 'c', 'horde', 3]]) Object.defineProperty(C, k, { value: { k, id: +k, nom, pow, row, t: ['n'], evo: '', ab, n, s: 0, hero: false, grp: '352', ral, rar: 'rare', sai: 1 } });
// récompense de chaque saison, par numéro de mois (année × 12 + mois, janvier = 0) : { carte: exemplaires }. SMIN matchs classés au moins
const SAISONS = { [2027 * 12]: { nom: 'La troupe de Kecleon', L: { 352: 2, 327: 3 } } }, SMIN = 3, SAIK = Object.values(SAISONS).flatMap(s => Object.keys(s.L));

const ROW = { c: 'Contact', d: 'Distance', s: 'Soutien' };
const AB = {
  espion: ['Espion', 'Se pose chez l’adversaire et compte pour lui, mais tu pioches 2 cartes.'],
  soin:   ['Soin', 'Ranime un Pokémon de ta défausse (sauf un Légendaire).'],
  horde:  ['Horde', 'Appelle tous ses semblables depuis ta main et ton deck.'],
  lien:   ['Lien', 'Sa puissance est multipliée par le nombre de semblables dans la rangée.'],
  moral:  ['Moral', '+1 à tous les autres Pokémon de sa rangée.'],
  explose:['Déflagration', 'Détruit le Pokémon adverse le plus puissant de la rangée Contact, si elle totalise 10 ou plus.'],
  tir:    ['Tir', 'Inflige 3 dégâts au Pokémon adverse le plus puissant : 6 s’il est doublé. À 0, il est K.O.'],
  duel:   ['Duel', 'Affronte le Pokémon adverse le plus puissant de la rangée d’en face : le plus faible des deux est K.O. En cas d’égalité, les deux tombent.'],
  poison: ['Poison', 'Empoisonne le plus puissant de la rangée d’en face : il perd 1 à chaque carte que tu joues ensuite, jusqu’à 1.'],
  rempart:['Rempart', 'Tant qu’il est là, sa rangée ignore la météo de ton côté.'],
  appetit:['Appétit', 'Gagne +1 chaque fois que tu joues une autre carte.'],
  sommeil:['Gros dodo', 'Vaut 2 tant que tu joues. Dès que tu passes, il se réveille et vaut 8, ou 12 s’il a évolué depuis Goinfrex.'],
  copie:  ['Morphing', 'Prend la puissance du Pokémon le plus fort du terrain (sauf un Légendaire).'],
  berceuse:['Berceuse', 'Endort le plus puissant de la rangée d’en face : sa puissance est divisée par deux.'],
  automate:['Automate', 'À la fin de la manche, il revient dans ta main au lieu d’être défaussé.'],
  tresor: ['Trésor', 'S’il est sur le terrain quand tu gagnes la manche, tu pioches 1 carte.'],
  orage:  ['Enfant de l’orage', 'Ignore la météo, et gagne +4 dès qu’une météo est active.'],
  pillage:['Pillage', 'Vole 2 de puissance au plus fort de la rangée d’en face. S’il est doublé, il en perd 4.'],
  vengeur:['Vengeur', 'Gagne +1 par Pokémon dans ta défausse, 6 au maximum.'],
  royal:  ['Souverain', 'Gagne +1 par autre Pokémon dans sa rangée.'],
  triple: ['Trois têtes', 'Chaque tête mord : 2 dégâts à trois Pokémon adverses différents, en commençant par le plus puissant.'],
  berserk:['Berserk', 'Quand il entre en rage, il se transforme et devient bien plus fort.'],
  cri:    ['Cri de guerre', 'Fait entrer en rage tous les berserkers de sa rangée.'],
  charme: ['Charme', 'Donne un cœur au Pokémon adverse de ton choix (sauf un Légendaire). Au 2e cœur, il rejoint ton camp avec toute sa puissance.'],
  voix:   ['Voix Enjôleuse', 'Donne un cœur à tous les Pokémon de la rangée d’en face. Au 2e cœur, ils rejoignent ton camp.'],
  alerte: ['Alerte Neige', 'En arrivant, il déclenche la Grêle. S’il grêle déjà, tu pioches 1 carte.'],
  chasse: ['Chasse-Neige', 'Tant qu’il grêle, il gagne +4, quelle que soit sa rangée.'],
  gel:    ['Gel', 'Gèle le Pokémon adverse le plus puissant de sa rangée (sauf un Légendaire) : jusqu’à la fin de la manche, il ne compte plus que pour sa puissance de base, sans aucun bonus.'],
  hantise:['Hantise', 'Tant qu’il est dans ta défausse, tes Pokémon de sa rangée gagnent +2, et +1 par Hantise de plus dans cette rangée (sauf un Légendaire).'],
  cortege:['Cortège', 'Sa puissance est multipliée par ses semblables dans ta défausse : ×2 avec un, ×3 avec deux.'],
  revenant:['Revenant', 'La première fois qu’il rejoint ta défausse, même depuis ton deck ou ta main, il revient aussitôt sur le terrain.'],
  appel:  ['Illusion', 'Quand il rejoint ta défausse, même en fin de manche, toutes ses copies de ton deck arrivent sur le terrain.'],
  offrande:['Offrande', 'Envoie 3 Pokémon de ton deck dans ta défausse, d’abord ceux qui y ont un pouvoir : Revenant, Illusion, Hantise ou Cortège.'],
  embuscade:['Embuscade', 'Se pose face cachée et ne compte pas encore. Dès qu’un adversaire passe, il se retourne et gagne +4. Si tous ont déjà passé, il se pose normalement.'],
  racket: ['Racket', 'Échange ton Pokémon le plus faible en main contre une carte au hasard de la main adverse.'],
  tempete:['Sable Volant', 'En arrivant, il déclenche la Tempête de sable. S’il y en a déjà une, tu pioches 1 carte.'],
  armure: ['Armure', 'Arrive avec 4 d’armure : les dégâts et le poison l’entament avant sa puissance.'],
  forge:  ['Forge', 'Donne +3 à ton autre Pokémon le plus puissant, ou +5 s’il a un bouclier ou de l’armure.'],
  assemblage:['Assemblage', 'Si sa pré-évolution n’est pas sur ton terrain, elle vient de ton deck, ou sinon de ta main, pour fusionner avec lui.'],
  telek:  ['Télékinésie', 'Inflige 2 dégâts au plus puissant de la rangée d’en face, puis le déplace dans la rangée où il gêne le plus son camp.'],
  futur:  ['Prescience', 'Prépare une attaque : à ta 2e carte jouée ensuite, ou dès que tu passes, elle inflige 5 dégâts au Pokémon adverse le plus puissant.'],
  vision: ['Clairvoyance', 'Regarde les 3 prochaines cartes de ton deck et prends-en une. Ton Pokémon le plus faible en main retourne sous le deck.'],
  teleport:['Téléport', 'S’il devait être K.O., il revient dans ta main.'],
  riposte:['Riposte', 'Quand il est K.O., il inflige 6 dégâts au Pokémon adverse le plus puissant.'],
  formation:['Formation', 'Gagne +2 par rangée de ton terrain où tu as au moins un Pokémon.'],
  altitude:['Altitude', 'Tant qu’il est seul dans sa rangée, aucune attaque ne peut le toucher.'],
  bourrasque:['Bourrasque', 'Chasse toutes les météos, et gagne +4 par météo chassée.'],
  dard:   ['Dard-Venin', 'Donne 1 dose de poison au Pokémon le plus puissant de la rangée d’en face. Chaque dose lui retire 2, et la 3e le met K.O.'],
  gaz:    ['Gaz Toxik', 'Donne 1 dose de poison à tous les Pokémon de la rangée d’en face. Chaque dose retire 2, et la 3e met K.O.'],
  choc:   ['Choc Venin', 'Vise le Pokémon adverse qui a le plus de doses : 2 dégâts, et 3 de plus par dose.'],
  pics:   ['Pics Toxik', 'Piège la rangée d’en face : le prochain Pokémon que l’adversaire y pose reçoit 2 doses de poison.'],
  enfoui: ['Enfoui', 'Se cache sous terre et ne compte pas cette manche. Il surgit au début de la suivante avec +5. À la manche décisive, il se pose normalement.'],
  mouvant:['Sables Mouvants', 'Tant qu’il est là, chaque Pokémon que l’adversaire pose dans la rangée d’en face perd 3.'],
  seisme: ['Séisme', 'Inflige 2 dégâts à tous les Pokémon de la rangée d’en face, sauf ceux de type Vol.'],
  fouille:['Fouille', 'Déterre la dernière carte spéciale de ta défausse et la reprend en main (sauf Rappel).'],
  ponte:  ['Ponte', 'Pond une Larve (2) de plus dans sa rangée.'],
  cocon:  ['Cocon', 'À la 2e carte que tu joues ensuite, il éclot : son évolution arrive directement de ton deck. S’il n’y en a pas, il gagne +3.'],
  nuee:   ['Nuée', 'Gagne +1 pour 2 autres Pokémon sur ton terrain, Larves comprises.'],
  ordre:  ['Appel d’Ordre', 'Tes autres Pokémon de puissance 4 ou moins gagnent +2. Tes Larves et Rochers ne gagnent que +1.'],
  tetegel:['Tête de Gel', 'La première fois qu’on l’attaque, en duel ou autrement, sa glace se brise : il ne subit rien et passe en Tête Dégel (10).'],
  ralli:  ['Ralliement', 'Appelle sur ton terrain le Pokémon indiqué sur sa carte, depuis ton deck ou sinon ta main.'],
  trio:   ['Archers réunis', 'Quand Brindibou et Efflèche sont tous les deux sur ton terrain, Archéduc (8) les rejoint et tire : 3 dégâts au Pokémon adverse le plus puissant. Un seul Archéduc à la fois.'],
  rocher: ['Rocher', 'Dresse un Rocher (2) à côté de lui.'],
  eboulement:['Éboulement', 'Inflige au plus puissant d’en face 1 dégât, et 1 de plus par Pokémon ou Rocher dans sa propre rangée.'],
  fossile:['Fossile', 'Une fois par duel, s’il est dans ta défausse au début d’une manche, il se réveille et revient sur ton terrain.'],
  fermete:['Fermeté', 'La première fois qu’il devrait être K.O., il tient bon avec 1 de puissance.'],
  sediment:['Sédiment', 'Gagne +1 chaque fois qu’un adversaire joue une carte.'],
  revanche:['Revanche', 'Gagne +4 en arrivant si tu as perdu la manche précédente.'],
  elan:   ['Élan', 'Gagne +4 si c’est le premier Pokémon que tu poses dans la manche.'],
  paresse:['Paresse', 'Avec le passif Plante, c’est toujours lui qui reste sur le terrain. À la manche suivante, il vaut 8 de plus.'],
  terrier:['Terrier', 'S’il est défaussé depuis ta main ou ton deck, il creuse et ressort aussitôt sur le terrain.'],
  voile:  ['Voile de brume', 'En arrivant, il déclenche le Brouillard. S’il y en a déjà, tu pioches 1 carte.'],
  ultraboost: ['Ultra-Boost', 'Gagne +2 chaque fois qu’un Pokémon adverse est K.O.'],
  gourdin: ['Gourdin Lierre', 'Dresse un Rocher (2) dans chacune de tes trois rangées.'],
  transfert: ['Transfert', 'Retire toutes les doses de poison de tes Pokémon et les donne au Pokémon adverse le plus puissant, avec 1 dose de plus. À la 3e dose, il est K.O.'],
  ancien:   ['Passé', 'Gagne +4 en arrivant s’il te reste 4 cartes ou moins en main.'],
  avenir:   ['Futur', 'Gagne +4 en arrivant s’il te reste 7 cartes ou plus en main.'],
  patience: ['Patience', 'Gagne +3 en arrivant par manche déjà jouée.'],
  heros:  ['Légendaire', 'Insensible à la météo, aux bonus, au charme et aux destructions.']
};
// texte du pouvoir d'une carte : Posipi et Négapi comptent l'un pour l'autre
const abTxt = d => d.k === '889' ? 'En arrivant, il donne 4 d’armure à ton autre Pokémon le plus puissant : les dégâts et le poison l’entament avant sa puissance.' : d.grp === 'pm' ? 'Posipi et Négapi sont liés : sa puissance est multipliée par le nombre de Posipi et de Négapi dans la rangée, lui compris.' : d.ral ? `Appelle ${C[d.ral].nom} sur ton terrain, depuis ton deck ou sinon ta main.${C[d.ral].ab === 'horde' ? ' Sa Horde le suit.' : ''}` : AB[d.ab][1];
const T = {
  feu:    { nom: 'Feu', col: '#d9431e', deep: '#8f2410', pas: 'Quand tu perds une manche, le Pokémon le plus faible de la main adverse est défaussé.' },
  eau:    { nom: 'Eau', col: '#1f78d1', deep: '#0f4583', pas: 'Quand tu gagnes une manche, tu pioches 1 carte.' },
  plante: { nom: 'Plante', col: '#2f9145', deep: '#175527', pas: 'À la fin de chaque manche, un de tes Pokémon au hasard reste sur le terrain (sauf un Légendaire).' },
  elek:   { nom: 'Électrik', col: '#c98f00', deep: '#6d4d00', pas: 'Le premier Pokémon que tu poses à chaque manche gagne +5. Ce bonus n’est jamais doublé, mais il peut être affaibli.' },
  combat: { nom: 'Combat', col: '#a02846', deep: '#5a1226', pas: 'Quand un de tes Pokémon est K.O., un berserker de sa rangée entre en rage. À partir de la 2e manche, ta rangée Contact commence en rage. En Contact, un Pokémon enragé ignore la météo.' },
  fee:    { nom: 'Fée', col: '#c2559b', deep: '#6b2152', pas: 'Quand un Pokémon adverse rejoint ton camp, il gagne +2.' },
  spectre:{ nom: 'Spectre', col: '#23807d', deep: '#0f4243', pas: 'Les cartes que tu changes au début du combat rejoignent ta défausse, au lieu de retourner dans ton deck.' },
  glace:  { nom: 'Glace', col: '#4a9cc4', deep: '#1f4f69', pas: 'Sous la Grêle, tes Pokémon Glace en Contact gagnent +2 au lieu de tomber à 1. Les Pokémon neutres la subissent toujours.' },
  psy:    { nom: 'Psy', col: '#c23580', deep: '#561138', pas: 'À chaque manche, les 2 premiers Pokémon posés par un adversaire arrivent avec 5 de moins : tu l’avais vu venir.' },
  tenebres:{ nom: 'Ténèbres', col: '#6e5a86', deep: '#2a2036', pas: 'Quand tu poses un espion, tous les Pokémon de la rangée où il arrive perdent 2, lui compris (sauf un Légendaire). À 0, ils sont K.O.' },
  acier:  { nom: 'Acier', col: '#7f8fa0', deep: '#3a4652', pas: 'Le premier Pokémon que tu poses à chaque manche gagne +3 et un bouclier, qui annule la prochaine attaque qui le vise.' },
  vol:    { nom: 'Vol', col: '#7ba6bd', deep: '#2f4c5c', pas: 'Tes Pokémon Vol se posent dans la rangée de ton choix. Dans une rangée vide, ils gagnent +2.' },
  poison: { nom: 'Poison', col: '#7d35ad', deep: '#351149', pas: 'Chaque Pokémon Poison que tu poses donne 1 dose au Pokémon adverse le plus puissant. Un K.O. par poison donne 1 dose à toute sa rangée, et le premier de chaque manche te fait piocher 1 carte.' },
  sol:    { nom: 'Sol', col: '#b5713a', deep: '#573213', pas: 'Au début des manches suivantes, le Pokémon Sol le plus faible de ton deck surgit sur ton terrain avec +4.' },
  roche:  { nom: 'Roche', col: '#9a8459', deep: '#453a24', pas: 'Quand tu poses un Pokémon Roche dans une rangée sans Rocher, un Rocher (2) s’y dresse. Tes Rochers restent sur le terrain d’une manche à l’autre.' },
  insecte:{ nom: 'Insecte', col: '#8a9a1f', deep: '#3b430c', pas: 'Chaque Pokémon Insecte que tu poses fait éclore une Larve (2) à côté de lui.' },
  dragon: { nom: 'Dragon', col: '#5a4fc4', deep: '#312a7c', pas: 'Le premier Pokémon Dragon que tu poses à chaque manche gagne +3. Tu gagnes les égalités, et tes Pokémon ignorent la météo.' }
};
// Doubles types officiels : la carte va aussi dans ces decks. Les types pas encore dans le jeu sont déjà prévus :
// dès qu'ils sont ajoutés à T, leurs cartes les rejoignent toutes seules (en attendant, ils sont dans c.prevu)
// Un Pokémon ne va que dans les decks de ses types officiels, même si son évolution a un autre type (Onix n'est pas Acier)
const DOUBLE = {
  elek: '940 941',
  feu: '322 323',
  combat: '973',
  n: '759 780 396 397 398 163 164 333',
  plante: '597 598 898 345 346',
  eau: '400 79 80 278 279 138 139 140 141',
  fee: '39 40',
  spectre: '1000 292',
  tenebres: '275 302 559 560 658 962 452',
  acier: '303 395 624 625 679 680 681 707 777 884 957 958 959 983 1018 530 205',
  dragon: '10007 10023',
  psy: '102 103 121 122 124 150 151 280 281 282 307 308 374 375 376 380 381 385 436 437 439 786 898 936 10193 337',
  vol: '177 178 6 123 130 146 149 176 189 198 227 334 357 373 425 426 430 468 587 629 630 701 714 715 823 41 42 169 207 12 165 166 193 469 291 415 416',
  poison: '1 2 3 43 44 45 69 70 71 72 73 92 93 94 315 407 453 848 849 1025 13 14 15 167 168',
  sol: '95 208 220 221 246 247 329 330 389 443 444 445 473 551 552 553 622 623 1003 34 290 74 75 76',
  roche: '219 248 304 305 306 410 411 703 142 213',
  insecte: '212 214 742 743 451'
};
for (const t of BIENTOT) delete T[t];
for (const t in DOUBLE) for (const k of DOUBLE[t].split(' ')) { const c = C[k]; if (!c) continue; if (t === 'n') c.t.unshift('n'); else if (T[t]) c.t.push(t); else (c.prevu ||= []).push(t); }
// Leaders : fx = effet lu par le moteur, row = rangée doublée. Le 1er de chaque type est offert,
// le 2e s'obtient après 3 victoires avec le type, le 3e après 6.
const LEAD = {
  hooh:     { id: 250, t: 'feu', nom: 'Ho-Oh', pw: 'Feu Sacré', fx: 'brule', txt: 'Détruit le Pokémon adverse le plus puissant.' },
  heatran: { id: 485, t: 'feu', nom: 'Heatran', pw: 'Vortex Magma', fx: 'vortex', txt: 'Inflige 3 dégâts à tous les Pokémon de la rangée adverse la plus garnie.' },
  victini: { id: 494, t: 'feu', nom: 'Victini', pw: 'Victoire', fx: 'victoire', txt: 'Tous tes Pokémon gagnent +2, ou +4 si tu as perdu la manche précédente.' },
  kyogre:   { id: 382, t: 'eau', nom: 'Kyogre', pw: 'Onde Originelle', fx: 'pioche', txt: 'Pioche 1 carte.' },
  manaphy: { id: 490, t: 'eau', nom: 'Manaphy', pw: 'Permucœur', fx: 'permu', txt: 'Vole jusqu’à 8 points de bonus au Pokémon adverse le plus renforcé, et les donne à ton Pokémon le plus puissant.' },
  keldeo: { id: 647, t: 'eau', nom: 'Keldeo', pw: 'Lame Ointe', fx: 'lame', txt: 'Inflige 6 dégâts au Pokémon adverse de ton choix (sauf un Légendaire). À 0, il est K.O.' },
  celebi:   { id: 251, t: 'plante', nom: 'Celebi', pw: 'Voyage Temporel', fx: 'reprise', txt: 'Reprends en main un Pokémon de ta défausse (sauf un Légendaire).' },
  ogerpon: { id: 1017, t: 'plante', nom: 'Ogerpon', pw: 'Gourdin Lierre', fx: 'masque', rang: 1, txt: 'Choisis une de tes rangées : ses Pokémon gagnent +2, et elle ignore la météo jusqu’à la fin de la manche.' },
  zarude:   { id: 893, t: 'plante', nom: 'Zarude', pw: 'Soin de la Jungle', fx: 'vol', txt: 'Ranime de ton côté un Pokémon de la défausse adverse (sauf un Légendaire).' },
  electhor: { id: 145, t: 'elek', nom: 'Électhor', pw: 'Fatal-Foudre', fx: 'foudre', txt: 'La foudre frappe 3 fois au hasard le camp adverse : 3 dégâts à chaque fois.' },
  zeraora:  { id: 807, t: 'elek', nom: 'Zeraora', pw: 'Poing Plasma', fx: 'brule', txt: 'Détruit le Pokémon adverse le plus puissant.' },
  fulguris: { id: 642, t: 'elek', nom: 'Fulguris', pw: 'Chargeur', fx: 'charge', txt: 'Tes 2 prochains Pokémon de cette manche gagnent +5 (sauf un Légendaire).' },
  shifours: { id: 892, t: 'combat', nom: 'Shifours', pw: 'Poing de Colère', fx: 'rage', rang: 1, txt: 'Met une de tes rangées en rage jusqu’à la fin de la manche.' },
  koraidon: { id: 1007, t: 'combat', nom: 'Koraidon', pw: 'Cri de Guerre', fx: 'fureur', txt: 'Un de tes berserkers entre en rage et gagne +6.' },
  marshadow:{ id: 802, t: 'combat', nom: 'Marshadow', pw: 'Vol de Rage', fx: 'reviens', txt: 'Ranime un Pokémon de ta défausse (sauf un Légendaire). Si c’est un berserker, il revient enragé.' },
  xerneas:  { id: 716, t: 'fee', nom: 'Xerneas', pw: 'Géo-Contrôle', fx: 'coeurs', txt: 'Donne un cœur au Pokémon le plus puissant de chaque rangée adverse.' },
  magearna: { id: 801, t: 'fee', nom: 'Magearna', pw: 'Cœur d’Âme', fx: 'ame', txt: 'Un Pokémon adverse de puissance 6 ou moins rejoint aussitôt ton camp (sauf un Légendaire).' },
  diancie: { id: 719, t: 'fee', nom: 'Diancie', pw: 'Orage Adamantin', fx: 'diamant', txt: 'Tes 3 Pokémon les plus puissants gagnent +2 et un bouclier : il annule la prochaine attaque qui les vise.' },
  lunala:   { id: 792, t: 'spectre', nom: 'Lunala', pw: 'Rayon Spectral', fx: 'rayon', txt: 'Ranime les 2 Pokémon les plus puissants de ta défausse parmi ceux de puissance 5 ou moins.' },
  spectreval:{ id: 897, t: 'spectre', nom: 'Spectreval', pw: 'Chevauchée Funèbre', fx: 'funebre', txt: 'Défausse 2 Pokémon de ta main (d’abord ceux qui ont un pouvoir de défausse, puis les plus faibles), et pioche 3 cartes.' },
  hoopa:    { id: 720, t: 'spectre', nom: 'Hoopa', pw: 'TrouDimensionnel', fx: 'trou', txt: 'Envoie 3 Pokémon de ton deck dans ta défausse, puis pioche 1 carte.' },
  artikodin:{ id: 144, t: 'glace', nom: 'Artikodin', pw: 'Blizzard', fx: 'blizzard', txt: 'Déclenche la Grêle.' },
  regice:   { id: 378, t: 'glace', nom: 'Regice', pw: 'Ère Glaciaire', fx: 'glaciation', rang: 1, txt: 'Choisis une rangée adverse : elle gèle jusqu’à la fin de la manche. Ses Pokémon, déjà posés ou à venir, ne comptent plus que pour leur puissance de base (sauf les Légendaires).' },
  blizzeval:{ id: 896, t: 'glace', nom: 'Blizzeval', pw: 'Lance de Glace', fx: 'lance', txt: 'Tes Pokémon en Contact gagnent +4.' },
  deoxys:   { id: 386, t: 'psy', nom: 'Deoxys', pw: 'Changeforme', fx: 'formes', rang: 1, formes: { c: 'Attaque', d: 'Vitesse', s: 'Défense' }, txt: 'Choisis sa forme. Attaque : 7 dégâts au Pokémon adverse le plus puissant. Vitesse : pioche 2 cartes, puis ton Pokémon le plus faible en main retourne sous le deck. Défense : tes 3 Pokémon les plus puissants gagnent +2 et un bouclier.' },
  necrozma: { id: 800, t: 'psy', nom: 'Necrozma', pw: 'Prisme Noir', fx: 'distord', rang: 1, txt: 'Met une rangée en Distorsion, des deux côtés : les plus faibles deviennent les plus forts jusqu’à la fin de la manche. Ton Pokémon le plus puissant de cette rangée gagne ensuite +6.' },
  lugia:    { id: 249, t: 'psy', nom: 'Lugia', pw: 'Aéroblast', fx: 'souffle', rang: 1, txt: 'Souffle toute une rangée adverse vers la suivante (Contact, Distance, Soutien, puis Contact) : ses Pokémon perdent 3 (sauf un Légendaire).' },
  darkrai:  { id: 491, t: 'tenebres', nom: 'Darkrai', pw: 'Trou Noir', fx: 'cauchemar', rang: 1, txt: 'Choisis une rangée adverse : tous ses Pokémon s’endorment, et leur puissance est divisée par deux (sauf les Légendaires).' },
  yveltal:  { id: 717, t: 'tenebres', nom: 'Yveltal', pw: 'Mort-Ailes', fx: 'absorbe', txt: 'Inflige 2 dégâts aux 3 Pokémon adverses les plus puissants, et ton Pokémon le plus puissant gagne +1 pour chacun.' },
  dechaine: { id: 10086, t: 'tenebres', nom: 'Hoopa Déchaîné', pw: 'Furie Dimension', fx: 'echange', txt: 'Échange ton Pokémon le plus faible contre un Pokémon adverse de puissance 8 ou moins (sauf un Légendaire).' },
  solgaleo: { id: 791, t: 'acier', nom: 'Solgaleo', pw: 'Choc Météore', fx: 'egide', rang: 1, txt: 'Choisis une de tes rangées : ses Pokémon gagnent +5 et un bouclier.' },
  registeel:{ id: 379, t: 'acier', nom: 'Registeel', pw: 'Corps d’Acier', fx: 'indes', rang: 1, txt: 'Choisis une de tes rangées : ses Pokémon gagnent +5. Jusqu’à la fin de la manche, elle ignore la météo et aucune attaque ne peut la toucher.' },
  dialga:   { id: 483, t: 'acier', nom: 'Dialga', pw: 'Hurle-Temps', fx: 'temps', txt: 'Remonte le temps : le dernier Pokémon posé par l’adversaire dans son camp retourne sous son deck (sauf un Légendaire). Tu pioches aussi 1 carte.' },
  boreas:   { id: 641, t: 'vol', nom: 'Boréas', pw: 'Typhon Hivernal', fx: 'typhon', rang: 1, txt: 'Choisis une rangée adverse : chacun de ses Pokémon perd 1 par Pokémon présent dans cette rangée, 4 au maximum (sauf un Légendaire).' },
  amovenus: { id: 905, t: 'vol', nom: 'Amovénus', pw: 'Typhon Passionné', fx: 'essaim', txt: 'Tous tes Pokémon gagnent +1 par rangée que tu occupes : +3 si tu en as partout.' },
  shayminc: { id: 10006, t: 'vol', nom: 'Shaymin Céleste', pw: 'Fulmigraine', fx: 'envol', txt: 'Jusqu’à la fin de la manche, chaque Pokémon que tu poses gagne +4.' },
  ethernatos:{ id: 890, t: 'poison', nom: 'Éthernatos', pw: 'Laser Infinimax', fx: 'infini', txt: 'Donne 1 dose de poison à tous les Pokémon adverses.' },
  zeroid:   { id: 793, t: 'poison', nom: 'Zéroïd', pw: 'Parasite', fx: 'aspire', txt: 'Se nourrit du poison : ton Pokémon le plus puissant gagne +4 par dose présente dans le camp adverse.' },
  mandrillon:{ id: 804, t: 'poison', nom: 'Mandrillon', pw: 'Dard Mortel', fx: 'injecte', txt: 'Donne 2 doses de poison au Pokémon adverse de ton choix (sauf un Légendaire).' },
  groudon:  { id: 383, t: 'sol', nom: 'Groudon', pw: 'Lame Pangéenne', fx: 'pangee', txt: 'Inflige 2 dégâts à tous les Pokémon adverses, sauf ceux de type Vol.' },
  demeteros:{ id: 645, t: 'sol', nom: 'Démétéros', pw: 'Terre Fertile', fx: 'fertile', rang: 1, txt: 'Rend une de tes rangées fertile : ses Pokémon gagnent +2 tout de suite, puis +1 à chaque carte que tu joues, jusqu’à la fin de la manche.' },
  zygarde:  { id: 718, t: 'sol', nom: 'Zygarde', pw: 'Rassemblement', fx: 'cellules', txt: 'Ton Pokémon le plus puissant gagne +2 par Pokémon de ton terrain, 14 au maximum.' },
  regirock: { id: 377, t: 'roche', nom: 'Regirock', pw: 'Muraille', fx: 'muraille', txt: 'Dresse un Rocher (2) dans chacune de tes rangées, et tes Rochers gagnent +2.' },
  terrakium:{ id: 639, t: 'roche', nom: 'Terrakium', pw: 'Lame Sainte', fx: 'sainte', txt: 'Inflige 5 dégâts au Pokémon le plus puissant de chaque rangée adverse.' },
  amaama:   { id: 805, t: 'roche', nom: 'Ama-Ama', pw: 'Empilement', fx: 'pile', rang: 1, txt: 'Choisis une de tes rangées : chacun de ses Pokémon et Rochers gagne +1 par autre occupant de la rangée, 5 au maximum.' },
  genesect: { id: 649, t: 'insecte', nom: 'Genesect', pw: 'Couvée', fx: 'couvee', txt: 'Fait éclore une Larve (2) dans chacune de tes rangées, et une de plus dans la plus remplie.' },
  mouscoto: { id: 794, t: 'insecte', nom: 'Mouscoto', pw: 'Coup de Masse', fx: 'masse', txt: 'Inflige au Pokémon adverse le plus puissant 3 dégâts, plus 1 par Pokémon de ton terrain, Larves comprises, 14 au maximum.' },
  pyrax:    { id: 637, t: 'insecte', nom: 'Pyrax', pw: 'Papillodanse', fx: 'papillon', txt: 'Tous tes Pokémon de puissance 4 ou moins gagnent +3, Larves comprises.' },
  rayquaza: { id: 384, t: 'dragon', nom: 'Rayquaza', pw: 'Draco-Ascension', fx: 'ascension', clear: 1, txt: 'Dissipe les météos et double la puissance de ton Pokémon le plus puissant (+15 au maximum, sauf un Légendaire).' },
  giratina: { id: 487, t: 'dragon', nom: 'Giratina', pw: 'Revenant', fx: 'vol', txt: 'Ranime de ton côté un Pokémon de la défausse adverse (sauf un Légendaire).' },
  kyurem:   { id: 646, t: 'dragon', nom: 'Kyurem', pw: 'Ère Glaciaire', fx: 'gel', txt: 'Déclenche la Grêle et le Brouillard en même temps.' }
};
for (const k in LEAD) if (BIENTOT.includes(LEAD[k].t)) delete LEAD[k];
const leadsOf = t => Object.keys(LEAD).filter(k => LEAD[k].t === t);
// lv = habileté (1 à 3), dk = richesse du deck (0 à 3)
const FOES = [
  { nom: 'Prof. Chen', t: 'plante', lead: 'celebi', lv: 1, dk: 0, img: 128, norm: 1, dit: 'Bienvenue ! Le monde des cartes t’ouvre ses portes.', fort: ['19', '20'] },
  { nom: 'Aurore', t: 'eau', lead: 'manaphy', lv: 1, dk: 0, img: 393, dit: 'Pas de panique ! Enfin… je parle surtout pour moi.' },
  { nom: 'Ondine', t: 'eau', lead: 'manaphy', lv: 1, dk: 0, img: 121, boss: 1, dit: 'Prépare-toi à prendre l’eau !', fort: ['121', '54'] },
  { nom: 'Flora', t: 'feu', lead: 'hooh', lv: 1, dk: 0, img: 257, dit: 'Braségali et moi, on ne recule jamais !' },
  { nom: 'Lem', t: 'elek', lead: 'electhor', lv: 1, dk: 0, img: 81, dit: 'Grâce à la science, l’avenir est à nous !' },
  { nom: 'Major Bob', t: 'elek', lead: 'electhor', lv: 2, dk: 0, img: 26, boss: 1, dit: 'Garde-à-vous ! Tu vas prendre le jus !' },
  { nom: 'Amaro', t: 'plante', lead: 'celebi', lv: 2, dk: 1, img: 189, dit: 'Une plante pousse lentement, petit. Ma victoire aussi.', fort: ['70'] },
  { nom: 'Erika', t: 'plante', lead: 'ogerpon', lv: 2, dk: 1, img: 45, boss: 1, dit: 'Oh, je m’étais assoupie. On commence ?', fort: ['45', '71'] },
  { nom: 'Blanche', d: 70, t: 'fee', norm: 1, plus: { 241: 3 }, lead: 'diancie', lv: 2, dk: 2, img: 241, boss: 1, dit: 'Écrémeuh est la plus mignonne ! Si je perds, je pleure…' },
  { nom: 'Max', t: 'feu', lead: 'heatran', lv: 2, dk: 1, img: 219, dit: 'La terre s’étendra. La lave, elle, est déjà là.' },
  { nom: 'Auguste', t: 'feu', lead: 'hooh', lv: 2, dk: 1, img: 59, boss: 1, dit: 'Une question : aimes-tu la chaleur ?' },
  { nom: 'Inezia', t: 'elek', lead: 'fulguris', lv: 2, dk: 1, img: 587, dit: 'Attention les yeux : ça va éblouir.' },
  { nom: 'Adriane', t: 'feu', lead: 'victini', lv: 3, dk: 2, img: 324, boss: 1, dit: 'Je débute, mais je brûle d’envie de gagner !' },
  { nom: 'Flo', t: 'plante', lead: 'zarude', lv: 3, dk: 2, img: 407, boss: 1, dit: 'La forêt est de mon côté.' },
  { nom: 'Tanguy', t: 'elek', lead: 'zeraora', lv: 3, dk: 2, img: 466, boss: 1, dit: 'Réveille-moi avec un vrai duel.' },
  { nom: 'Iris', t: 'dragon', lead: 'rayquaza', lv: 2, dk: 2, img: 612, dit: 'Je sens le cœur des dragons. Le tien bat vite !' },
  { nom: 'Sandra', t: 'dragon', lead: 'kyurem', lv: 4, dk: 2, img: 230, boss: 1, dit: 'Tu oses te mesurer à mes dragons ?' },
  { nom: 'Marc', t: 'eau', lead: 'keldeo', lv: 4, dk: 2, img: 350, boss: 1, dit: 'Un duel doit être beau, même quand on le perd.' },
  { nom: 'Norman', d: 71, t: 'plante', norm: 1, plus: C[288] ? { 289: 3, 288: 2, 287: 2 } : { 289: 3, 287: 2 }, lead: 'ogerpon', lv: 4, dk: 3, img: 289, boss: 1, dit: 'Un vrai champion ne se presse jamais. Regarde bien.' },
  { nom: 'Peter', t: 'dragon', lead: 'giratina', lv: 4, dk: 3, img: 149, boss: 1, dit: 'Tu es allé loin. Voyons si c’était de la chance.' },
  { nom: 'Red', t: 'elek', lead: 'zeraora', lv: 4, dk: 3, img: 25, boss: 1, dit: '…', fort: ['25', '143'] },
  { nom: 'Aldo', t: 'combat', lead: 'shifours', lv: 3, dk: 2, img: 68, dit: 'Mes Pokémon et moi, on s’entraîne à mains nues.' },
  { nom: 'Bastien', t: 'combat', lead: 'koraidon', lv: 4, dk: 3, img: 296, boss: 1, dit: 'Je vais te montrer la vraie force brute !' },
  { nom: 'Faïza', t: 'combat', lead: 'marshadow', lv: 4, dk: 3, img: 865, boss: 1, dit: 'Reste concentré. La rage, c’est un art.' },
  { nom: 'Lilie', t: 'fee', lead: 'diancie', lv: 3, dk: 2, img: 36, dit: 'Je vais faire de mon mieux. Ne sois pas trop dur !' },
  { nom: 'Valériane', t: 'fee', lead: 'xerneas', lv: 4, dk: 3, img: 700, boss: 1, dit: 'Tes Pokémon me regardent déjà avec des yeux doux.' },
  { nom: 'Sally', t: 'fee', lead: 'magearna', lv: 4, dk: 3, img: 869, boss: 1, dit: 'Il te manque un peu de rose, mon petit.' },
  // norm : dresseur qui ne joue que des Pokémon Normal. t ne sert alors qu'à son leader et à son passif
  // plus : exemplaires de son deck, même au-delà de la limite des joueurs
  // d : numéro du portrait, quand il ne suit pas l'ordre du chemin
  { nom: 'Alistair', d: 54, t: 'spectre', lead: 'hoopa', lv: 4, dk: 2, img: 353, boss: 1, dit: 'Euh… Tu ne les vois pas ? Ils sont juste derrière toi.' },
  { nom: 'Agatha', d: 55, t: 'spectre', lead: 'lunala', lv: 4, dk: 3, img: 94, boss: 1, dit: 'Encore un gamin qui se croit doué. Approche.' },
  { nom: 'Kiméra', d: 56, t: 'spectre', lead: 'spectreval', lv: 4, dk: 3, img: 429, boss: 1, dit: 'Entrez, entrez ! Le bal ne finit jamais, ici.' },
  { nom: 'Gladys', d: 58, t: 'glace', lead: 'artikodin', lv: 4, dk: 2, img: 478, boss: 1, dit: 'Même par ce froid, je suis à fond !' },
  { nom: 'Frédo', d: 59, t: 'glace', lead: 'blizzeval', lv: 4, dk: 3, img: 473, boss: 1, dit: 'J’ai connu bien des hivers. Celui-ci est pour toi.' },
  { nom: 'Marion', d: 82, t: 'tenebres', lead: 'dechaine', lv: 4, dk: 2, img: 197, boss: 1, dit: 'Je joue avec ceux que j’aime. Ce sont eux qui font gagner.' },
  { nom: 'Blue', d: 66, t: 'eau', lead: 'keldeo', lv: 4, dk: 2, img: 9, boss: 1, dit: 'Tu arrives toujours après moi. À plus !' },
  { nom: 'Giovanni', d: 62, t: 'sol', lead: 'groudon', lv: 4, dk: 2, img: 34, boss: 1, dit: 'Tout s’achète. Le reste, je le prends.', fort: ['34', '53'] },
  { nom: 'Pierre Rochard', d: 64, t: 'acier', lead: 'registeel', lv: 4, dk: 3, img: 376, boss: 1, dit: 'La patience polit toutes les pierres.' },
  { nom: 'Cynthia', d: 63, t: 'dragon', lead: 'giratina', lv: 4, dk: 3, img: 445, boss: 1, dit: 'Montre-moi ce que tes Pokémon t’ont appris.' },
  { nom: 'Tarak', d: 68, t: 'feu', lead: 'hooh', lv: 4, dk: 3, img: 6, boss: 1, dit: 'Le public est là. Offrons-lui un vrai spectacle !' },
  { nom: 'Clément', d: 72, t: 'psy', lead: 'deoxys', lv: 4, dk: 2, img: 178, boss: 1, dit: 'Sous le masque, je vois déjà ton prochain coup.' },
  { nom: 'Morgane', d: 73, t: 'psy', lead: 'necrozma', lv: 4, dk: 3, img: 65, boss: 1, dit: 'J’ai rêvé de ce duel il y a trois ans. Tu perdais.' },
  { nom: 'Albert', d: 74, t: 'vol', lead: 'boreas', lv: 4, dk: 2, img: 164, boss: 1, dit: 'Le ciel appartient à ceux qui osent sauter.' },
  { nom: 'Strykna', d: 76, t: 'poison', lead: 'mandrillon', lv: 4, dk: 2, img: 110, boss: 1, dit: 'Ma musique est toxique. Mes Pokémon aussi !' },
  { nom: 'Cayenn', d: 78, t: 'sol', lead: 'demeteros', lv: 4, dk: 2, img: 530, boss: 1, dit: 'Regarde où tu mets les pieds, chéri.' },
  { nom: 'Alizée', d: 75, t: 'vol', lead: 'amovenus', lv: 4, dk: 3, img: 334, boss: 1, dit: 'Tu sens cette brise ? Elle t’annonce ta défaite.' },
  { nom: 'Koga', d: 77, t: 'poison', lead: 'ethernatos', lv: 4, dk: 3, img: 169, boss: 1, dit: 'Le poison ne se voit pas. Il se compte.' },
  { nom: 'Pierrick', d: 81, t: 'roche', lead: 'regirock', lv: 4, dk: 2, img: 409, boss: 1, dit: 'Tape dessus tant que tu veux, ça ne bougera pas !' },
  { nom: 'Guzma', d: 80, t: 'insecte', lead: 'mouscoto', lv: 4, dk: 3, img: 127, boss: 1, dit: 'Tu en écrases un, il en sort dix. Alors ?!' }
].filter(f => !BIENTOT.includes(f.t));
// dresseurs de l'histoire en coop. Le numéro dans DRS est aussi celui du portrait (dr0, dr1…)
const DRS = [...FOES.filter(f => !f.d), { nom: 'Aubergiste' }, { nom: 'Voyageuse' },
  { nom: 'Kabu', t: 'feu', lead: 'hooh', lv: 1, dk: 0, img: 38 },
  { nom: 'Serena', t: 'fee', lead: 'diancie', lv: 1, dk: 0, img: 700 },
  { nom: 'Arthur', t: 'eau', lead: 'kyogre', lv: 2, dk: 1, img: 73 },
  { nom: 'Jasmine', t: 'acier', lead: 'registeel', lv: 2, dk: 1, img: 208, boss: 1 },
  { nom: 'Jessie', t: 'poison', lead: 'mandrillon', lv: 2, dk: 0, img: 24, fort: ['24', '110'] },
  { nom: 'James', t: 'plante', lead: 'celebi', lv: 2, dk: 1, img: 71 },
  { nom: 'Charles', t: 'acier', lead: 'solgaleo', lv: 2, dk: 1, img: 411 },
  { nom: 'Cornélia', t: 'combat', lead: 'shifours', lv: 2, dk: 1, img: 447, boss: 1 },
  { nom: 'Donna', t: 'eau', lead: 'manaphy', lv: 2, dk: 1, img: 279 },
  { nom: 'Lona', t: 'glace', lead: 'artikodin', lv: 2, dk: 1, img: 131, fort: ['875'] },
  { nom: 'Gladio', t: 'tenebres', lead: 'dechaine', lv: 3, dk: 2, img: 773, norm: 1, fort: ['772'] },
  { nom: 'Silver', t: 'tenebres', lead: 'darkrai', lv: 3, dk: 1, img: 461, fort: ['215'] },
  { nom: 'Glacia', t: 'glace', lead: 'regice', lv: 3, dk: 2, img: 365, fort: ['362'] },
  { nom: 'Olga', t: 'glace', lead: 'artikodin', lv: 3, dk: 2, img: 87, fort: ['124', '131'] },
  { nom: 'Hélio', t: 'tenebres', lead: 'darkrai', lv: 3, dk: 2, img: 461, fort: ['461', '430'] },
  { nom: 'Percila', t: 'psy', lead: 'lugia', lv: 3, dk: 2, img: 282 },
  { nom: 'N', t: 'tenebres', lead: 'dechaine', lv: 3, dk: 2, img: 571 },
  { nom: 'Roy', t: 'dragon', lead: 'rayquaza', lv: 3, dk: 2, img: 884 },
  { nom: 'Lysandre', t: 'feu', lead: 'hooh', lv: 3, dk: 3, img: 59, boss: 1 },
  { nom: 'Elsa-Mina', t: 'fee', lead: 'xerneas', lv: 3, dk: 3, img: 36, boss: 1 },
  { nom: 'Rosemary', t: 'tenebres', lead: 'yveltal', lv: 2, dk: 1, img: 861, fort: ['510'] },
  { nom: 'Peterson', t: 'tenebres', lead: 'dechaine', lv: 2, dk: 1, img: 560 },
  { nom: 'Nikolaï', t: 'acier', lead: 'solgaleo', lv: 3, dk: 2, img: 462, fort: ['462', '601'] },
  { nom: 'Alisma', t: 'roche', lead: 'amaama', lv: 3, dk: 2, img: 526, boss: 1 },
  { nom: 'Violette', t: 'insecte', lead: 'pyrax', lv: 2, dk: 1, img: 12 },
  { nom: 'Pierre', t: 'roche', lead: 'regirock', lv: 2, dk: 1, img: 95, fort: ['76'] },
  { nom: 'Paulie', t: 'sol', lead: 'demeteros', lv: 3, dk: 3, img: 623, fort: ['330'] },
  ...FOES.filter(f => f.d < 57),
  { nom: 'Mortimer', t: 'spectre', lead: 'lunala', lv: 2, dk: 0, img: 94 },
  ...FOES.filter(f => f.d > 57 && f.d < 62),
  { nom: 'Hector', t: 'insecte', lead: 'genesect', lv: 2, dk: 1, img: 123 },
  { nom: 'Watson', t: 'dragon', lead: 'kyurem', lv: 3, dk: 3, img: 612 },
  ...[62, 63, 64].map(d => FOES.find(f => f.d === d)),
  { nom: 'Mars', t: 'poison', lead: 'zeroid', lv: 3, dk: 2, img: 42 },
  FOES.find(f => f.d === 66),
  { nom: 'Dianthéa', t: 'fee', lead: 'xerneas', lv: 3, dk: 2, img: 282, boss: 1 },
  FOES.find(f => f.d === 68),
  { nom: 'Leaf', t: 'plante', lead: 'ogerpon', lv: 3, dk: 1, img: 3 },
  FOES.find(f => f.d === 70),
  FOES.find(f => f.d === 71),
  FOES.find(f => f.d === 72),
  FOES.find(f => f.d === 73),
  ...[74, 75, 76, 77, 78].map(d => FOES.find(f => f.d === d)),
  { nom: 'Carolina', t: 'vol', lead: 'shayminc', lv: 3, dk: 2, img: 279 },
  FOES.find(f => f.d === 80),
  FOES.find(f => f.d === 81),
  FOES.find(f => f.d === 82),
  { nom: 'Pieris', t: 'tenebres', lead: 'yveltal', lv: 3, dk: 1, img: 510, boss: 1 }
].filter(Boolean);
// histoire en coop : à chaque étape, deux dresseurs (numéros dans DRS) contre deux joueurs
// neuf : étape ajoutée avec un type (1 Spectre, 2 Glace, 3 Ténèbres et Acier) ou un duo (4 Blanche et Norman) ou un type (5 Psy ; 6 Vol, Poison et Sol ; 7 Roche et Insecte)
// v0 : place de l'étape dans la première version, qui en comptait 13 (pour les parties déjà commencées)
const DUOS = [
  { nom: 'La place du village', f: [0, 1], v0: 0, dit: 'Le Prof. Chen prend des notes. Aurore est déjà prête.' },
  { nom: 'Le feu de la Saint-Jean', f: [27, 28], dit: 'Kabu allume le brasier, Serena ouvre la danse.' },
  { nom: 'La fête du port', f: [2, 3], v0: 1, dit: 'Le feu de Flora, les vagues d’Ondine : le port est en fête.' },
  { nom: 'Le phare dans la tempête', f: [29, 30], dit: 'Quand Jasmine allume le phare, Arthur lâche les vagues.' },
  { nom: 'Le cimetière dans la brume', f: [54, 57], dk: 0, neuf: 1, dit: 'Alistair se cache. Mortimer, lui, vous a vus venir.' },
  { nom: 'L’embuscade', f: [31, 32], dit: 'Jessie vous distrait. James vide vos poches. En principe.' },
  { nom: 'Le perchoir du guet', f: [79, 74], dk: 0, neuf: 6, dit: 'Carolina repère, Albert plonge.' },
  { nom: 'La tour de garde', f: [4, 5], v0: 2, dit: 'Lem a branché toute la garnison de Major Bob.' },
  { nom: 'Les jardins clos', f: [6, 7], v0: 3, dit: 'Amaro taille, Erika fleurit. Ne marchez pas sur les plates-bandes.' },
  { nom: 'La forge du bras de fer', f: [33, 34], dit: 'Charles bat le fer, Cornélia bat tout le monde.' },
  { nom: 'Les bains du château', f: [35, 36], dit: 'Donna fait monter l’eau, Lona la fait geler.' },
  { nom: 'Le théâtre des masques', f: [72, 48], dk: 1, neuf: 5, dit: 'Peterson chante la fin. Clément la connaît déjà.' },
  { nom: 'Le lac gelé', f: [58, 60], dk: 1, neuf: 2, dit: 'Hector cherche des insectes sous la glace. Gladys le laisse faire.' },
  { nom: 'Le camp des explorateurs', f: [51, 52], dit: 'Violette observe tout. Pierre garde les yeux fermés, et voit quand même.' },
  { nom: 'Le relais des voleurs', f: [83, 69], dk: 1, neuf: 3, dit: 'Pieris a parié vos bourses. Leaf jure qu’elle n’a rien vu.' },
  { nom: 'La grande ruche', f: [80, 51], dk: 1, neuf: 7, dit: 'Violette s’est approchée trop près. Guzma est très fâché.' },
  { nom: 'Le laboratoire ardent', f: [8, 9], v0: 4, dit: 'Max apporte la lave, Auguste pose les questions.' },
  { nom: 'La fosse aux serpents', f: [76, 52], dk: 1, neuf: 6, dit: 'Strykna chante. Pierre tombe amoureux à chaque couplet.' },
  { nom: 'Le concert de minuit', f: [47, 48], dit: 'Il chante, elle tient la foule. Frère et sœur, sans pitié.' },
  { nom: 'La ferme aux Écrémeuh', f: [70, 71], dk: 3, neuf: 4, dit: 'Blanche trait ses Écrémeuh. Norman attend que Monaflèmit se lève.' },
  { nom: 'La forge des cimes', f: [10, 11], v0: 5, dit: 'La foudre d’Inezia attise le feu d’Adriane.' },
  { nom: 'La lisière foudroyée', f: [12, 13], v0: 6, dit: 'Flo et Tanguy ne perdent jamais ensemble.' },
  { nom: 'Le pont du rival', f: [66, 67], dk: 1, neuf: 3, dit: 'Blue bloque le passage. Dianthéa trouve ça très théâtral.' },
  { nom: 'La salle du conseil', f: [49, 50], dit: 'Nikolaï vous jauge. Alisma a déjà rempli votre fiche.' },
  { nom: 'Les galeries oubliées', f: [78, 33], dk: 1, neuf: 6, dit: 'Charles creuse. Cayenn sait déjà ce qui dort dessous.' },
  { nom: 'Le cloître des rivaux', f: [37, 38], dit: 'Gladio et Silver ne se parlent pas. Ils se comprennent très bien.' },
  { nom: 'La carrière effondrée', f: [81, 53], dk: 1, neuf: 7, dit: 'Pierrick tient le mur. Paulie fait trembler tout le reste.' },
  { nom: 'Le nid des dragons', f: [14, 15], v0: 7, dit: 'Iris ouvre la voie, Sandra ferme la marche.' },
  { nom: 'Les dames du givre', f: [39, 40], dk: 1, dit: 'Olga calcule, Glacia sourit. Il fait soudain très froid.' },
  { nom: 'La réserve royale', f: [43, 44], dit: 'N parle aux Pokémon. Ceux de Roy répondent en rugissant.' },
  { nom: 'Le conseil des maîtres', f: [16, 17], v0: 8, dit: 'Marc et Peter jugent votre alliance.' },
  { nom: 'Le grand dojo', f: [19, 20], v0: 9, dit: 'Aldo serre les poings, Bastien serre les dents.' },
  { nom: 'La cour des épreuves', f: [21, 22], v0: 10, dit: 'La force de Faïza, la douceur de Lilie.' },
  { nom: 'L’observatoire', f: [41, 42], dit: 'Hélio veut refaire l’univers. Percila l’a déjà rêvé.' },
  { nom: 'Le tournoi des lices', f: [53, 20], dit: 'Bastien charge. Paulie ne recule pas d’un pouce.' },
  { nom: 'Le col des avalanches', f: [59, 61], neuf: 2, dit: 'Watson descend des sommets. Frédo n’en est jamais parti.' },
  { nom: 'La chambre des coffres', f: [62, 65], neuf: 3, dit: 'Giovanni compte ses pièces. Il en manque : les vôtres.' },
  { nom: 'La tour des songes', f: [73, 42], dk: 2, neuf: 5, dit: 'Morgane voit l’avenir. Percila dort, et le voit mieux.' },
  { nom: 'Le bal des fées', f: [23, 24], dk: 2, v0: 11, dit: 'Gardez vos Pokémon près de vous.' },
  { nom: 'Le jardin des ombres', f: [77, 75], dk: 2, neuf: 6, dit: 'Alizée porte le vent. Koga y glisse son poison.' },
  { nom: 'Le manoir hanté', f: [56, 55], neuf: 1, dit: 'Kiméra donne un bal. Agatha garde la porte.' },
  { nom: 'Les ruines étoilées', f: [63, 64], neuf: 3, dit: 'Cynthia lit les ruines, Pierre en garde les pierres.' },
  { nom: 'La salle du trône', f: [45, 46], dit: 'Lysandre veut un monde plus beau. Elsa-Mina le veut pour elle.' },
  { nom: 'Le stade des champions', f: [68, 67], neuf: 3, dit: 'Tarak soulève la foule. Dianthéa la fait taire.' },
  { nom: 'Le sommet', f: [18, 17], v0: 12, dit: 'Red vous attend. Peter est revenu l’aider.' }
].filter(d => !BIENTOT.length || d.neuf !== 7);
// ---- rareté : Légendaire, Épique (dernière évolution), Rare (avec un pouvoir) ou Normal ----
const RARES = ['normal', 'rare', 'epique', 'legendaire', 'ultra'], RNOM = { ultra: 'Ultra légendaire', normal: 'Normal', rare: 'Rare', epique: 'Épique', legendaire: 'Légendaire' };
{ const suite = new Set(Object.values(C).map(c => c.evo).filter(Boolean)); for (const c of Object.values(C)) c.rar = ULTRA.includes(c.k) ? 'ultra' : PARADOXE.includes(c.k) ? 'epique' : c.hero ? 'legendaire' : c.evo && TEMPS.includes(c.k) ? 'rare' : c.evo && !suite.has(c.k) ? 'epique' : c.ab || c.spe ? 'rare' : 'normal'; }
// ---- les 5 boosters permanents : chaque carte du jeu est dans un seul d'entre eux, et une famille d'évolutions n'est jamais séparée ----
const PAQS = {
  forge: { nom: 'La Forge ardente', t: ['feu', 'acier', 'roche'], img: 6, spe: ['danse', 'explo'] },
  terres: { nom: 'Terres lointaines', t: ['eau', 'glace', 'vol', 'sol'], img: 130, spe: ['grele', 'sable'] },
  foret: { nom: 'Le Bois enchanté', t: ['plante', 'insecte', 'fee'], img: 3, spe: ['attrait', 'zenith'] },
  minuit: { nom: 'La Nuit maudite', t: ['spectre', 'tenebres', 'psy', 'poison'], img: 94, spe: ['rite', 'brume', 'distorsion'] },
  arene: { nom: 'L’Arène royale', t: ['combat', 'elek', 'dragon', 'n'], img: 149, spe: ['hydromel', 'rappel', 'main', 'verrou'] }
};
{ const V = Object.values(C).filter(c => !TEMPS.includes(c.k) && !AJOUT[c.k]), P = {}, r = k => P[k] === k ? k : (P[k] = r(P[k])), lie = (a, b) => { if (C[a] && C[b]) P[r(a)] = r(b); }; for (const c of V) P[c.k] = c.k;
  for (const c of V) { if (c.evo) lie(c.k, c.evo); if (c.ral) lie(c.k, c.ral); if (c.grp) for (const x of V) if (x.grp === c.grp) lie(x.k, c.k); } lie('722', '723');
  const F = {}, nb = Object.fromEntries(Object.keys(PAQS).map(k => [k, 0])), pose = (g, k) => { for (const c of g) c.paq = k; nb[k] += g.length; }, de = t => Object.keys(PAQS).find(k => PAQS[k].t.includes(t)), min = L => L.reduce((a, b) => nb[b] < nb[a] ? b : a), reste = [];
  for (const k in PAQS) for (const s of PAQS[k].spe) pose([C[s]], k); for (const c of V) if (!c.spe) (F[r(c.k)] ??= []).push(c);
  // une famille suit le type qu'elle a le plus ; Évoli et les siens vont à l'Arène, et les Normal complètent les boosters les moins remplis
  for (const g of Object.values(F)) { const o = {}; for (const c of g) { const t = c.t.find(t => t !== 'n') || 'n'; o[t] = (o[t] || 0) + 1; } const t = Object.keys(o).sort((a, b) => o[b] - o[a] || (a < b ? -1 : 1))[0]; if (g.some(c => c.k === '133')) pose(g, 'arene'); else if (t === 'n') reste.push(g); else pose(g, de(t)); }
  for (const g of reste.sort((a, b) => b.length - a.length || a[0].id - b[0].id)) pose(g, min(Object.keys(PAQS))); }
// le booster qui contient tout : ajouté après la répartition, aucune carte ne lui appartient en propre
PAQS.temps = { nom: 'Les Brèches du temps', t: [], img: 1009, spe: [] }; for (const k of TEMPS) C[k].paq = 'temps'; for (const k in AJOUT) if (C[k]) C[k].paq = AJOUT[k];
PAQS.tout = { nom: 'Le Trésor du royaume', t: [], img: 150, spe: [] };
// chance de chaque rareté quand on gagne une carte ; chance qu'elle soit shiny
const TAUX = { normal: .615, rare: .28, epique: .09, legendaire: .01, ultra: .005 }, TAUX_SHINY = 1 / 200;
// éclats : ce que rend un exemplaire en trop, et ce que coûte une carte. Ce qui compte, c'est d'avoir un pouvoir
const DOUBLON = c => c.rar === 'ultra' ? 50 : c.hero ? 25 : c.ab || c.spe ? 10 : 2, CREER = c => ({ normal: 20, rare: 60, epique: 150, legendaire: 400, ultra: 1500 })[c.rar];
// images shiny existantes (shiny/numéro.webp, ou shiny/clé.webp pour les spéciales). Les formes de rage suivent leur carte
const SHINY = new Set([1004,795,10275,10171,10181,1014,1015,1016,10047,10042,984,985,986,988,989,1005,990,991,992,994,995,1006,343,344,566,567,564,565,299,476,201,480,479,605,606,577,578,579,1009,1020,1021,1010,1022,1023,585,5852,5853,5854,586,5862,5863,5864,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,19,20,23,24,25,26,27,28,32,33,34,35,36,37,38,39,40,41,42,43,44,45,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,86,87,88,89,92,93,94,95,96,97,100,101,102,103,104,105,106,107,109,110,113,114,115,116,117,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,163,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,193,196,197,198,199,200,202,203,204,205,206,207,208,209,210,212,213,214,215,216,217,218,219,220,221,223,224,227,228,229,230,231,232,233,234,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,261,262,263,264,273,274,275,278,279,280,281,282,285,286,287,288,289,290,291,292,293,294,295,296,297,298,300,301,302,303,304,305,306,307,308,309,310,311,312,315,322,323,324,329,330,333,334,335,336,337,338,345,346,347,348,349,350,351,353,354,355,356,357,359,360,361,362,363,364,365,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,393,394,395,396,397,398,399,400,401,402,403,404,405,406,407,408,409,410,411,415,416,417,424,425,426,429,430,436,437,438,439,440,443,444,445,446,447,448,449,450,451,452,453,454,459,460,461,462,465,466,467,468,469,470,471,472,473,474,477,478,483,484,485,487,490,491,492,494,509,510,513,514,524,525,526,529,530,532,533,534,538,539,546,547,551,552,553,557,558,559,560,562,563,570,571,574,575,576,582,583,584,587,588,589,592,593,595,596,597,598,599,600,601,607,608,609,610,611,612,613,614,615,619,620,621,622,623,624,625,626,629,630,633,634,635,637,638,639,640,641,642,643,644,645,646,647,649,656,657,658,659,660,669,670,671,674,675,679,680,681,682,683,698,699,700,701,702,703,704,705,706,707,708,709,712,713,714,715,716,717,718,719,720,721,722,723,734,735,736,737,738,739,740,742,743,759,760,764,772,773,774,776,777,778,780,786,791,792,793,794,800,801,802,804,805,807,821,822,823,827,828,837,838,839,840,841,848,849,852,853,859,860,861,865,868,869,870,872,873,875,884,885,886,887,888,889,890,892,893,896,897,898,900,905,921,922,923,924,925,926,927,935,936,937,940,941,957,958,959,962,968,971,972,973,974,975,979,981,982,983,999,1000,1002,1003,1007,1017,1018,1025,10006,10007,10023,10086,10103,10104,10166,10185,10193,10238,10239,10272,"archeduc","attrait","brume","danse","distorsion","explo","grele","hydromel","larve","main","rappel","rite","rocher","sable","verrou","zenith"]);
// écus : gains et prix
const ECUS = { debut: 300, victoire: 50, champion: 50, defaite: 20, paquetTout: 100, paquet: 150, paquetTemps: 200, paquetJour: 300, plateau: 300, plateauRare: 600, leader: 500, vitrine: { normal: 25, rare: 60, epique: 120, legendaire: 500 }, shiny: 3 };
// ---- decks de départ : réglés par simulation pour être de même force (dep2.js) ----
const STARTER = {
  feu: { 4: 3, 5: 2, 6: 1, 37: 3, 38: 1, 58: 2, 59: 1, 113: 1, 126: 2, 137: 1, 240: 1, 467: 1, 513: 1, 607: 2, 608: 1, 609: 1, 776: 1, danse: 1, main: 1, rappel: 1, explo: 1, zenith: 1 },
  eau: { 7: 3, 8: 2, 9: 1, 52: 2, 86: 1, 87: 1, 113: 1, 131: 1, 158: 2, 159: 2, 170: 1, 223: 1, 224: 1, 363: 2, 656: 3, 657: 1, rappel: 1, explo: 1, zenith: 1, danse: 1 },
  plante: { 1: 2, 2: 2, 3: 1, 43: 2, 44: 1, 45: 1, 69: 3, 114: 1, 133: 1, 137: 1, 182: 1, 187: 1, 287: 2, 315: 1, 406: 1, 465: 1, 546: 1, verrou: 1, main: 1, rappel: 1, explo: 1, zenith: 1, danse: 1 },
  elek: { 25: 2, 26: 1, 125: 1, 133: 1, 216: 1, 137: 1, 170: 1, 171: 1, 172: 1, 179: 3, 239: 3, 263: 2, 417: 1, 777: 1, 921: 3, 922: 1, 923: 1, verrou: 1, rappel: 1, explo: 1, zenith: 1, danse: 1 },
  combat: { 56: 3, 66: 2, 67: 2, 68: 1, 216: 1, 293: 1, 295: 1, 307: 2, 308: 1, 397: 1, 398: 1, 447: 2, 559: 1, 560: 1, 674: 2, 759: 2, hydromel: 1, danse: 1, verrou: 1, rappel: 1, explo: 1 },
  fee: { 35: 2, 36: 1, 113: 1, 137: 1, 173: 3, 280: 2, 281: 2, 282: 1, 303: 2, 546: 1, 702: 1, 703: 1, 859: 2, 860: 1, 926: 2, 927: 1, attrait: 1, danse: 1, main: 1, rappel: 1, explo: 1, zenith: 1 },
  spectre: { 92: 3, 93: 1, 94: 1, 200: 2, 302: 1, 355: 2, 356: 1, 425: 2, 429: 1, 562: 2, 607: 3, 971: 3, 999: 2, rite: 1, main: 1, rappel: 1, explo: 1, zenith: 1 },
  glace: { 220: 2, 221: 2, 238: 1, 459: 2, 460: 1, 582: 2, 583: 1, 615: 1, 698: 2, 699: 1, 872: 2, 873: 1, 974: 2, 10103: 2, 10104: 1, grele: 1, verrou: 1, danse: 1, rappel: 1, explo: 1, zenith: 1 },
  psy: { 63: 2, 64: 1, 65: 1, 79: 2, 96: 2, 97: 1, 137: 1, 177: 1, 203: 2, 307: 3, 308: 1, 337: 1, 374: 3, 436: 2, 437: 1, distorsion: 1, main: 1, verrou: 1, rappel: 1, explo: 1, zenith: 1 },
  tenebres: { 53: 1, 113: 1, 137: 1, 198: 1, 228: 3, 229: 1, 261: 3, 262: 1, 302: 1, 359: 1, 397: 1, 398: 1, 509: 1, 510: 1, 570: 2, 571: 1, 629: 1, 827: 1, danse: 1, verrou: 1, rappel: 1, explo: 1, zenith: 1, main: 1 },
  acier: { 81: 3, 82: 1, 113: 1, 137: 1, 304: 2, 305: 1, 306: 1, 597: 2, 599: 1, 600: 1, 601: 1, 624: 3, 679: 1, 680: 1, 707: 1, 772: 1, 884: 1, 957: 3, 1018: 1, danse: 1, rappel: 1, explo: 1, zenith: 1 },
  vol: { 41: 2, 163: 2, 164: 1, 187: 3, 188: 1, 207: 2, 227: 1, 333: 2, 415: 2, 416: 1, 425: 1, 426: 1, 587: 1, 701: 1, 723: 2, verrou: 1, main: 1, rappel: 1, explo: 1, zenith: 1, danse: 1 },
  poison: { 19: 3, 20: 1, 41: 3, 42: 1, 43: 3, 44: 1, 69: 2, 70: 1, 88: 1, 109: 1, 169: 1, 263: 2, 848: 2, rappel: 1, explo: 1, zenith: 1 },
  sol: { 50: 2, 51: 1, 74: 1, 104: 2, 105: 1, 220: 2, 231: 1, 290: 2, 329: 3, 449: 2, 551: 2, 659: 2, 660: 1, danse: 1, verrou: 1, rappel: 1, explo: 1, zenith: 1 },
  roche: { 19: 4, 20: 1, 52: 2, 74: 3, 75: 1, 133: 1, 206: 2, 263: 2, 287: 1, 304: 1, 333: 2, 703: 1, 837: 1, rappel: 1, brume: 1, zenith: 1 },
  insecte: { 10: 3, 11: 2, 12: 1, 13: 3, 14: 2, 113: 1, 165: 3, 167: 2, 290: 2, 292: 1, 401: 1, 595: 2, 924: 3, rappel: 1, explo: 1, zenith: 1 },
  dragon: { 53: 1, 113: 1, 137: 1, 143: 1, 147: 3, 148: 2, 149: 1, 333: 1, 334: 1, 371: 2, 372: 1, 373: 1, 397: 1, 398: 1, 714: 1, 885: 3, 886: 1, 887: 1, danse: 1, verrou: 1, rappel: 1, explo: 1, zenith: 1, main: 1 }
};
// plateaux à acheter en plus de ceux des types : { cle: nom }, image plateau_<cle>
const PLATEAUX = { trone: 'Salle du trône', biblio: 'Bibliothèque magique', armes: 'Salle d’armes', navire: 'Pont pirate', taverne: 'Taverne', camp: 'Camp de voyageurs', cerisiers: 'Jardin de cerisiers', automne: 'Forêt d’automne', oasis: 'Oasis du désert', etoiles: 'Ciel étoilé', antre: 'Antre du dragon', celeste: 'Ruines célestes' };
const PLRARE = ['etoiles', 'antre', 'celeste'];
// plateaux et dos de cartes qui ne s'achètent pas : ils se gagnent avec un exploit
const PLEX = { tresor: 'Chambre du trésor', legendes: 'Salle des légendes', constellation: 'Lac des étoiles', fete: 'Fête du village' };
const DOS = { forge: 'Dos de la Forge', terres: 'Dos des Terres lointaines', foret: 'Dos du Bois enchanté', minuit: 'Dos de la Nuit maudite', arene: 'Dos de l’Arène royale', etoile: 'Dos étoilé', trophee: 'Dos du chasseur de géants', couronne: 'Dos du roi des cartes' };
// boss de la semaine : f = le boss et celui qui l'aide en coop (numéros dans DRS), loi = sa règle (voir E.loi), dk = niveau de son deck seul et en coop
const BOSS = [
  { f: [58, 59], dk: [1, 1], nom: 'L’hiver sans fin', loi: { ciel: 'c' }, txt: 'La Grêle ne s’arrête jamais, même avec un Zénith.', dit: 'Ici, le printemps ne vient plus.' },
  { f: [62, 77], dk: [1, 1], nom: 'La garde d’élite', loi: { plus: 1 }, txt: 'Tous ses Pokémon arrivent avec +1, sauf les Légendaires.', dit: 'Je n’engage que les meilleurs.' },
  { f: [80, 60], dk: [1, 1], nom: 'Le nid grouillant', loi: { nid: 'larve' }, txt: 'À chaque manche, une Larve l’attend déjà dans chaque rangée.', dit: 'Regarde bien où tu mets les pieds !' },
  { f: [64, 30], dk: [2, 1], nom: 'L’artillerie royale', loi: { double: 's' }, txt: 'Sa rangée Siège est toujours doublée.', dit: 'Mes canons ne dorment jamais.' },
  { f: [73, 72], dk: [1, 1], nom: 'Elle savait déjà', loi: { main: 1 }, txt: 'Elle commence le duel avec 1 carte de plus.', dit: 'J’ai vu ta défaite en rêve.' },
  { f: [63, 17], dk: [2, 1], nom: 'La légende éveillée', loi: { leader: 1 }, txt: 'Elle peut utiliser son leader à chaque manche.', dit: 'Une légende ne se repose jamais.' },
  { f: [55, 56], dk: [3, 3], nom: 'Le brouillard maudit', loi: { ciel: 'd' }, txt: 'La Brume ne se lève jamais, même avec un Zénith.', dit: 'Approche, mon enfant… si tu me vois.' },
  { f: [81, 52], dk: [1, 1], nom: 'La forteresse de pierre', loi: { nid: 'rocher', ou: 'ds' }, txt: 'À chaque manche, un Rocher (2) se dresse dans ses rangées Distance et Siège.', dit: 'Ces murs ont mille ans.' },
  { f: [68, 9], dk: [1, 1], nom: 'La fournaise', loi: { double: 'c' }, txt: 'Sa rangée Contact est toujours doublée.', dit: 'Sens-tu la chaleur monter ?' },
  { f: [18, 66], dk: [1, 1], nom: 'Le défi du sommet', loi: { plus: 1, main: 1 }, txt: 'Tous ses Pokémon arrivent avec +1, et il commence avec 1 carte de plus.', dit: '…' }
];
if (typeof module !== 'undefined') module.exports = { TEMPS, ULTRA, SAISONS, SAIK, PLEX, DOS, BOSS, PAQS, STARTER, RARES, RNOM, TAUX, TAUX_SHINY, DOUBLON, CREER, SHINY, ECUS, PLATEAUX, PLRARE, BIENTOT, C, T, DUOS, DRS, FOES, AB, ROW, LEAD, leadsOf };
