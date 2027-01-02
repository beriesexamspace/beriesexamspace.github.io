// Vak "Statistiek III: univariate data-analyse" (2ba), automatisch omgezet vanaf de oude site op 2026-09-14.
// Formaat: zie README, kop "Vakpagina". Aanpassen kan hier; de pagina (index.html) hoeft niet te veranderen.
window.BES_VAK = {
 "id": "stat3",
 "jaar": "2ba",
 "naam": "Statistiek III: univariate data-analyse",
 "hoofdstukken": [
  {
   "id": "h1",
   "naam": "z-toets & onderscheidingsvermogen"
  },
  {
   "id": "h2",
   "naam": "t-toetsen (one sample, paired, ongepaard)"
  },
  {
   "id": "h3",
   "naam": "Proportie- & niet-parametrische toetsen"
  },
  {
   "id": "h4",
   "naam": "Chi-kwadraat & verdelingstoetsen"
  },
  {
   "id": "h5",
   "naam": "Enkelvoudige lineaire regressie"
  },
  {
   "id": "h6",
   "naam": "Correlatie & ANOVA"
  },
  {
   "id": "h7",
   "naam": "Meervoudige lineaire regressie"
  }
 ],
 "vragen": [
  {
   "h": "h1",
   "q": "Een significantietoets volgens de vier stappen begint met een eerste stap. Wat gebeurt er in die eerste stap?",
   "o": [
    "Het formuleren van de conclusie in APA-stijl",
    "Het berekenen van de toetsingsgrootheid z uit het steekproefgemiddelde",
    "Het bepalen van de overschrijdingskans p voor de data",
    "Het formuleren van de nulhypothese H0 en de alternatieve hypothese Ha"
   ],
   "a": 3,
   "u": "De vier stappen zijn: 1) formuleer H0 en Ha, 2) bereken de toetsingsgrootheid, 3) bereken p, 4) formuleer de conclusie. De hypothesen opstellen komt eerst."
  },
  {
   "h": "h1",
   "q": "Bij een z-toets luidt de nulhypothese H0: µ = µ0. Wat is de correcte betekenis hiervan?",
   "o": [
    "Het steekproefgemiddelde is precies gelijk aan µ0",
    "Het populatiegemiddelde is gelijk aan de veronderstelde waarde µ0",
    "De standaardafwijking van de populatie is onbekend",
    "Het populatiegemiddelde wijkt significant af van de veronderstelde waarde"
   ],
   "a": 1,
   "u": "Bij de z-toets stelt H0 dat het populatiegemiddelde gelijk is aan de veronderstelde waarde µ0. De alternatieve hypothese Ha kan µ kleiner, groter of ongelijk aan µ0 stellen."
  },
  {
   "h": "h1",
   "q": "In een studie worden dezelfde proefpersonen twee keer gemeten, bijvoorbeeld voor en na een interventie. Om welk type steekproeven gaat het dan?",
   "o": [
    "Gepaarde steekproeven (paired samples)",
    "Ongepaarde steekproeven (unpaired samples)",
    "Onafhankelijke steekproeven",
    "Aselecte steekproeven"
   ],
   "a": 0,
   "u": "Twee herhaalde metingen bij dezelfde eenheden leveren gepaarde steekproeven (paired samples) op. Ongepaarde steekproeven bestaan uit verschillende, losstaande groepen."
  },
  {
   "h": "h1",
   "q": "Na het berekenen van de overschrijdingskans p volgt de beslissing. Wanneer wordt de nulhypothese verworpen?",
   "o": [
    "Wanneer het steekproefgemiddelde gelijk is aan µ0",
    "Wanneer p kleiner is dan of gelijk aan het significantieniveau alfa",
    "Wanneer de toetsingsgrootheid z in absolute waarde kleiner is dan 1.96",
    "Wanneer p groter is dan het significantieniveau alfa"
   ],
   "a": 1,
   "u": "Als p kleiner dan of gelijk aan alfa is, verwerpen we H0 omdat er voldoende bewijs tegen H0 is. Is p groter dan alfa, dan aanvaarden we H0."
  },
  {
   "h": "h1",
   "q": "Bij het onderscheidingsvermogen van een toets houdt men rekening met twee soorten fouten. Wat is de fout van de eerste soort (alfa)?",
   "o": [
    "De kans dat H0 aanvaard wordt terwijl Ha eigenlijk correct is",
    "De kans dat H0 verworpen wordt terwijl Ha ook echt correct is",
    "De kans dat de steekproef niet normaal verdeeld is",
    "De kans dat H0 verworpen wordt terwijl H0 eigenlijk correct is"
   ],
   "a": 3,
   "u": "De fout van de eerste soort (alfa) is de kans dat de nulhypothese verworpen wordt terwijl ze eigenlijk correct is, genoteerd als P[H0 verwerpen / H0 correct]."
  },
  {
   "h": "h1",
   "q": "Het onderscheidingsvermogen (power) van een toets wordt gedefinieerd als 1 min bèta. Wat drukt de power precies uit?",
   "o": [
    "De kans dat H0 aanvaard wordt terwijl de alternatieve hypothese correct is",
    "De kans dat H0 verworpen wordt terwijl de nulhypothese eigenlijk correct is",
    "De kans dat H0 verworpen wordt terwijl de alternatieve hypothese ook echt correct is",
    "De kans op een fout van de tweede soort"
   ],
   "a": 2,
   "u": "Power (1 min bèta) is de kans dat H0 verworpen wordt wanneer de alternatieve hypothese ook echt correct is, dus P[H0 verwerpen / Ha correct]. Het meet hoe gevoelig de toets is om een verschil te detecteren."
  },
  {
   "h": "h1",
   "q": "Een z-toets levert een significant resultaat op waarbij H0 verworpen wordt. Wat mag men op basis daarvan concluderen?",
   "o": [
    "De nulhypothese is door de data definitief weerlegd, zodat verder onderzoek naar dit effect niet meer nodig is",
    "Het is zeker bewezen dat de alternatieve hypothese waar is, zonder enig risico",
    "Het steekproefgemiddelde is zonder twijfel gelijk aan het populatiegemiddelde",
    "Er is voldoende bewijs voor Ha, maar er blijft een risico dat toevallig een uitzonderlijke steekproef werd getrokken"
   ],
   "a": 3,
   "u": "Een significant resultaat geeft voldoende bewijs voor Ha, maar het blijft mogelijk dat toevallig een uitzonderlijke steekproef getrokken werd. Bij het verwerpen neemt men een risico gelijk aan alfa om een verkeerde beslissing te nemen."
  },
  {
   "h": "h2",
   "q": "Een onderzoeker heeft 1 steekproef en wil het gemiddelde vergelijken met een bekende referentiewaarde. De populatiestandaardafwijking sigma is onbekend. Welke toets is aangewezen?",
   "o": [
    "gepaarde t-test",
    "z-test",
    "one sample t-test",
    "ongepaarde t-test"
   ],
   "a": 2,
   "u": "Bij 1 steekproef waarvan het gemiddelde met een vaste waarde vergeleken wordt en sigma onbekend is, gebruik je de one sample t-test met s als schatter voor sigma."
  },
  {
   "h": "h2",
   "q": "Wat is het cruciale verschil tussen de z-test en de t-test wat betreft de veronderstelde kennis over de populatie?",
   "o": [
    "De z-test werkt enkel met ratiodata en de t-test met ordinale data",
    "De z-test heeft vrijheidsgraden en de t-test niet",
    "Bij de z-test is mu bekend en bij de t-test niet",
    "Bij de z-test is sigma bekend en bij de t-test onbekend"
   ],
   "a": 3,
   "u": "Bij de z-test is sigma bekend, bij de t-test is sigma onbekend en wordt geschat met s. In beide gevallen is mu onbekend en wordt geschat met het steekproefgemiddelde."
  },
  {
   "h": "h2",
   "q": "Bij de one sample t-test hoort een specifieke t-verdeling. Waarvan hangt het aantal vrijheidsgraden af?",
   "o": [
    "Van het gekozen significantieniveau alfa",
    "Van de steekproefgrootte, namelijk n minus 1",
    "Van het aantal behandelingen in het design",
    "Van de bekende waarde van sigma"
   ],
   "a": 1,
   "u": "De t-toetsingsgrootheid heeft n minus 1 vrijheidsgraden, dus voor elke n bestaat er een andere t-verdeling."
  },
  {
   "h": "h2",
   "q": "In een design met gepaarde data wil je het verschil in responsen op twee behandelingen nagaan. Hoe pakt de gepaarde t-test dit conceptueel aan?",
   "o": [
    "Ze gebruikt de grootste van de twee steekproeven als referentie",
    "Ze telt de scores van beide metingen per persoon op en toetst die somscores tegen een verwacht totaal",
    "Ze berekent per paar het verschil en past daarop een 1-steekproef t-procedure toe",
    "Ze vergelijkt de twee groepsgemiddelden rechtstreeks met elkaar"
   ],
   "a": 2,
   "u": "Bij gepaarde data wordt per paar i het verschil x_i1 min x_i2 berekend, en op die verschilscores wordt een 1-steekproef t-procedure toegepast."
  },
  {
   "h": "h2",
   "q": "Een klas van 30 kinderen legt eerst een toets af en na een extra les nogmaals dezelfde toets. Je wil weten of de score verbeterde. Welke toets is aangewezen?",
   "o": [
    "Gepaarde t-test",
    "one sample t-test",
    "z-test",
    "Ongepaarde t-test"
   ],
   "a": 0,
   "u": "Dezelfde steekproef wordt twee keer gemeten (voor en na), dus de metingen zijn gepaard. Daarom is de gepaarde t-test de aangewezen toets."
  },
  {
   "h": "h2",
   "q": "Twee assistenten begeleiden elk hun eigen, onafhankelijke groep studenten. Je wil nagaan of de ene assistent gemiddeld meer studenten begeleidt. Welke toets past hier?",
   "o": [
    "z-test",
    "one sample t-test",
    "Gepaarde t-test",
    "Ongepaarde t-test"
   ],
   "a": 3,
   "u": "Het gaat om twee onafhankelijke (ongepaarde) steekproeven waarvan de gemiddelden vergeleken worden, dus de ongepaarde t-test is aangewezen."
  },
  {
   "h": "h2",
   "q": "Wat is de nulhypothese bij een one sample t-test?",
   "o": [
    "sigma is gelijk aan s",
    "mu is groter dan mu0",
    "mu is gelijk aan mu0",
    "mu is verschillend van mu0"
   ],
   "a": 2,
   "u": "De nulhypothese stelt dat het populatiegemiddelde gelijk is aan de referentiewaarde: H0: mu = mu0. De alternatieve hypothese kan dan groter dan, kleiner dan of verschillend van zijn."
  },
  {
   "h": "h2",
   "q": "Welke voorwaarde moet vervuld zijn opdat een one sample t-test toepasbaar is?",
   "o": [
    "Er moeten precies twee onafhankelijke steekproeven zijn",
    "n moet minstens 30 zijn of de data moet normaal verdeeld zijn",
    "De data moet minstens ordinaal zijn en de groepen gepaard",
    "Sigma moet bekend zijn"
   ],
   "a": 1,
   "u": "De t-test vereist dat n groter of gelijk aan 30 is, of dat de data normaal verdeeld is, zodat de toetsingsgrootheid een t-verdeling volgt."
  },
  {
   "h": "h2",
   "q": "Aan welke voorwaarde over normaliteit moet voldaan zijn bij een gepaarde t-test wanneer n kleiner is dan 30?",
   "o": [
    "De verschilscores moeten normaal verdeeld zijn",
    "Enkel de eerste meting moet normaal verdeeld zijn",
    "Beide oorspronkelijke metingen moeten apart normaal verdeeld zijn",
    "Er is geen enkele normaliteitsvoorwaarde nodig"
   ],
   "a": 0,
   "u": "Bij de gepaarde t-test geldt dat n groter of gelijk aan 30 moet zijn of dat de verschilscores normaal verdeeld zijn, want de toets werkt op die verschilscores."
  },
  {
   "h": "h2",
   "q": "Waarin verschilt de normaliteitsvoorwaarde van de ongepaarde t-test van die van de gepaarde t-test wanneer de steekproeven klein zijn?",
   "o": [
    "Bij de ongepaarde t-test moeten enkel de verschilscores normaal zijn",
    "Bij de ongepaarde t-test moeten beide steekproeven elk uit een normaal verdeelde populatie komen",
    "Bij de ongepaarde t-test volstaat het dat een van beide steekproeven normaal is",
    "Bij de ongepaarde t-test is normaliteit niet vereist, omdat het verschil tussen twee gemiddelden altijd normaal verdeeld is"
   ],
   "a": 1,
   "u": "De ongepaarde t-test vereist dat n1 en n2 elk minstens 30 zijn, of dat zowel steekproef 1 als steekproef 2 uit een normaal verdeelde populatie komt."
  },
  {
   "h": "h2",
   "q": "Je vergelijkt de geobserveerde overschrijdingskans p met het significantieniveau alfa. Wanneer verwerp je de nulhypothese?",
   "o": [
    "Wanneer p kleiner is dan alfa",
    "Wanneer p groter is dan 0.25",
    "Wanneer p groter is dan alfa",
    "Wanneer p gelijk is aan alfa"
   ],
   "a": 0,
   "u": "Als p kleiner is dan alfa, is er voldoende bewijs tegen H0 en wordt H0 verworpen. Is p groter dan alfa, dan wordt H0 aanvaard."
  },
  {
   "h": "h3",
   "q": "Een onderzoeker heeft 1 steekproef van 500 aardappelen en registreert per aardappel of die gekneusd is of niet. De vraag is of de proportie gekneusde aardappelen groter is dan 8%. Welke toets is hier het meest aangewezen?",
   "o": [
    "One sample t-test",
    "One sample proportietest",
    "Wilcoxon rangsomtest",
    "Two samples proportietest"
   ],
   "a": 1,
   "u": "Er is 1 steekproef en de variabele is nominaal (gekneusd of niet). Dat wijst op de one sample proportietest."
  },
  {
   "h": "h3",
   "q": "Wat is de voorwaarde die vervuld moet zijn om een one sample proportietest te mogen gebruiken?",
   "o": [
    "Het aantal successen #p is minstens 10 en het aantal mislukkingen #q is minstens 10",
    "De data moeten op ordinaal niveau gemeten zijn",
    "De steekproef moet minstens 30 observaties bevatten",
    "De verschilscores tussen de twee metingen moeten bij benadering normaal verdeeld zijn"
   ],
   "a": 0,
   "u": "De one sample proportietest vereist dat #p groter of gelijk is aan 10 en #q groter of gelijk is aan 10, zodat de normale benadering geldig is."
  },
  {
   "h": "h3",
   "q": "Onderzoekers vergelijken twee lagere scholen op het aantal kinderen dat zonder ontbijt naar school komt. Het gaat om 2 ongepaarde steekproeven en de variabele is nominaal (ontbeten of niet). Welke toets past hierbij?",
   "o": [
    "Wilcoxon rangtekentest",
    "Two samples proportietest",
    "One sample proportietest",
    "Gepaarde t-test"
   ],
   "a": 1,
   "u": "Twee ongepaarde steekproeven met een nominale variabele leiden tot de two samples proportietest."
  },
  {
   "h": "h3",
   "q": "Bij een significantietoets over een proportie geldt: de p-waarde is 0.1251 en het significantieniveau is alfa = 0.02. Wat is de correcte beslissing?",
   "o": [
    "De nulhypothese verwerpen omdat p groter is dan alfa",
    "Geen beslissing mogelijk zonder de z-waarde",
    "De nulhypothese aanvaarden omdat p groter is dan alfa",
    "De nulhypothese verwerpen omdat p kleiner is dan alfa"
   ],
   "a": 2,
   "u": "Wanneer de p-waarde groter is dan alfa, is er onvoldoende bewijs tegen H0 en wordt de nulhypothese aanvaard."
  },
  {
   "h": "h3",
   "q": "In welke situatie is de Wilcoxon rangsomtest de aangewezen toets?",
   "o": [
    "Bij 2 gepaarde steekproeven op ordinaal niveau",
    "Bij 1 steekproef met een nominale variabele",
    "Bij 2 gepaarde steekproeven op interval niveau die aan de t-test voorwaarden voldoen",
    "Bij 2 ongepaarde steekproeven op ordinaal niveau"
   ],
   "a": 3,
   "u": "De Wilcoxon rangsomtest wordt gebruikt bij 2 ongepaarde steekproeven op ordinaal niveau, of bij interval- of ratiodata die niet aan de voorwaarden van de ongepaarde t-test voldoen."
  },
  {
   "h": "h3",
   "q": "Een onderzoeker heeft 2 gepaarde steekproeven op ratio niveau (hartslag voor en na een filmpje), maar de verschilscores zijn niet normaal verdeeld en n is kleiner dan 30. Welke toets is dan het meest aangewezen?",
   "o": [
    "Wilcoxon rangtekentest",
    "Two samples proportietest",
    "Wilcoxon rangsomtest",
    "Gepaarde t-test"
   ],
   "a": 0,
   "u": "Bij 2 gepaarde steekproeven waarvan de verschilscores niet normaal verdeeld zijn en n klein is, wijkt men van de gepaarde t-test af naar de Wilcoxon rangtekentest."
  },
  {
   "h": "h3",
   "q": "Hoe verschillen de Wilcoxon rangsomtest en de Wilcoxon rangtekentest van elkaar qua onderzoeksdesign?",
   "o": [
    "De rangsomtest is voor nominale data, de rangtekentest voor ordinale data",
    "De rangsomtest is voor gepaarde steekproeven, de rangtekentest voor ongepaarde steekproeven",
    "De rangsomtest is voor ongepaarde steekproeven, de rangtekentest voor gepaarde steekproeven",
    "De rangsomtest gebruikt 1 steekproef, de rangtekentest 2 steekproeven"
   ],
   "a": 2,
   "u": "De Wilcoxon rangsomtest hoort bij 2 ongepaarde steekproeven, terwijl de Wilcoxon rangtekentest bij 2 gepaarde steekproeven (tweemaal gemeten) hoort."
  },
  {
   "h": "h3",
   "q": "Bij de Wilcoxon rangtekentest wordt de toetsingsgrootheid V bepaald als het minimum van de som van de positieve en de som van de negatieve rangen. Hoe worden paren met een verschilscore D = 0 behandeld?",
   "o": [
    "Ze worden niet gebruikt, waardoor n daalt",
    "Ze krijgen automatisch de laagste rang",
    "Ze bepalen de mediaan van de verschilscores",
    "Ze worden dubbel geteld"
   ],
   "a": 0,
   "u": "Paren met D = 0 worden niet meegenomen in de toets, zodat de effectieve steekproefgrootte n daalt (bijvoorbeeld van 16 naar 15)."
  },
  {
   "h": "h3",
   "q": "Bij een tweezijdige proportietoets met een betrouwbaarheidsinterval van 95% controleert men of de hypothesewaarde p0 = 0 binnen het interval ligt. Wat betekent het als p0 binnen het BI valt?",
   "o": [
    "De steekproef is te klein",
    "De nulhypothese wordt verworpen",
    "De nulhypothese wordt aanvaard",
    "De toets is niet significant op het 90% niveau"
   ],
   "a": 2,
   "u": "Als de veronderstelde waarde p0 binnen het betrouwbaarheidsinterval ligt, is er onvoldoende bewijs tegen H0 en wordt de nulhypothese aanvaard."
  },
  {
   "h": "h3",
   "q": "Waarmee komt een tweezijdig betrouwbaarheidsinterval van 95% overeen wat betreft het significantieniveau?",
   "o": [
    "Met een tweezijdige alfa van 2.5%",
    "Met een tweezijdige alfa van 10%",
    "Met een eenzijdige alfa van 5%, dus samen 10% verdeeld over beide staarten",
    "Met een tweezijdige alfa van 5% of een eenzijdige alfa van 2.5%"
   ],
   "a": 3,
   "u": "Een tweezijdig BI van 95% komt overeen met een tweezijdige alfa van 5% of, equivalent, met een eenzijdige alfa van 2.5%."
  },
  {
   "h": "h4",
   "q": "Een onderzoeker wil nagaan of er een significant verband bestaat tussen twee variabelen, waarvan er minstens een op nominaal niveau gemeten wordt. Welke toets is hiervoor het meest aangewezen?",
   "o": [
    "Chi-kwadraat afhankelijkheidstoets",
    "Chi-kwadraat toets voor een normale verdeling",
    "Chi-kwadraat verdelingstoets",
    "Kolmogorov-Smirnov test"
   ],
   "a": 0,
   "u": "De chi-kwadraat afhankelijkheidstoets gaat na of er een significant verband bestaat tussen twee variabelen waarbij minstens een variabele op nominaal niveau gemeten wordt."
  },
  {
   "h": "h4",
   "q": "Men wil nagaan of de waargenomen kleurverdeling van rozen, gemeten op nominaal niveau, significant afwijkt van een op voorhand vooropgestelde verdeling van 60% rood, 25% wit en 15% roze. Welke toets past hier?",
   "o": [
    "Chi-kwadraat afhankelijkheidstoets met continuiteitscorrectie",
    "Kolmogorov-Smirnov test",
    "Chi-kwadraat verdelingstoets",
    "Chi-kwadraat afhankelijkheidstoets"
   ],
   "a": 2,
   "u": "De chi-kwadraat verdelingstoets gaat na of de verdeling van een op nominaal niveau gemeten variabele significant afwijkt van een theoretische verdeling, zoals hier de opgegeven percentages."
  },
  {
   "h": "h4",
   "q": "Bij een chi-kwadraat afhankelijkheidstoets luidt de nulhypothese dat de twee variabelen stochastisch onafhankelijk zijn. Wat stelt de alternatieve hypothese dan?",
   "o": [
    "De twee variabelen zijn normaal verdeeld",
    "De twee variabelen zijn stochastisch afhankelijk",
    "De verwachte frequenties zijn allemaal groter dan 5",
    "De verdeling wijkt niet af van de referentieverdeling"
   ],
   "a": 1,
   "u": "Bij de chi-kwadraat afhankelijkheidstoets stelt H0 dat de variabelen stochastisch onafhankelijk zijn en HA dat ze stochastisch afhankelijk zijn."
  },
  {
   "h": "h4",
   "q": "Welke voorwaarde geldt voor de verwachte frequenties bij een chi-kwadraat toets met meer dan 1 vrijheidsgraad?",
   "o": [
    "Niet meer dan 20% van de verwachte frequenties mag kleiner zijn dan 5",
    "Alle waargenomen frequenties moeten normaal verdeeld zijn",
    "De steekproefomvang moet minstens 35 waarnemingen per cel van de tabel bedragen",
    "Elke verwachte frequentie moet groter of gelijk zijn aan 5"
   ],
   "a": 0,
   "u": "Zijn er meer dan 1 vrijheidsgraden, dan mag hooguit een vijfde (20%) van de verwachte frequenties onder 5 liggen. Alleen bij df gelijk aan 1 is vereist dat alle verwachte celfrequenties minstens 5 bedragen."
  },
  {
   "h": "h4",
   "q": "Bij een chi-kwadraat toets met df gelijk aan 1 geldt een strengere eis dan bij meer vrijheidsgraden. Welke?",
   "o": [
    "Er mogen geen waargenomen frequenties gelijk zijn aan nul",
    "Elke verwachte celfrequentie moet groter of gelijk zijn aan 5",
    "De steekproef moet minstens 35 waarnemingen bevatten",
    "Niet meer dan 20% van de verwachte frequenties mag kleiner zijn dan 5"
   ],
   "a": 1,
   "u": "Wanneer df gelijk is aan 1 volstaat de 20%-regel niet: dan moet elke verwachte celfrequentie groter of gelijk aan 5 zijn."
  },
  {
   "h": "h4",
   "q": "Naast de eis over frequenties kleiner dan 5, geldt er bij zowel de chi-kwadraat afhankelijkheidstoets als de verdelingstoets nog een tweede voorwaarde over de verwachte frequenties. Welke?",
   "o": [
    "Elke verwachte frequentie moet gelijk zijn aan de waargenomen frequentie",
    "De verwachte frequenties moeten uniform verdeeld zijn",
    "De som van de verwachte frequenties moet kleiner zijn dan N",
    "Geen enkele verwachte frequentie mag gelijk zijn aan nul"
   ],
   "a": 3,
   "u": "Een tweede voorwaarde bij beide chi-kwadraat toetsen is dat geen enkele verwachte frequentie gelijk mag zijn aan nul."
  },
  {
   "h": "h4",
   "q": "Men wil nagaan of de verdeling van een variabele die minstens op ordinaal niveau gemeten wordt significant afwijkt van een theoretische verdeling, bijvoorbeeld of dobbelsteenworpen uit een uniforme verdeling komen. Welke toets is hier aangewezen?",
   "o": [
    "Chi-kwadraat verdelingstoets",
    "Chi-kwadraat toets zonder continuiteitscorrectie",
    "Chi-kwadraat afhankelijkheidstoets",
    "Kolmogorov-Smirnov test"
   ],
   "a": 3,
   "u": "De Kolmogorov-Smirnov test gaat na of de verdeling van een minstens ordinaal gemeten variabele significant afwijkt van een theoretische verdeling, zoals een uniforme of normale verdeling."
  },
  {
   "h": "h4",
   "q": "Bij de Kolmogorov-Smirnov test besluit men op basis van het maximale absolute verschil tussen de cumulatieve verdelingen. In een analyse van dobbelsteenworpen blijkt de kritieke waarde groter dan dit maximale verschil, zodat H0 aanvaard wordt. Hoe interpreteer je dit resultaat?",
   "o": [
    "De voorwaarde n groter of gelijk aan 35 is niet voldaan",
    "Er is onvoldoende bewijs om te stellen dat de dobbelsteen niet zuiver is",
    "De waarnemingen wijken significant af van de uniforme verdeling",
    "Er is voldoende bewijs dat de dobbelsteen niet zuiver is"
   ],
   "a": 1,
   "u": "Wanneer H0 aanvaard wordt, is er onvoldoende bewijs om te stellen dat de dobbelsteen niet zuiver is; de waargenomen verdeling wijkt niet meer af dan verwacht bij random steekproeven uit de referentieverdeling."
  },
  {
   "h": "h4",
   "q": "Welke voorwaarde qua steekproefomvang geldt bij het toepassen van de Kolmogorov-Smirnov test?",
   "sleutel": "de631c09",
   "o": [
    "De steekproef moet minstens 35 waarnemingen bevatten",
    "Elke verwachte celfrequentie moet groter of gelijk aan 5 zijn",
    "Er zijn minstens twee variabelen op nominaal niveau nodig",
    "Niet meer dan 20% van de verwachte frequenties mag kleiner zijn dan 5"
   ],
   "a": 0,
   "u": "Bij de Kolmogorov-Smirnov test geldt als voorwaarde dat de steekproefomvang minstens 35 bedraagt (n groter of gelijk aan 35)."
  },
  {
   "h": "h4",
   "q": "Op welk meetniveau moet de variabele minstens gemeten zijn om een chi-kwadraat verdelingstoets zinvol toe te passen?",
   "o": [
    "Normaal verdeeld op continue schaal",
    "Nominaal niveau",
    "Ordinaal niveau",
    "Interval- of rationiveau"
   ],
   "a": 1,
   "u": "De chi-kwadraat verdelingstoets gaat na of de verdeling van een op nominaal niveau gemeten variabele significant afwijkt van een theoretische verdeling."
  },
  {
   "h": "h5",
   "q": "In de context van regressie-analyse (inferentie) wordt de regressielijn die je uit een steekproef berekent gebruikt als:",
   "o": [
    "een louter beschrijvende samenvatting van precies die steekproefpunten, zonder betekenis daarbuiten",
    "een schatter van de 'werkelijke' regressielijn voor de populatie",
    "een exacte weergave die identiek is aan de populatieregressielijn",
    "een toets die enkel het meetniveau van de variabelen controleert"
   ],
   "a": 1,
   "u": "Bij regressie-analyse (inferentie) gebruik je een steekproef om populatiewaarden te schatten. De berekende regressielijn dient als schatter van de werkelijke regressielijn voor de populatie."
  },
  {
   "h": "h5",
   "q": "Wat is het onderscheid tussen 'regressie als beschrijving' en 'regressie-analyse'?",
   "o": [
    "Regressie als beschrijving is inferentieel, regressie-analyse is louter beschrijvend",
    "Regressie-analyse vereist geen steekproef, beschrijvende regressie wel",
    "Beide benaderingen leveren dezelfde besluiten op, omdat de helling in de steekproef zonder verdere toetsing als de populatiehelling mag gelden",
    "Bij regressie als beschrijving geldt steekproef gelijk aan populatie, terwijl regressie-analyse via inferentie populatiewaarden schat"
   ],
   "a": 3,
   "u": "De regressierechte als beschrijving vat een waargenomen lineair verband samen waarbij steekproef gelijk is aan populatie. Regressie-analyse is inferentieel: een steekproef wordt gebruikt om populatiewaarden te schatten."
  },
  {
   "h": "h5",
   "q": "Bij de toets over de helling in enkelvoudige lineaire regressie luidt de nulhypothese doorgaans:",
   "o": [
    "de helling β1 is verschillend van 0",
    "de determinatiecoëfficiënt r² is gelijk aan 1",
    "de helling β1 is gelijk aan 0",
    "het intercept β0 is gelijk aan 0"
   ],
   "a": 2,
   "u": "In de brontekst wordt de toets gesteld als H0: β1 = 0 tegenover HA: β1 ≠ 0. De nulhypothese stelt dus dat er geen lineair verband (helling nul) is in de populatie."
  },
  {
   "h": "h5",
   "q": "Wat drukt de determinatiecoëfficiënt (r²) uit in een regressiemodel?",
   "o": [
    "het aantal uitschieters dat je moet verwijderen voordat de regressielijn betrouwbaar wordt",
    "de steilheid van de regressielijn in oorspronkelijke eenheden",
    "de kans dat de nulhypothese over de helling waar is",
    "de proportie waarmee de voorspellingsfouten van y verminderen wanneer x gekend is"
   ],
   "a": 3,
   "u": "Volgens de brontekst is r² de proportie minder fouten bij de voorspelling van y indien x gekend is. Het geeft dus aan hoeveel de voorspelling verbetert door x mee te nemen."
  },
  {
   "h": "h5",
   "q": "Wat is volgens de brontekst een reden waarom een regressie-analyse ongeldig kan worden?",
   "o": [
    "een determinatiecoëfficiënt hoger dan 0",
    "uitschieters en invloedrijke waarnemingen",
    "een te groot aantal waarnemingen in de steekproef",
    "het gebruik van een steekproef in plaats van de volledige populatie"
   ],
   "a": 1,
   "u": "De opmerking in de brontekst stelt uitdrukkelijk dat uitschieters en invloedrijke waarnemingen de regressie ongeldig kunnen maken."
  },
  {
   "h": "h5",
   "q": "Welk verband bestaat er tussen de F-toets en de t-toets bij enkelvoudige lineaire regressie?",
   "o": [
    "F is gelijk aan t², zodat beide tot dezelfde conclusie leiden",
    "de t-waarde is gelijk aan het kwadraat van de F-waarde",
    "F en t toetsen volledig verschillende hypothesen die niets met elkaar te maken hebben",
    "de F-toets kan enkel gebruikt worden als r² gelijk is aan 0"
   ],
   "a": 0,
   "u": "De brontekst vermeldt bij de F-toets het weetje F = t². Bij enkelvoudige lineaire regressie leiden de F-toets en de t-toets over de helling daardoor tot dezelfde conclusie."
  },
  {
   "h": "h6",
   "q": "Je onderzoekt het verband tussen twee variabelen die beide op ratio-niveau gemeten zijn en waarvan de voorwaarden voldaan zijn. Welke toets is het meest aangewezen?",
   "o": [
    "Pearson's correlatietest",
    "Spearman's rangcorrelatietest",
    "ANOVA",
    "Kendall's tau"
   ],
   "a": 0,
   "u": "Bij een verband tussen twee variabelen op ratio-niveau (of interval) is Pearson's correlatiecoefficient de aangewezen toets. In het voorbeeld waren zowel het aantal GSM-masten als het aantal kankerpatienten op ratio-niveau gemeten."
  },
  {
   "h": "h6",
   "q": "Onder welke voorwaarde mag je Pearson's correlatietest toepassen?",
   "o": [
    "De data zijn bivariaat normaal verdeeld of n is groter dan 25",
    "Beide variabelen moeten ordinaal gemeten zijn",
    "De twee groepen moeten gepaard zijn en even veel waarnemingen bevatten",
    "De steekproefomvang moet minstens 10 bedragen"
   ],
   "a": 0,
   "u": "De voorwaarde voor Pearson is dat de variabelen bivariaat normaal verdeeld zijn, of dat n groter is dan 25. De voorwaarde n groter of gelijk aan 10 hoort daarentegen bij de rangcorrelatietesten."
  },
  {
   "h": "h6",
   "q": "Twee variabelen zijn beide op ordinale schaal gemeten en je wil hun samenhang toetsen. Welke toets past hierbij?",
   "o": [
    "Een ANOVA op de gemiddelde rangscores van beide variabelen",
    "Pearson's correlatietest",
    "Een rangcorrelatietest zoals Spearman of Kendall",
    "Een gepaarde t-toets"
   ],
   "a": 2,
   "u": "Bij ordinaal gemeten variabelen gebruik je een rangcorrelatiecoefficient, namelijk Spearman of Kendall. Pearson vereist minstens interval- of ratio-niveau."
  },
  {
   "h": "h6",
   "q": "Wat is de nulhypothese bij Pearson's correlatietest?",
   "o": [
    "tau is gelijk aan 0",
    "alle groepsgemiddelden zijn gelijk",
    "r is verschillend van 0",
    "r is gelijk aan 0"
   ],
   "a": 3,
   "u": "Bij Pearson luidt de nulhypothese H0: r = 0, wat betekent dat er geen lineair verband is. De alternatieve hypothese is HA: r is verschillend van 0."
  },
  {
   "h": "h6",
   "q": "Welke voorwaarde geldt voor de rangcorrelatietesten Spearman en Kendall?",
   "o": [
    "De data zijn bivariaat normaal verdeeld",
    "n is groter dan 25",
    "De variabelen moeten op ratio-niveau gemeten zijn",
    "n is groter of gelijk aan 10"
   ],
   "a": 3,
   "u": "Zowel Spearman als Kendall vereisen een steekproefomvang van minstens 10 (n groter of gelijk aan 10). In de voorbeeldoefeningen was n gelijk aan 10, dus de voorwaarde was voldaan."
  },
  {
   "h": "h6",
   "q": "Bij welk onderzoeksdesign is ANOVA de aangewezen toets?",
   "o": [
    "Bij het toetsen van een lineair verband tussen twee ratio-variabelen",
    "Bij het vergelijken van twee gepaarde metingen bij dezelfde proefpersonen op een ratio-variabele",
    "Bij het vergelijken van drie of meer ongepaarde steekproeven op een ratio-variabele",
    "Bij een verband tussen twee ordinale variabelen"
   ],
   "a": 2,
   "u": "ANOVA gebruik je bij drie of meer ongepaarde steekproeven, oftewel een categorische variabele met meerdere groepen, terwijl de uitkomstvariabele op ratio-niveau gemeten is. In het voorbeeld waren er 3 ongepaarde groepen (onderwijsvormen)."
  },
  {
   "h": "h6",
   "q": "Hoe luidt de nulhypothese bij een ANOVA?",
   "o": [
    "Er is geen verschil tussen de gemiddelden van de groepen",
    "Er is minstens 1 gemiddelde dat verschilt van de andere gemiddelden",
    "tau is gelijk aan 0",
    "De correlatie tussen de groepen is 0"
   ],
   "a": 0,
   "u": "Bij ANOVA stelt H0 dat er geen verschil is tussen de groepsgemiddelden. De alternatieve hypothese HA stelt dat er minstens 1 gemiddelde is dat verschilt van de andere."
  },
  {
   "h": "h6",
   "q": "Een Spearman-toets levert een significante, hoge positieve rangcorrelatie op (p kleiner dan alfa). Hoe interpreteer je dit resultaat?",
   "o": [
    "Er is geen verband tussen de twee variabelen",
    "De groepsgemiddelden verschillen significant",
    "Er is een significant sterk positief verband tussen de twee variabelen",
    "De data zijn niet normaal verdeeld, wat het gevonden verband onbetrouwbaar maakt"
   ],
   "a": 2,
   "u": "Een significante, hoge positieve rs betekent dat er voldoende bewijs is voor een sterk positief verband tussen de twee ordinale variabelen."
  },
  {
   "h": "h6",
   "q": "Bij de ANOVA-conclusie blijkt de kritieke F-waarde groter dan de geobserveerde F-waarde. Wat is de gepaste beslissing?",
   "o": [
    "De toets is ongeldig omdat de vrijheidsgraden niet kloppen",
    "H0 aanvaarden: onvoldoende bewijs voor een verschil tussen de gemiddelden",
    "H0 verwerpen: er is een significant verschil tussen de gemiddelden",
    "Er is een sterk positief verband tussen de variabelen"
   ],
   "a": 1,
   "u": "Wanneer de kritieke waarde groter is dan de geobserveerde F-waarde, wordt H0 aanvaard. Er is dan onvoldoende bewijs voor een significant verschil tussen de groepsgemiddelden."
  },
  {
   "h": "h6",
   "q": "Volgens de beslissingsregel: wanneer verwerp je de nulhypothese op basis van de p-waarde bij een significantieniveau alfa van 5 procent?",
   "o": [
    "Wanneer de correlatie precies 0 is",
    "Wanneer de toetsingsgrootheid gelijk is aan 0",
    "Wanneer de p-waarde kleiner is dan 0.05",
    "Wanneer de p-waarde groter is dan 0.05"
   ],
   "a": 2,
   "u": "Je verwerpt H0 wanneer de p-waarde kleiner is dan alfa (0.05). In de voorbeelden leidde bijvoorbeeld p kleiner dan 0.04 en p kleiner dan 0.001 telkens tot het verwerpen van H0."
  },
  {
   "h": "h2",
   "q": "Bij een ongepaarde t-toets in SPSS geeft Levene's test voor gelijke varianties p = .012. Welke rij van de t-toetsoutput gebruik je dan?",
   "o": [
    "De bovenste rij, \"Equal variances assumed\", want H0 van Levene wordt aanvaard",
    "De onderste rij, \"Equal variances not assumed\", want de varianties verschillen",
    "De bovenste rij, want Levene's test is enkel relevant bij gepaarde data",
    "Geen van beide rijen; je moet dan altijd overschakelen op een ANOVA"
   ],
   "a": 1,
   "u": "Bij Levene's test is H0 dat de varianties gelijk zijn. Met p < 0.05 verwerp je H0, dus gebruik je de onderste rij \"Equal variances not assumed\"."
  },
  {
   "h": "h2",
   "q": "Je toetst eenzijdig HA: µ < 36 met een one sample t-toets. SPSS geeft een tweezijdige p-waarde, maar het steekproefgemiddelde is 38. Hoe bekom je de juiste eenzijdige p-waarde?",
   "o": [
    "De tweezijdige p-waarde uit de output gewoon delen door 2",
    "De tweezijdige p-waarde vergelijken met alfa maal 2",
    "De eenzijdige p-waarde berekenen als 1 min (tweezijdige p-waarde gedeeld door 2)",
    "De toets herhalen met een tweezijdige alternatieve hypothese"
   ],
   "a": 2,
   "u": "SPSS geeft een tweezijdige p-waarde. Het gemiddelde 38 ligt niet in de richting van HA (µ < 36), dus de eenzijdige p-waarde is 1 - p/2. Gewoon delen door 2 mag alleen als het gemiddelde in de richting van HA ligt."
  },
  {
   "h": "h3",
   "q": "Een eenzijdige Wilcoxon rangsomtest geeft in SPSS \"Asymp. Sig. (2-tailed)\" = 0.107. Wat is de juiste beslissing bij alfa = 0.05?",
   "o": [
    "p = 0.054 > 0.05, dus H0 niet verwerpen",
    "p = 0.107 > 0.05, dus H0 niet verwerpen zonder verdere aanpassing",
    "p = 1 - 0.107 = 0.893, dus H0 niet verwerpen",
    "p = 0.054 < 0.10, dus H0 verwerpen"
   ],
   "a": 0,
   "u": "SPSS geeft een tweezijdige p-waarde. Bij een eenzijdige toets deel je die door 2: 0.107/2 = 0.054, wat groter is dan 0.05, dus H0 niet verwerpen."
  },
  {
   "h": "h3",
   "q": "In de Ranks-tabel van een Wilcoxon rangtekentest met het paar (voor vakantie, na vakantie) staat \"Negative Ranks = 41\". Wat betekent dit?",
   "o": [
    "41 personen scoorden even goed voor als na de vakantie",
    "41 personen hadden voor hun vakantie een grotere score dan erna",
    "41 personen hadden na hun vakantie een grotere score dan ervoor",
    "41 personen werden uitgesloten omdat hun verschilscore negatief was"
   ],
   "a": 1,
   "u": "Negative Ranks zijn de personen bij wie de score na de vakantie lager lag dan ervoor. Dus 41 personen hadden voor hun vakantie een grotere score dan erna. Positive Ranks is het omgekeerde en Ties zijn gelijke scores; ook deze aantallen moet je rapporteren."
  },
  {
   "h": "h3",
   "q": "Een onderzoeker wil met een one sample proportietest nagaan of vrouwen een significante meerderheid vormen. Welke alternatieve hypothese hoort daarbij?",
   "o": [
    "HA: p > 0.5",
    "HA: p ≠ 0.5",
    "HA: p < 0.5",
    "HA: p = 0.5"
   ],
   "a": 0,
   "u": "Een meerderheid betekent een proportie groter dan de helft. Dat is een eenzijdige toets met HA: p > 0.5."
  },
  {
   "h": "h7",
   "q": "Een meervoudige regressie met sport, alcohol en fastfood als voorspellers van lichaamsgewicht geeft R² = 0.153. Hoe interpreteer je dit?",
   "o": [
    "Het lichaamsgewicht stijgt met 0.153 kg per eenheid van elke voorspeller",
    "De kans dat het model fout is, bedraagt 15.3%",
    "De drie voorspellers verklaren samen 15.3% van de variantie in lichaamsgewicht",
    "15.3% van de studenten heeft een afwijkend lichaamsgewicht"
   ],
   "a": 2,
   "u": "R² is de proportie verklaarde variantie door het model. Hier verklaren de gekozen variabelen samen 15.3% van de variantie in gewicht."
  },
  {
   "h": "h7",
   "q": "In een meervoudige regressie is psport < .001, palcohol = .134 en pfastfood < .001. Hoe optimaliseer je het model?",
   "o": [
    "Je verwijdert sport, want die heeft een negatieve b-waarde",
    "Je verwijdert fastfood, want die heeft de grootste b-waarde",
    "Je houdt alle drie de voorspellers, want R² daalt bij elke verwijdering",
    "Je verwijdert alcohol, want die draagt niet significant bij"
   ],
   "a": 3,
   "u": "Variabelen die niet significant bijdragen, haal je eruit, te beginnen met de grootste p-waarde. Daarna kijk je opnieuw of de andere voorspellers significant blijven."
  },
  {
   "h": "h5",
   "q": "Je controleert de normaliteitsvoorwaarde van een lineaire regressie met een Shapiro-Wilk test op de gestandaardiseerde residuen: W = 0.974, df = 199, p < 0.001. Wat besluit je?",
   "o": [
    "De residuen zijn normaal verdeeld, want W ligt dicht bij 1",
    "De residuen zijn niet normaal verdeeld, dus de voorwaarde is geschonden en je stopt",
    "De voorwaarde is voldaan, want bij n > 30 hoef je normaliteit niet na te gaan",
    "Je moet de verklarende variabele hercoderen naar een ordinale schaal"
   ],
   "a": 1,
   "u": "Bij Shapiro-Wilk betekent p < 0.05 dat de residuen niet normaal verdeeld zijn. De voorwaarde van de regressie is dan geschonden en de oefening zou je moeten stoppen."
  },
  {
   "h": "h6",
   "q": "Bij een one-way ANOVA zijn de standaardafwijkingen van de groepen 2, 2,5 en 3. Is volgens de vuistregel voldaan aan homoscedasticiteit?",
   "o": [
    "Ja, want 3/2 = 1,5 is kleiner dan 2",
    "Ja, want het verschil tussen de standaardafwijkingen is maar 1",
    "Nee, want 9/4 = 2,25 is groter dan 2",
    "Nee, want de standaardafwijkingen zijn niet exact gelijk"
   ],
   "a": 2,
   "u": "De vuistregel gaat over varianties, dus je kwadrateert eerst de standaardafwijkingen (4 en 9). De verhouding grootste/kleinste is 2,25 en dat is groter dan 2."
  },
  {
   "h": "h3",
   "q": "In het medicijnexperiment wordt het aantal genezen patiënten in de placebogroep gemodelleerd met B(20; 0,50). Welke voorwaarde hoort NIET bij een binomiale situatie?",
   "o": [
    "Elke waarneming valt in een van twee categorieën",
    "De waarnemingen zijn onafhankelijk van elkaar",
    "De kans op succes verschilt per waarneming",
    "Er is een vast aantal waarnemingen"
   ],
   "a": 2,
   "u": "De vier voorwaarden (BOAS) zijn: twee categorieën, onafhankelijke waarnemingen, een vast aantal waarnemingen en een gelijke kans op succes voor elke waarneming. Een kans die per waarneming verschilt, past daar dus niet bij."
  },
  {
   "h": "h3",
   "q": "In het voorbeeld met 20 patiënten (p = 0,50) wordt de binomiaalverdeling benaderd door een normaalverdeling. Aan welke vuistregel moet daarvoor voldaan zijn?",
   "o": [
    "np ≥ 10 en n(1 - p) ≥ 10",
    "n ≥ 30 en p ≤ 0,50",
    "np ≥ 5 en n ≥ 20",
    "n(1 - p) ≥ 30 en np ≥ 30"
   ],
   "a": 0,
   "u": "De normale benadering mag als np ≥ 10 en n(1 - p) ≥ 10. Met n = 20 en p = 0,50 is dat 10 en 10, dus net voldaan."
  },
  {
   "h": "h1",
   "q": "In het brildragersvoorbeeld is de kritieke waarde voor de gemiddelde afwijking (N = 35, eenzijdig, alfa = 5%) gelijk aan 0,1386 cm. Het steekproefgemiddelde is 0,12 cm. Wat is de conclusie?",
   "o": [
    "Significant, want 0,12 ligt binnen het 95%-betrouwbaarheidsinterval",
    "Significant, want 0,12 is groter dan nul",
    "Niet significant, want de steekproef is kleiner dan 50",
    "Niet significant, want 0,12 is kleiner dan 0,1386"
   ],
   "a": 3,
   "u": "De z-toets is pas significant als het steekproefgemiddelde boven de kritieke waarde van 0,1386 ligt. Omdat 0,12 daaronder blijft, wordt H0 niet verworpen."
  },
  {
   "h": "h1",
   "q": "Hoe bereken je het onderscheidingsvermogen in het brildragersvoorbeeld, nadat de kritieke waarde onder H0 bepaald is?",
   "o": [
    "Als de kans onder H0 om een waarde kleiner dan de kritieke waarde te vinden",
    "Als de overschrijdingskans van de kritieke waarde onder de verdeling van Ha",
    "Als het verschil tussen de kritieke waarde en het steekproefgemiddelde",
    "Als de kans onder H0 om een waarde groter dan de kritieke waarde te vinden"
   ],
   "a": 1,
   "u": "Je zet de kritieke waarde om naar een z-waarde onder Ha (µ = 0,3 cm), wat z = -1,91 geeft. De kans om daarboven te liggen, 0,9719, is de power. De kans boven de kritieke waarde onder H0 is net alfa."
  },
  {
   "h": "h1",
   "q": "Je wil de standaardfout van het steekproefgemiddelde, sigma gedeeld door de wortel van n, halveren. Wat moet er met de steekproefgrootte gebeuren?",
   "sleutel": "4fb7eeb7",
   "o": [
    "De steekproef moet verdubbeld worden",
    "De steekproef moet gehalveerd worden",
    "De steekproef moet vier keer zo groot worden",
    "De steekproef moet met de wortel van 2 vermenigvuldigd worden"
   ],
   "a": 2,
   "u": "Omdat n onder een wortel staat, moet n met 4 vermenigvuldigd worden om de standaardfout te halveren. De wortel van 4 is immers 2."
  },
  {
   "h": "h2",
   "q": "Voor een 90%-betrouwbaarheidsinterval worden 20 beeldschermen gemeten (gemiddelde 306,32 mV, s = 36,21 mV). Waarom wordt de kritieke waarde t* = 1,729 opgezocht bij 19 vrijheidsgraden?",
   "o": [
    "Omdat sigma bekend is en df = n - 1",
    "Omdat de populatie minstens 20 keer groter is dan de steekproef",
    "Omdat de steekproef groter is dan 30 en de centrale limietstelling geldt",
    "Omdat sigma onbekend is en geschat wordt met s, met df = n - 1"
   ],
   "a": 3,
   "u": "Als sigma onbekend is, schat je die met s en vervang je de z-verdeling door een t-verdeling met n - 1 vrijheidsgraden. Bij n = 20 is dat df = 19."
  },
  {
   "h": "h2",
   "q": "Bij de voorwaarde 'onafhankelijk' voor een t-interval met trekking zonder teruglegging geldt een vuistregel. Wat stelt die regel bij een steekproef van 20 schermen?",
   "o": [
    "Er moeten minstens 400 schermen geproduceerd zijn",
    "De steekproef moet minstens 30 schermen bevatten",
    "De schermen moeten met teruglegging getrokken worden",
    "Er moeten minstens 200 schermen geproduceerd zijn"
   ],
   "a": 0,
   "u": "De populatie moet minstens 20 keer zo groot zijn als de steekproef (20n). Bij n = 20 is dat 20 x 20 = 400 schermen."
  },
  {
   "h": "h2",
   "q": "Hoe rapporteer je volgens de APA-richtlijnen uit de cursus een t-toets met een overschrijdingskans die kleiner is dan 0,001?",
   "o": [
    "t(14) = 6,45, p = 0,000",
    "t(14) = 6,45, p < 0,001",
    "t(14) = 6,45, p = .000",
    "t(14) = 6,45, n.s."
   ],
   "a": 1,
   "u": "Een overschrijdingskans kleiner dan 0,001 rapporteer je altijd als p < 0,001, nooit als p = 0,000. In het Nederlands gebruik je een decimale komma met een cijfer ervoor."
  },
  {
   "h": "h2",
   "q": "Je wil een one sample t-procedure gebruiken bij een steekproef van n = 20. Wanneer is dat volgens de robuustheidsregels niet aangewezen?",
   "o": [
    "Wanneer de verdeling licht scheef is maar zonder uitschieters",
    "Wanneer er uitschieters zijn of de verdeling sterk scheef is",
    "Wanneer de populatiestandaardafwijking onbekend is",
    "Wanneer de data uit een EAS komen"
   ],
   "a": 1,
   "u": "Vanaf n = 15 mag je t-procedures gebruiken, tenzij er uitschieters zijn of een sterk scheve verdeling. Pas bij grote steekproeven (n vanaf 30 à 40) mag de verdeling duidelijk scheef zijn."
  },
  {
   "h": "h2",
   "q": "Wanneer noemt men een statistische procedure robuust?",
   "o": [
    "Als ze altijd een significant resultaat oplevert bij grote steekproeven",
    "Als ze enkel toepasbaar is op normaal verdeelde populaties",
    "Als het BI of de p-waarde niet sterk verandert wanneer de voorwaarden overtreden worden",
    "Als ze het hoogste onderscheidingsvermogen heeft van alle toetsen"
   ],
   "a": 2,
   "u": "Robuust betekent dat de resultaten (BI of p-waarde) weinig veranderen als niet helemaal aan de voorwaarden voldaan is. Bij t-procedures is de EAS-voorwaarde belangrijker dan normaliteit, behalve bij kleine steekproeven."
  },
  {
   "h": "h2",
   "q": "Een onderzoeker wil de standaarddeviaties van twee populaties vergelijken met de F-toets voor gelijkheid van spreidingen. Wat is het grote nadeel van deze procedure?",
   "o": [
    "Ze is niet robuust voor afwijkingen van de normaalverdeling",
    "Ze kan enkel gebruikt worden bij gekoppelde steekproeven",
    "Ze levert soms negatieve F-waarden op",
    "Ze vereist dat beide steekproeven exact even groot zijn"
   ],
   "a": 0,
   "u": "Procedures voor populatiespreiding zijn niet robuust voor afwijkingen van normaliteit. F kan bovendien nooit negatief zijn, omdat het een deling van varianties is."
  },
  {
   "h": "h3",
   "q": "Wat is het belangrijkste nadeel van de tekentoets voor gekoppelde data in vergelijking met de gepaarde t-toets?",
   "o": [
    "De tekentoets vereist normaal verdeelde verschilscores",
    "De tekentoets toetst het gemiddelde in plaats van de mediaan",
    "De tekentoets kan niet gebruikt worden bij scheve data",
    "De tekentoets heeft een kleiner onderscheidingsvermogen"
   ],
   "a": 3,
   "u": "De tekentoets reduceert alle verschillen tot een plus of een min en gooit zo veel informatie weg. Daardoor heeft hij een kleiner onderscheidingsvermogen dan de t-toets, die het gemiddelde van de verschillen toetst."
  },
  {
   "h": "h3",
   "q": "Hoe wordt het plus-vier betrouwbaarheidsinterval voor één enkele proportie bekomen?",
   "o": [
    "Door 4 successen toe te voegen en n met 4 te verhogen",
    "Door 2 successen en 2 mislukkingen toe te voegen aan de data",
    "Door de kritieke waarde z* met 4 te vermenigvuldigen",
    "Door 1 succes en 1 mislukking toe te voegen in elke steekproef"
   ],
   "a": 1,
   "u": "Je voegt 4 denkbeeldige observaties toe: 2 successen en 2 mislukkingen. Daarna gebruik je dezelfde formule met n + 4. De variant met 1 succes en 1 mislukking per steekproef hoort bij het vergelijken van twee proporties."
  },
  {
   "h": "h3",
   "q": "Je bepaalt vooraf de nodige steekproefgrootte om een proportie te schatten, maar je hebt geen schatting uit een pilootstudie. Welke waarde voor p* gebruik je?",
   "o": [
    "p* = 0,5, omdat de foutmarge dan het grootst is",
    "p* = 0,05, omdat dit overeenkomt met alfa",
    "p* = 0, omdat er nog geen successen waargenomen zijn",
    "p* = 1, omdat de standaardfout dan het kleinst is"
   ],
   "a": 0,
   "u": "De foutmarge m is maximaal als p* = 0,5. Met die conservatieve schatting is de foutmarge dus nooit groter dan gewenst."
  },
  {
   "h": "h3",
   "q": "Uit een berekening van de nodige steekproefgrootte voor een foutmarge van 0,03 bij 95% betrouwbaarheid komt n = 1067,1. Hoeveel respondenten moet je minstens bevragen?",
   "o": [
    "1067",
    "1060",
    "1068",
    "1000"
   ],
   "a": 2,
   "u": "Bij de steekproefgrootte rond je altijd naar boven af. Met 1068 respondenten is gegarandeerd dat de foutmarge niet groter is dan 0,03."
  },
  {
   "h": "h3",
   "q": "Een studie vindt een relatief risico (RR) van 1,45 op borstkanker voor vrouwen die hun eerste kind na hun 30ste krijgen. Hoe interpreteer je dit?",
   "o": [
    "Deze vrouwen hebben 45 keer meer risico op borstkanker",
    "Het risico is gelijk in beide groepen",
    "Deze vrouwen hebben 1,45 keer minder risico op borstkanker",
    "Deze vrouwen hebben 1,45 keer meer risico op borstkanker"
   ],
   "a": 3,
   "u": "Het RR is de verhouding tussen twee proporties. Een RR van 1 betekent gelijke proporties; 1,45 betekent dat het risico 1,45 keer zo groot is in de eerste groep."
  },
  {
   "h": "h3",
   "q": "Welke uitspraak over de Wilcoxon-Mann-Whitney test klopt?",
   "sleutel": "a9da5f0a",
   "o": [
    "Hij vereist intervaldata en normaal verdeelde populaties",
    "Hij haalt ongeveer 95% van het onderscheidingsvermogen van de t-toets bij data die geschikt zijn voor een t-toets",
    "Hij is bedoeld voor gepaarde steekproeven met verschilscores",
    "Hij geeft rechtstreeks informatie over de effectgrootte"
   ],
   "a": 1,
   "u": "De toets vereist slechts ordinale data en bereikt ongeveer 95% van de power van de t-toets. Daarom is hij bij twijfel een zeer goed alternatief. Rangtoetsen geven geen informatie over de effectgrootte."
  },
  {
   "h": "h3",
   "q": "Waarom gebruik je bij het vergelijken van meer dan 2 niet-normaal verdeelde groepen eerst een omnibustest zoals de Kruskal-Wallis test, in plaats van alle groepen twee aan twee te vergelijken?",
   "o": [
    "Omdat bij veel paarsgewijze vergelijkingen het risico op een fout van de eerste soort blijft oplopen",
    "Omdat paarsgewijze vergelijkingen enkel kunnen bij normaal verdeelde data",
    "Omdat de Kruskal-Wallis test altijd een groter onderscheidingsvermogen heeft dan ANOVA",
    "Omdat de Kruskal-Wallis test meteen toont welke groepen verschillen"
   ],
   "a": 0,
   "u": "Elke vergelijking heeft een risico van alfa, dus bij 3 vergelijkingen loopt dat op tot ongeveer 15%. Een omnibustest zegt in één keer of er een verschil is; follow-up analyses tonen daarna welke groepen verschillen."
  },
  {
   "h": "h4",
   "q": "In een studie die 6 landen omvat, kiest men uit 4 antwoordcategorieën op de vraag of men bij ernstige psychische problemen \"naar een professionele hulpverlener\" zou stappen. Over hoeveel vrijheidsgraden beschikt de chi-kwadraattoets voor deze kruistabel?",
   "o": [
    "24",
    "23",
    "15",
    "10"
   ],
   "a": 2,
   "u": "Bij een contingentietabel geldt df = (k - 1) x (r - 1). Met 6 landen en 4 categorieën is dat 5 x 3 = 15.",
   "sleutel": "afc5f292"
  },
  {
   "h": "h4",
   "q": "In een 2 x 2 tabel met n = 100 is het rijtotaal van een cel 40 en het kolomtotaal 70. Wat is de verwachte celfrequentie onder statistische onafhankelijkheid?",
   "o": [
    "35",
    "28",
    "57,1",
    "17,5"
   ],
   "a": 1,
   "u": "De verwachte celfrequentie is rijtotaal x kolomtotaal gedeeld door het totaal: 40 x 70 / 100 = 28."
  },
  {
   "h": "h4",
   "q": "Een chi-kwadraat toets op een kruistabel is significant. Welke stap hoort NIET bij de drie invalshoeken om de aard van het verband verder te analyseren?",
   "o": [
    "Specifieke celpercentages vergelijken om afwijkende cellen te vinden",
    "Waargenomen en verwachte celfrequenties vergelijken",
    "Nagaan welke cellen het meest bijdragen aan de chi-kwadraat waarde",
    "Voor elke cel een aparte t-toets uitvoeren op de gemiddelden"
   ],
   "a": 3,
   "u": "De chi-kwadraat toets is een omnibus test. Na een significant resultaat vergelijk je celpercentages, waargenomen met verwachte frequenties, en kijk je naar de termen van de toetsingsgrootheid."
  },
  {
   "h": "h4",
   "q": "Waarom werd voor de oorspronkelijke Kolmogorov-Smirnov toets de Lilliefors-correctie ontwikkeld?",
   "o": [
    "Omdat de oorspronkelijke toets de nulhypothese te gemakkelijk aanvaardt wanneer de populatieparameters eerst uit de data geschat worden",
    "Omdat de oorspronkelijke toets enkel bruikbaar is voor data op nominaal meetniveau",
    "Omdat de oorspronkelijke toets geen rekening houdt met de vrijheidsgraden van de chi-kwadraat verdeling",
    "Omdat de oorspronkelijke toets enkel eenzijdige p-waarden kan berekenen"
   ],
   "a": 0,
   "u": "Doordat de parameters eerst uit de data geschat worden, aanvaardt de oorspronkelijke K-S toets H0 te gemakkelijk. De Lilliefors-correctie past meer conservatieve p-waarden toe."
  },
  {
   "h": "h5",
   "q": "Welke normaliteitsveronderstelling geldt bij inferentie over enkelvoudige lineaire regressie?",
   "o": [
    "De verklarende variabele x moet normaal verdeeld zijn",
    "De verklaarde variabele y moet als geheel normaal verdeeld zijn",
    "Voor elke vaste waarde van x is y normaal verdeeld, met dezelfde standaardafwijking",
    "De regressiecoëfficiënten moeten gelijk zijn aan 0"
   ],
   "a": 2,
   "u": "Voor elke waarde van x is y normaal verdeeld rond de regressierechte, met overal dezelfde sigma. Het is niet nodig dat y als geheel normaal verdeeld is."
  },
  {
   "h": "h5",
   "q": "Je maakt met een regressierechte een betrouwbaarheidsinterval voor de voorspelling van y bij een waarde x*. Wanneer is de standaardfout van die voorspelling het kleinst?",
   "o": [
    "Wanneer x* zo ver mogelijk van het gemiddelde van x ligt",
    "Wanneer x* dicht bij het gemiddelde van x ligt",
    "Wanneer x* gelijk is aan 0",
    "De standaardfout is voor elke x* even groot"
   ],
   "a": 1,
   "u": "De standaardfout op de voorspelling wordt groter naarmate x* meer verschilt van het gemiddelde van x. Dicht bij het gemiddelde is de voorspelling dus het nauwkeurigst."
  },
  {
   "h": "h5",
   "q": "In de ANOVA-tabel van een enkelvoudige regressie wordt F berekend. Welke uitspraak is correct?",
   "o": [
    "F = MSE / MSM en een lage F levert bewijs tegen H0",
    "F = SST / SSE en volgt een F(2, n - 1) verdeling",
    "F = SSM / SST en geeft het percentage verklaarde variantie",
    "F = MSM / MSE, volgt onder H0 een F(1, n - 2) verdeling en een hoge F levert bewijs tegen H0"
   ],
   "a": 3,
   "u": "F vergelijkt de door het model verklaarde variantie (MSM) met de foutvariantie (MSE). Onder H0: beta1 = 0 volgt F een F(1, n - 2) verdeling; hoe groter F, hoe sterker het bewijs tegen H0."
  },
  {
   "h": "h6",
   "q": "Je onderzoekt het lineaire verband tussen armlengte en beenlengte. Geen van beide is duidelijk de verklarende variabele. Welke toets verkies je?",
   "o": [
    "De toets op de correlatiecoëfficiënt rho",
    "De toets op de helling van de regressie van y op x",
    "De toets op het intercept beta0",
    "De chi-kwadraat goodness-of-fit toets"
   ],
   "a": 0,
   "u": "Zonder duidelijke verklarende en verklaarde variabele is het onduidelijk welke regressie (Y/X of X/Y) legitiem is. Dan wordt de toets op de correlatiecoëfficiënt verkozen."
  },
  {
   "h": "h7",
   "q": "Waarom rapporteert SPSS bij meervoudige regressie naast R² ook een aangepaste (adjusted) R²?",
   "o": [
    "Omdat de gewone R² negatief kan worden bij veel predictoren",
    "Omdat de aangepaste R² aangeeft welke predictor significant bijdraagt",
    "Omdat de gewone R² te optimistisch kan zijn bij weinig waarnemingen per verklarende variabele (overfitting)",
    "Omdat de aangepaste R² enkel bij enkelvoudige regressie geldig is"
   ],
   "a": 2,
   "u": "Bij te weinig waarnemingen per verklarende variabele wordt ruis mee gemodelleerd en lijkt de voorspellende kracht te hoog. De aangepaste R² corrigeert hiervoor en wordt kleiner naarmate er minder waarnemingen zijn."
  },
  {
   "h": "h7",
   "q": "Wat wordt bij meervoudige regressie verondersteld over normaliteit?",
   "o": [
    "Alle verklarende variabelen moeten normaal verdeeld zijn",
    "Enkel de afwijkingen tussen de waargenomen y-waarden en hun voorspelde waarden moeten normaal verdeeld zijn",
    "Zowel de verklarende als de verklaarde variabele moeten normaal verdeeld zijn",
    "Normaliteit speelt geen enkele rol bij meervoudige regressie"
   ],
   "a": 1,
   "u": "Normaliteit van de variabelen in het model is geen vereiste. De veronderstelling geldt enkel voor de residuen, die N(0, sigma) verdeeld zouden zijn."
  },
  {
   "h": "h6",
   "q": "Je wil een one-way ANOVA uitvoeren op drie groepen. Bij welke reeks steekproefstandaardafwijkingen mag je volgens de vuistregel aannemen dat de populatie-SD's gelijk zijn?",
   "o": [
    "2,0 en 3,5 en 4,4",
    "3,0 en 6,5 en 5,0",
    "3,0 en 4,0 en 5,5",
    "1,5 en 2,5 en 3,2"
   ],
   "a": 2,
   "u": "De vuistregel zegt dat de grootste steekproef-SD niet meer dan 2 keer zo groot mag zijn als de kleinste. Alleen bij 5,5 gedeeld door 3,0 (ongeveer 1,83) blijft de verhouding onder 2."
  },
  {
   "h": "h6",
   "q": "Een ANOVA vergelijkt 4 groepen met in totaal n = 40 deelnemers. Welke F-verdeling volgt de F-statistiek onder de nulhypothese?",
   "o": [
    "F(3, 36)",
    "F(4, 40)",
    "F(3, 39)",
    "F(4, 36)"
   ],
   "a": 0,
   "u": "De teller heeft k min 1 = 3 vrijheidsgraden en de noemer n min k = 36. De F-statistiek volgt dus een F(3, 36)-verdeling."
  },
  {
   "h": "h6",
   "q": "Wat gebeurt er met de ANOVA F-waarde als de variatie tussen individuen binnen elke groep groter wordt, terwijl de groepsgemiddelden gelijk blijven?",
   "o": [
    "De F-waarde wordt groter, omdat er meer totale variatie is",
    "De F-waarde blijft gelijk, want enkel de gemiddelden tellen",
    "De F-waarde wordt negatief, omdat de noemer groter is dan de teller",
    "De F-waarde wordt kleiner, omdat de spreiding binnen de groepen in de noemer staat"
   ],
   "a": 3,
   "u": "F vergelijkt de variatie tussen de groepsgemiddelden met de variatie binnen de groepen. Meer spreiding binnen de groepen maakt de noemer groter en dus F kleiner."
  },
  {
   "h": "h6",
   "q": "Welke uitspraak over de F-toets bij ANOVA is correct?",
   "o": [
    "De F-toets is tweezijdig, omdat gemiddelden zowel hoger als lager kunnen liggen",
    "De F-toets is eenzijdig aan de bovenzijde, omdat enkel hoge F-waarden evidentie tegen H0 geven",
    "De F-toets is eenzijdig aan de onderzijde, omdat F = 0 betekent dat H0 fout is",
    "De F-toets kan zowel positieve als negatieve waarden aannemen"
   ],
   "a": 1,
   "u": "F is altijd 0 of groter en is 0 als alle steekproefgemiddelden gelijk zijn. Alleen hoge F-waarden spreken H0 tegen, dus de toets is 1-zijdig aan de bovenzijde."
  },
  {
   "h": "h6",
   "q": "Patiënten krijgen behandeling A, behandeling B of een placebo, en vooraf verwachten de onderzoekers dat A en B beter scoren dan de placebo. Welke vervolganalyse past het best na de ANOVA?",
   "o": [
    "Meervoudige vergelijkingen tussen alle paren, want er zijn drie groepen",
    "Geen vervolganalyse, want de ANOVA zegt al welke groep verschilt",
    "Contrasten, want het gaat om geplande vergelijkingen op basis van vooraf gestelde verwachtingen",
    "Een gepaarde t-toets tussen A en B, zonder rekening te houden met de placebo"
   ],
   "a": 2,
   "u": "Contrasten gebruik je als er vooraf duidelijke verwachtingen waren over bepaalde verschillen. Meervoudige vergelijkingen passen wanneer er geen gemotiveerde verwachtingen zijn."
  },
  {
   "h": "h6",
   "q": "Je wil met een contrast de klassieke methode vergelijken met het gemiddelde van twee nieuwe methoden (DRTA en Strat). Welke coëfficiënten passen hierbij?",
   "o": [
    "-1 voor klassiek, 0,5 voor DRTA en 0,5 voor Strat",
    "0 voor klassiek, 1 voor DRTA en -1 voor Strat",
    "1 voor klassiek, 1 voor DRTA en 1 voor Strat",
    "-1 voor klassiek, 1 voor DRTA en 1 voor Strat"
   ],
   "a": 0,
   "u": "De twee nieuwe methoden tellen elk voor de helft mee en de klassieke methode wordt ervan afgetrokken. De coëfficiënten tellen zo op tot 0, wat bij een contrast vereist is."
  },
  {
   "h": "h6",
   "q": "Wat is het belangrijkste probleem van de LSD-methode bij meervoudige vergelijkingen?",
   "o": [
    "De methode gebruikt de gepoelde standaardafwijking niet",
    "De methode is alleen toepasbaar bij precies twee groepen",
    "De methode heeft te weinig power om echte verschillen op te pikken",
    "Door herhaald te toetsen met telkens kans alfa wordt het totale risico op een type I-fout zeer groot"
   ],
   "a": 3,
   "u": "Bij LSD wordt alfa voor elk paar apart bepaald en niet voor het geheel van de paren. Daardoor stapelt het risico op een onterecht verworpen H0 zich op (capitalizing on chance)."
  },
  {
   "h": "h6",
   "q": "Hoe verschilt de Bonferroni-methode van de LSD-methode bij paarsgewijze t-toetsen?",
   "o": [
    "Bonferroni gebruikt alleen de gegevens van de twee vergeleken groepen",
    "Bonferroni deelt alfa door het aantal paren, zodat de totale kans op een type I-fout niet groter is dan alfa",
    "Bonferroni vermenigvuldigt alfa met het aantal paren om meer power te krijgen",
    "Bonferroni berekent het minimale verschil tussen twee gemiddelden in plaats van een t-waarde"
   ],
   "a": 1,
   "u": "Bonferroni gebruikt een strengere kritieke waarde door alfa te delen door het aantal paren. Zo blijft de totale kans op een type I-fout begrensd tot alfa."
  },
  {
   "h": "h6",
   "q": "Welke uitspraak over contrasten bij ANOVA klopt volgens de leerstof?",
   "o": [
    "Contrasten mag je alleen interpreteren als de omnibus ANOVA significant was",
    "Contrasten hebben minder power dan meervoudige vergelijkingen omdat ze minder groepen gebruiken",
    "Contrasten hebben meer power en zijn valide, los van het resultaat van de omnibus ANOVA, mits ze vooraf gepland waren",
    "Contrasten mag je vrij kiezen op basis van verschillen die je na de datacollectie ziet"
   ],
   "a": 2,
   "u": "Contrasten zijn specifieker en hebben daardoor een beter onderscheidingsvermogen. Hun resultaten zijn valide los van de omnibus-toets, mits ze vooraf gepland zijn. Ze mag je niet kiezen op basis van verschillen die je na de datacollectie ziet."
  },
  {
   "h": "h6",
   "q": "Hoe wordt de samengestelde schatter van de variantie (pooled variance) bij ANOVA berekend?",
   "o": [
    "Als gewogen gemiddelde van de groepsvarianties, met de vrijheidsgraden van elke groep als gewicht",
    "Als gewoon gemiddelde van de groepsvarianties, waarbij elke groep even zwaar telt",
    "Als de variantie van de grootste groep, omdat die de beste schatting geeft",
    "Als de variantie van alle scores rond het algemeen gemiddelde, gedeeld door n"
   ],
   "a": 0,
   "u": "Elke groepsvariantie krijgt een gewicht gelijk aan haar vrijheidsgraden, zodat grote groepen zwaarder doorwegen. Daarna deel je door de som van de vrijheidsgraden, dus N min k."
  },
  {
   "h": "h1",
   "q": "Wat is een type II fout (bèta-fout) bij een significantietoets?",
   "o": [
    "De nulhypothese niet verwerpen terwijl de alternatieve hypothese eigenlijk correct is",
    "De nulhypothese verwerpen terwijl ze eigenlijk correct is",
    "De nulhypothese verwerpen terwijl de alternatieve hypothese correct is",
    "De alternatieve hypothese verwerpen terwijl ze eigenlijk fout is"
   ],
   "a": 0,
   "u": "Een type II fout betekent dat je concludeert dat er niets speelt, hoewel het effect er in feite wel is. Bèta is dus voorwaardelijk: de kans dat H0 niet verworpen wordt, gegeven dat Ha klopt."
  },
  {
   "h": "h1",
   "q": "In de metafoor van de kelder zoekt een kind een bal. Waarvoor staat 'hoeveel rommel ligt er in de kelder'?",
   "o": [
    "De steekproefgrootte",
    "De effectgrootte",
    "De standaarddeviatie",
    "Het significantieniveau alfa"
   ],
   "a": 2,
   "u": "Hoe lang het kind zoekt staat voor de steekproefgrootte, hoe groot de bal is voor de effectgrootte, en de rommel voor de standaarddeviatie. Meer ruis maakt het moeilijker om een bestaand effect te vinden."
  },
  {
   "h": "h1",
   "q": "Volgens de gebruikelijke vuistregel voor gestandaardiseerde effectgroottes: hoe beschouw je een effect van 0.5?",
   "o": [
    "Als een klein effect",
    "Als een gemiddeld effect",
    "Als een groot effect",
    "Als een verwaarloosbaar effect"
   ],
   "a": 1,
   "u": "Typisch geldt 0.2 als klein, 0.5 als gemiddeld en 0.8 als groot effect. Zulke gestandaardiseerde effectgroottes worden gebruikt in poweranalyses wanneer domeinkennis ontbreekt."
  },
  {
   "h": "h1",
   "q": "Wat gebeurt er met de kans op een type I fout (alfa) als men bij dezelfde steekproef en effectgrootte meer power wenst?",
   "o": [
    "Alfa daalt, waardoor de kans op een type I fout kleiner wordt",
    "Alfa blijft gelijk, alleen bèta verandert",
    "Alfa wordt nul omdat de power stijgt",
    "Alfa stijgt, waardoor de kans op een type I fout groter wordt"
   ],
   "a": 3,
   "u": "Bij vaste n en effectgrootte schuift de kritieke grens op als je meer power wil. Daardoor neemt alfa toe en wordt een type I fout waarschijnlijker."
  },
  {
   "h": "h1",
   "q": "IQ is normaal verdeeld met µ = 100 en σ = 15. Een steekproef van 25 studenten heeft een gemiddelde van 106. Wat is de toetsingsgrootheid z?",
   "o": [
    "0.40",
    "6",
    "2",
    "0.67"
   ],
   "a": 2,
   "u": "z = (106 - 100) / (15 / √25) = 6 / 3 = 2. De bijhorende eenzijdige p-waarde is 1 - 0.9772 = 0.0228."
  },
  {
   "h": "h1",
   "q": "Je hebt een tweezijdige alternatieve hypothese (µ ≠ µ0). Hoe bereken je de p-waarde bij een z-toets?",
   "o": [
    "p = 2 × P(Z > |z|)",
    "p = P(Z < z)",
    "p = P(Z > z)",
    "p = P(Z > |z|) / 2"
   ],
   "a": 0,
   "u": "Bij een tweezijdige toets tellen beide staarten mee, dus verdubbel je de kans in één staart. Bij eenzijdige hypothesen kijk je alleen naar de staart in de richting van Ha."
  },
  {
   "h": "h1",
   "q": "Welke verandering verhoogt het onderscheidingsvermogen (power) van een toets, als de andere factoren gelijk blijven?",
   "o": [
    "Een kleinere gewenste effectgrootte",
    "Meer standaardfout in de gegevens",
    "Meer variatie of ruis in de metingen",
    "Een grotere steekproef"
   ],
   "a": 3,
   "u": "Met een grotere steekproef heb je meer gegevens en is een bestaand effect makkelijker te ontdekken. Kleinere effecten en meer standaardfouten verlagen de power juist."
  },
  {
   "h": "h2",
   "q": "Je zoekt een kritische t-waarde in tabel D, maar je exacte aantal vrijheidsgraden (bv. 88) staat er niet in. Welke lijn neem je?",
   "o": [
    "De lijn met de df die het dichtst bij 88 ligt",
    "De eerste lijn met een kleinere df (bv. 80)",
    "De eerste lijn met een grotere df (bv. 100)",
    "Altijd de lijn met oneindig veel vrijheidsgraden (z)"
   ],
   "a": 1,
   "u": "Je neemt de eerste lijn onder jouw df, niet de df met het kleinste verschil. Dat geeft een iets strengere, dus veiligere kritische waarde."
  },
  {
   "h": "h2",
   "q": "Hoe verschilt de t-verdeling van de normaalverdeling, en wat gebeurt er bij meer vrijheidsgraden?",
   "o": [
    "Dikkere staarten en plattere top; bij meer df neigt ze naar de normaalverdeling",
    "Dunnere staarten en spitsere top; bij meer df neigt ze naar de normaalverdeling",
    "Dikkere staarten en plattere top; bij meer df wordt het verschil groter",
    "Ze is scheef naar rechts; bij meer df wordt ze symmetrisch"
   ],
   "a": 0,
   "u": "De t-verdeling heeft meer spreiding dan de normaalverdeling. Hoe groter n en dus df, hoe meer de t-verdeling naar de normaalverdeling neigt."
  },
  {
   "h": "h2",
   "q": "Bij een ongepaarde t-toets die de varianties niet gelijk veronderstelt, gebruik je met de hand een conservatieve benadering van de vrijheidsgraden. Welke?",
   "o": [
    "n1 + n2 - 2",
    "min(n1 - 1, n2 - 1)",
    "max(n1 - 1, n2 - 1)",
    "n1 + n2 - 1"
   ],
   "a": 1,
   "u": "Bij de t-toets met ongelijke varianties neem je conservatief de kleinste n - 1 van de twee groepen. De gepoolde toets heeft wel n1 + n2 - 2 vrijheidsgraden."
  },
  {
   "h": "h2",
   "q": "Een testgroep van 30 en een controlegroep van 26 volwassenen worden vergeleken met een ongepaarde t-toets (conservatieve benadering). Hoeveel vrijheidsgraden gebruik je?",
   "o": [
    "25",
    "29",
    "54",
    "55"
   ],
   "a": 0,
   "u": "Je neemt n - 1 van de kleinste steekproef: 26 - 1 = 25. Daarom wordt het resultaat gerapporteerd als t(25)."
  },
  {
   "h": "h2",
   "q": "Bij een gepaarde t-toets krijg je enkel de gemiddelden, standaardafwijkingen (s1 = 4, s2 = 4.1) en de correlatie (r = 0.6) van beide metingen. Hoe bepaal je de standaardafwijking van de verschilscores?",
   "o": [
    "Het gemiddelde van s1 en s2 nemen",
    "De wortel van s1² + s2² zonder correctie",
    "Het verschil s2 - s1 nemen",
    "De wortel van s1² + s2² - 2 · s1 · s2 · r"
   ],
   "a": 3,
   "u": "Omdat de metingen bij dezelfde personen gecorreleerd zijn, trek je 2 · s1 · s2 · r af. Hier geeft dat ongeveer 3.62."
  },
  {
   "h": "h2",
   "q": "Hoe formuleer je volgens de APA-regels uit het werkcollege de conclusie wanneer H0 verworpen wordt?",
   "o": [
    "Er is voldoende bewijs om de alternatieve hypothese te stellen",
    "Er is onvoldoende bewijs om de alternatieve hypothese te stellen",
    "H0 is bewezen juist",
    "Het verschil is niet significant (n.s.)"
   ],
   "a": 0,
   "u": "H0 verwerpen betekent dat er voldoende bewijs is. Wordt H0 niet verworpen, dan spreek je van onvoldoende bewijs."
  },
  {
   "h": "h2",
   "q": "Een eenzijdige gepaarde t-toets test of de reductie groter is dan 5 punten, maar de geobserveerde t is -2.42 (de gemiddelde reductie is slechts 1.13). |t| is groter dan de kritieke waarde. Wat besluit je?",
   "o": [
    "H0 verwerpen, want |t| is groter dan de kritieke waarde",
    "H0 verwerpen en tweezijdig rapporteren",
    "H0 niet verwerpen, want het resultaat ligt in de tegengestelde richting",
    "De toets is ongeldig en moet als ongepaarde t-toets herhaald worden"
   ],
   "a": 2,
   "u": "Het verschil ligt in de andere richting dan de eenzijdige alternatieve hypothese, dus is er onvoldoende bewijs. Toets daarom enkel eenzijdig als je zeker bent van de richting."
  },
  {
   "h": "h3",
   "q": "Waarom gebruikt de one sample proportietest een z-toets en geen t-toets?",
   "o": [
    "Omdat de steekproef altijd groter is dan 30",
    "Omdat proporties nooit normaal verdeeld zijn",
    "Omdat de steekproefvariantie onbekend is",
    "Omdat de populatievariantie vastligt zodra de populatieproportie vastligt"
   ],
   "a": 3,
   "u": "Onder H0 ligt p0 vast en daarmee ook de variantie p0 · q0 / n. Sigma is dus gekend, wat een z-toets toelaat."
  },
  {
   "h": "h3",
   "q": "Bij een two sample proportietest luidt de nulhypothese H0: p1 - p2 = 0,05. Welke standaardfout gebruik je dan?",
   "o": [
    "De gepoolde standaardfout, omdat beide groepen uit dezelfde populatie komen",
    "De ongepoolde standaardfout met p1q1/n1 + p2q2/n2, omdat het verschil niet 0 is",
    "De standaardfout van de one sample proportietest met p0 = 0,05",
    "De gepoolde standaardfout, omdat er een eenzijdige alternatieve hypothese is"
   ],
   "a": 1,
   "u": "Alleen als H0 stelt dat p1 = p2 (verschil 0) mag je een gepoolde proportie gebruiken. Is het veronderstelde verschil niet 0, dan reken je met 'unequal variances' en blijft dat verschil ook in de teller van z staan."
  },
  {
   "h": "h3",
   "q": "In een migrainestudie melden 21 van de 35 patiënten in de testgroep en 10 van de 20 in de placebogroep minder aanvallen. Hoe groot is de gepoolde steekproefproportie?",
   "o": [
    "0,5500",
    "0,6000",
    "0,5636",
    "0,5000"
   ],
   "a": 2,
   "u": "De gepoolde proportie is (X1 + X2) / (n1 + n2) = (21 + 10) / (35 + 20) = 31/55 = 0,5636. Die gebruik je bij H0: p1 = p2."
  },
  {
   "h": "h3",
   "q": "Welke uitspraak over gepaarde en ongepaarde steekproeven bij de two sample proportietest klopt?",
   "sleutel": "e1eecc4c",
   "o": [
    "Er wordt geen onderscheid gemaakt tussen gepaarde en ongepaarde steekproeven",
    "Bij gepaarde steekproeven moet je altijd de ongepoolde formule gebruiken",
    "De test is alleen toegelaten bij twee ongepaarde steekproeven",
    "Bij gepaarde steekproeven bereken je eerst verschilscores per paar"
   ],
   "a": 0,
   "u": "Bij de two sample proportietest staat expliciet dat er geen onderscheid is tussen gepaarde en ongepaarde steekproeven. Dat is anders dan bij de t-toetsen."
  },
  {
   "h": "h3",
   "q": "Bij een Wilcoxon rangsomtest met twee groepen van elk 4 personen vind je W1 = 12 en W2 = 4. Welke W rapporteer je en wat is het verwachte gemiddelde van W onder H0?",
   "o": [
    "W = 12, met gemiddelde 16",
    "W = 12, met gemiddelde 8",
    "W = 4, met gemiddelde 16",
    "W = 4, met gemiddelde 8"
   ],
   "a": 3,
   "u": "Beide W's leiden tot dezelfde p-waarde, dus de afspraak is altijd de kleinste W te nemen. Het gemiddelde is n1 x n2 / 2 = 4 x 4 / 2 = 8."
  },
  {
   "h": "h3",
   "q": "Bij een Wilcoxon rangtekentest met 16 proefpersonen heeft één persoon een verschilscore van precies 0. Wat moet je dan doen?",
   "o": [
    "Die persoon krijgt rang 1 omdat zijn verschil het kleinst is",
    "Die persoon telt mee als een halve positieve en halve negatieve rang",
    "Die persoon valt weg, n wordt 15 en je controleert de voorwaarden opnieuw",
    "Je stapt over op de gepaarde t-test omdat er een gelijk paar is"
   ],
   "a": 2,
   "u": "Paren met verschil 0 vallen weg, want n is het aantal ongelijke paren. Daarna moet je opnieuw nagaan of n nog minstens 10 is."
  },
  {
   "h": "h3",
   "q": "Bij het rangschikken van scores komt de waarde 42 drie keer voor, op de posities 7, 8 en 9. Welke rang krijgen deze drie scores?",
   "o": [
    "Elk rang 8, het gemiddelde van 7, 8 en 9",
    "Respectievelijk rang 7, 8 en 9",
    "Elk rang 7, de laagste van de gedeelde posities",
    "Elk rang 9, de hoogste van de gedeelde posities"
   ],
   "a": 0,
   "u": "Gelijke scores krijgen het gemiddelde van de rangen die ze samen innemen. Hier is dat (7 + 8 + 9) / 3 = 8."
  },
  {
   "h": "h3",
   "q": "Voor de Wilcoxon rangtekentest op een ordinale schaal geldt een extra voorwaarde over de intervallen. Welke schaal voldoet daar NIET aan?",
   "o": [
    "1 2 3 4",
    "1 2 3 6",
    "1 2 3 5",
    "2 3 4 5"
   ],
   "a": 1,
   "u": "Geen enkel interval tussen twee opeenvolgende waarden mag groter zijn dan de som van twee andere opeenvolgende intervallen. Bij 1 2 3 6 is het interval 3 groter dan 1 + 1."
  },
  {
   "h": "h4",
   "q": "Wat is een nadeel van de Kolmogorov-Smirnov test?",
   "sleutel": "561c8664",
   "o": [
    "De test mag alleen gebruikt worden bij nominale variabelen",
    "De test vereist dat de populatie normaal verdeeld is",
    "De test verwerpt de nulhypothese te snel bij kleine steekproeven",
    "De test aanvaardt de nulhypothese te gemakkelijk, dus lage sensitiviteit"
   ],
   "a": 3,
   "u": "De KS-test detecteert afwijkingen slecht en aanvaardt H0 te makkelijk. Omgekeerd kan bij zeer grote steekproeven elke subtiele afwijking significant worden."
  },
  {
   "h": "h4",
   "q": "Bij een Kolmogorov-Smirnov test met n = 120 en alfa = 5% is de kritieke waarde 1,36 gedeeld door de wortel van n, dus 0,1242. Je vindt D = 0,0333. Wat besluit je?",
   "o": [
    "H0 verwerpen, want D is kleiner dan de kritieke waarde",
    "H0 niet verwerpen, want D is kleiner dan de kritieke waarde",
    "H0 verwerpen, want D is groter dan alfa",
    "H0 niet verwerpen, want D is groter dan nul"
   ],
   "a": 1,
   "u": "Je verwerpt H0 alleen als D groter is dan de kritieke waarde. Hier is 0,0333 kleiner dan 0,1242, dus de worpen kunnen uit een uniforme verdeling komen (p > 0,05)."
  },
  {
   "h": "h4",
   "q": "Je toetst met een Kolmogorov-Smirnov test of ordinale scores uit een normaalverdeling komen. De opgave zegt dat de scores ordinaal zijn en niet dat ze continu gemeten zijn. Wat doe je bij het berekenen van de verwachte cumulatieve proporties?",
   "o": [
    "Je past een continuïteitscorrectie toe (bijvoorbeeld x + 0,5)",
    "Je past geen continuïteitscorrectie toe, want dat mag alleen bij continue data",
    "Je gebruikt een uniforme verdeling in plaats van een normaalverdeling",
    "Je kwadrateert de verschillen zoals bij de chi-kwadraat toets"
   ],
   "a": 0,
   "u": "Omdat de scores ordinaal zijn en niet als continu gemeten zijn opgegeven, pas je een continuïteitscorrectie toe (x + 0,5) voordat je naar de normaalverdeling gaat. Staat er wel 'continu gemeten' in de opgave, dan laat je die correctie weg."
  },
  {
   "h": "h4",
   "q": "Je voert een chi-kwadraat afhankelijkheidstoets uit op een kruistabel met 2 rijen (wel of geen ademhalingsproblemen) en 3 kolommen (jong, middelbaar, oud). Hoeveel vrijheidsgraden heeft de toets?",
   "o": [
    "1",
    "6",
    "2",
    "3"
   ],
   "a": 2,
   "u": "Bij de afhankelijkheidstoets geldt df = (r - 1) x (k - 1). Met 2 rijen en 3 kolommen is dat 1 x 2 = 2."
  },
  {
   "h": "h6",
   "q": "Bij 5 studenten worden lengte en gewicht gemeten en je toetst de Pearson correlatie met een t-toets. Hoeveel vrijheidsgraden heeft deze t-toets?",
   "o": [
    "5",
    "3",
    "4",
    "2"
   ],
   "a": 1,
   "u": "De t-toets voor de Pearson correlatie heeft n - 2 vrijheidsgraden. Met 5 studenten geeft dat t(3)."
  },
  {
   "h": "h5",
   "q": "In welke situatie is de verklaarde variantie R² van een model gelijk aan het kwadraat van de Pearson correlatie r tussen de twee variabelen?",
   "o": [
    "Altijd, bij elk regressiemodel en bij elke ANOVA",
    "Alleen wanneer de helling b1 gelijk is aan 0",
    "Alleen wanneer de residuen niet normaal verdeeld zijn",
    "Alleen bij enkelvoudige lineaire regressie"
   ],
   "a": 3,
   "u": "R² = SSM/SST en dat komt overeen met r², maar enkel bij enkelvoudige lineaire regressie met één verklarende variabele."
  },
  {
   "h": "h5",
   "q": "Onderzoekers willen weten of alcoholconsumptie (ratio) het probleemoplossend vermogen (ratio) voorspelt, en hoeveel het probleemoplossend vermogen verandert per extra eenheid alcohol. Welke analyse is aangewezen?",
   "o": [
    "Een Pearson correlatiecoefficient, want die toont alleen de richting en sterkte van het verband",
    "Een Spearman rangcorrelatie",
    "Een enkelvoudige lineaire regressie",
    "Een chi-kwadraat afhankelijkheidstoets"
   ],
   "a": 2,
   "u": "Een correlatiecoefficient toont alleen of er een lineair verband is en hoe sterk dat is. Met een enkelvoudige lineaire regressie schat je de richtingscoefficient b1, zodat je het probleemoplossend vermogen kunt voorspellen en het effect per eenheid alcohol kunt kwantificeren. Chi-kwadraat is voor categorische variabelen en Spearman is voor ordinale data, dus beide passen niet."
  },
  {
   "h": "h5",
   "q": "Een regressiemodel werd geschat op studenten die 52 tot 126 eenheden alcohol per maand drinken. Je voorspelt met dit model de score van iemand die geen alcohol drinkt. Wat is het probleem?",
   "o": [
    "Extrapolatie: de voorspelling ligt buiten het bereik van de data en is daardoor onbetrouwbaar",
    "Multicollineariteit: de verklarende variabelen hangen te sterk samen",
    "Heteroscedasticiteit: de residuen hebben geen gelijke varianties",
    "Er is geen probleem, de regressierechte geldt voor alle mogelijke waarden"
   ],
   "a": 0,
   "u": "Voorspellingen buiten het bereik van de waargenomen x-waarden zijn vrij onbetrouwbaar. Dat heet het gevaar van extrapolatie."
  },
  {
   "h": "h5",
   "q": "Een regressiemodel voorspelt schoolresultaat (in %) aan de hand van IQ: ŷ = -22.308 + 1.008x. Hoe interpreteer je de waarde 1.008?",
   "o": [
    "Bij een IQ van 0 voorspellen we een schoolresultaat van 1.008%",
    "Per IQ-punt stijging ligt het verwachte schoolresultaat 1.008% hoger",
    "1.008% van de variantie in schoolresultaat wordt verklaard door IQ",
    "De doorsnee voorspellingsfout van het model bedraagt 1.008%"
   ],
   "a": 1,
   "u": "1.008 is de richtingscoëfficiënt b1: per eenheid stijging in IQ stijgt het voorspelde schoolresultaat met 1.008 eenheden. Het intercept -22.308 is de voorspelling bij IQ = 0."
  },
  {
   "h": "h5",
   "q": "Wat drukt de Root Mean Square Error (s) uit bij een enkelvoudige lineaire regressie?",
   "o": [
    "Het percentage verklaarde variantie door het model",
    "De helling van de regressierechte",
    "De verhouding tussen MSM en MSE",
    "De standaardafwijking van de residuen, dus de doorsnee voorspellingsfout"
   ],
   "a": 3,
   "u": "De RMSE is de standaardafwijking van de residuen ten opzichte van de regressierechte. Ze geeft de doorsnee voorspellingsfout van je schattingen weer."
  },
  {
   "h": "h6",
   "q": "Een ANOVA met drie inoefenmethodes geeft een significant resultaat (p < 0.05). Wat kan je op basis hiervan nog niet zeggen?",
   "o": [
    "Welke methode precies verschilt; daarvoor is een post-hoc analyse nodig",
    "Of er een verschil is tussen de groepsgemiddelden",
    "Of de nulhypothese verworpen wordt",
    "Of de toetsingsgrootheid F groter is dan de kritieke waarde"
   ],
   "a": 0,
   "u": "ANOVA is een omnibustoets: ze toont dat er ergens een verschil is, maar niet waar. Pas met een post-hoc analyse weet je welke groep verschilt."
  },
  {
   "h": "h6",
   "q": "In een ANOVA-tabel staat bij Total df = 23 en bij Between groups df = 3. Hoeveel observaties en hoeveel groepen bevat de dataset?",
   "o": [
    "23 observaties en 3 groepen",
    "24 observaties en 3 groepen",
    "24 observaties en 4 groepen",
    "26 observaties en 4 groepen"
   ],
   "a": 2,
   "u": "df Total = n - 1, dus n = 23 + 1 = 24. df Between = r - 1, dus r = 3 + 1 = 4 groepen."
  },
  {
   "h": "h2",
   "q": "Voor een one sample t-test met n = 24 voer je een Shapiro-Wilk test uit: W(24) = 0.92, p = .047 (alfa = 5%). Wat besluit je?",
   "o": [
    "De data zijn normaal verdeeld, dus de t-test mag uitgevoerd worden",
    "De voorwaarde is voldaan omdat W dicht bij 1 ligt",
    "De t-test mag toch, omdat de centrale limietstelling bij n = 24 volstaat",
    "De data komen niet uit een normaal verdeelde populatie, dus de t-test is niet toepasbaar"
   ],
   "a": 3,
   "u": "Met p = .047 < .05 verwerp je H0 dat de data normaal verdeeld zijn. Omdat n < 30 is de voorwaarde voor de t-test dan niet voldaan."
  },
  {
   "h": "h2",
   "q": "Wat is de nulhypothese van de Shapiro-Wilk test en hoe interpreteer je de teststatistiek W?",
   "o": [
    "H0: de data komen uit een normaal verdeelde populatie; hoe dichter W bij 1, hoe beter de overeenkomst met normaliteit",
    "H0: de data komen niet uit een normaal verdeelde populatie; hoe dichter W bij 0, hoe normaler",
    "H0: de varianties van de groepen zijn gelijk; hoe groter W, hoe gelijker de varianties",
    "H0: de mediaan is gelijk aan nul; hoe dichter W bij 1, hoe groter de afwijking"
   ],
   "a": 0,
   "u": "De Shapiro-Wilk test heeft als H0 dat de populatie normaal verdeeld is. Een W dicht bij 1 wijst op een sterke overeenkomst met een normale verdeling."
  },
  {
   "h": "h3",
   "q": "Op dezelfde data vindt een ongepaarde t-test wel een significant leeftijdsverschil (p = .039), maar de Wilcoxon rangsomtest niet (p = .054). Wat concludeer je hieruit?",
   "o": [
    "De Wilcoxon rangsomtest is nauwkeuriger, dus het verschil is niet echt",
    "Een toets op een hoger meetniveau heeft meer onderscheidingsvermogen (power)",
    "De t-test maakt een fout van de eerste soort, want de medianen zijn gelijk",
    "Beide toetsen zijn ongeldig, want ze spreken elkaar tegen"
   ],
   "a": 1,
   "u": "De t-test werkt op een hoger meetniveau en is nauwkeuriger. Daardoor heeft hij meer power dan de rangsomtoets."
  },
  {
   "h": "h2",
   "q": "Een one sample t-test met testwaarde 36 geeft Mean = 36.06 en een 95% BI van het verschil met de testwaarde: Lower = -0.9947 en Upper = 1.1147. Wat is het 95% BI voor het populatiegemiddelde?",
   "o": [
    "[-0.9947 ; 1.1147]",
    "[35.0053 ; 37.1147]",
    "[35.0653 ; 37.1747]",
    "[34.9453 ; 37.0547]"
   ],
   "a": 1,
   "u": "Het BI in de output gaat over het verschil met de testwaarde 36. Tel de grenzen bij de testwaarde op: 36 + (-0.9947) = 35.0053 en 36 + 1.1147 = 37.1147. Controle: de marge is 1.0547 aan beide kanten, dus het BI is symmetrisch rond 36.06."
  },
  {
   "h": "h2",
   "q": "Hoe vraag je in SPSS een Shapiro-Wilk test aan om de normaliteit van een variabele te controleren?",
   "o": [
    "Analyze > Descriptive Statistics > Explore, en bij 'Plots' 'Normality plots with tests' aanvinken",
    "Analyze > Descriptive Statistics > Frequencies, en bij 'Charts' 'Histograms' aanvinken",
    "Analyze > Compare Means and Proportions > One-Sample T Test, en bij 'Options' normaliteit aanvinken",
    "Analyze > Nonparametric Tests > Legacy Dialogs > 2 Independent Samples"
   ],
   "a": 0,
   "u": "De Shapiro-Wilk test zit in het Explore-menu. Je vinkt bij 'Plots' de optie 'Normality plots with tests' aan."
  },
  {
   "h": "h2",
   "q": "Bij een ongepaarde t-test is de Levene's test significant (Sig. < 0.001). In de output staat bij de onderste rij df = 54.093. Hoe moet je dit lezen?",
   "o": [
    "Je gebruikt de bovenste rij, want een significante Levene's test betekent gelijke varianties",
    "Je gebruikt de onderste rij 'Equal variances not assumed', met aangepaste vrijheidsgraden",
    "De t-test is ongeldig, want het aantal vrijheidsgraden moet een geheel getal zijn",
    "Je moet overschakelen op een gepaarde t-test, want de varianties verschillen"
   ],
   "a": 1,
   "u": "Een significante Levene's test betekent dat de varianties verschillen. Dan lees je de onderste rij af, waar SPSS de vrijheidsgraden aanpast (geen geheel getal)."
  },
  {
   "h": "h3",
   "q": "Je wil het bagagegewicht (ratio) van twee onafhankelijke groepen vergelijken. Eén groep heeft n = 27 en de Shapiro-Wilk test geeft voor die groep W(27) = 0.90, p = .014. Wat doe je?",
   "o": [
    "Toch de ongepaarde t-toets uitvoeren, want de andere groep heeft n groter dan 30",
    "Een gepaarde t-toets uitvoeren op de verschilscores",
    "Het meetniveau laten zakken naar ordinaal en een Wilcoxon rangsomtest uitvoeren",
    "Een Wilcoxon rangtekentest uitvoeren, want de data zijn niet normaal"
   ],
   "a": 2,
   "u": "De normaliteitsvoorwaarde moet voor beide steekproeven gelden. Voor n = 27 is normaliteit verworpen, dus behandel je gewicht als ordinaal en gebruik je de Wilcoxon rangsomtest voor twee onafhankelijke steekproeven."
  },
  {
   "h": "h2",
   "q": "Bij een ongepaarde t-toets heeft de groep hotelgasten n = 171 en de groep campinggasten n = 14. Op welke groep(en) voer je een Shapiro-Wilk test uit om de normaliteitsvoorwaarde na te gaan?",
   "o": [
    "Alleen op de campinggasten, want enkel die groep voldoet niet aan n ≥ 30",
    "Alleen op de hotelgasten, want dat is de grootste groep",
    "Op beide groepen samen, als één gecombineerde steekproef",
    "Op de verschilscores tussen hotel- en campinggasten"
   ],
   "a": 0,
   "u": "Bij een ongepaarde t-toets doe je de Shapiro-Wilk test bij de groepen die niet aan de voorwaarde voldoen. Met n = 171 is de hotelgroep groot genoeg; de campinggroep (n = 14) niet."
  },
  {
   "h": "h2",
   "q": "Voor een gepaarde t-toets met n = 6 moet je de normaliteit nagaan. Welke stap doe je in SPSS vóór de Shapiro-Wilk test?",
   "o": [
    "Via Select cases de twee metingen in aparte groepen zetten",
    "Via Transform > Compute variable een nieuwe variabele met de verschilscores aanmaken",
    "Via Graphs > Bar een geclusterd staafdiagram van beide metingen maken",
    "Via Analyze > Frequencies de mediaan van beide metingen berekenen"
   ],
   "a": 1,
   "u": "Bij de gepaarde t-toets gaat de normaliteitsvoorwaarde over de verschilscores. Die maak je eerst aan met Compute (bv. aandacht1 - aandacht2) en daarop doe je de Shapiro-Wilk test."
  },
  {
   "h": "h3",
   "q": "Een Wilcoxon rangtekentest met n = 6 geeft eenzijdig een asymptotische p = .040 en een exacte p = .063 (alfa = 5%). Welke conclusie is correct?",
   "o": [
    "Je gebruikt de exacte p-waarde, dus het resultaat is niet significant",
    "Je gebruikt de asymptotische p-waarde, dus het resultaat is significant",
    "Beide p-waarden zijn bruikbaar, dus je kiest de kleinste",
    "Je mag geen van beide gebruiken en moet een gepaarde t-toets doen"
   ],
   "a": 0,
   "u": "De asymptotische benadering vraagt n ≥ 10. Met n = 6 mag je die niet interpreteren en laat je SPSS een exacte p-waarde berekenen; die is hier niet significant."
  },
  {
   "h": "h3",
   "q": "Via welk SPSS-menu voer je een Wilcoxon rangsomtest uit voor twee onafhankelijke steekproeven?",
   "o": [
    "Analyze > Compare Means and Proportions > Independent-Samples T Test",
    "Analyze > Nonparametric tests > Legacy dialogs > 2 related samples, met Wilcoxon aangevinkt",
    "Analyze > Nonparametric tests > Legacy dialogs > 2 independent samples, met Mann-Whitney U aangevinkt",
    "Analyze > Descriptive Statistics > Explore, met Normality plots with tests aangevinkt"
   ],
   "a": 2,
   "u": "De Wilcoxon rangsomtest is in SPSS de Mann-Whitney U test onder 2 independent samples. '2 related samples' hoort bij de Wilcoxon rangtekentest voor gepaarde data."
  },
  {
   "h": "h2",
   "q": "Een gepaarde t-toets vergelijkt aandacht voor en na de vakantie bij 300 werknemers en geeft t(299) = -15.75 met een tweezijdige p < 0.001. Welke uitspraak klopt?",
   "o": [
    "De voorwaarden zijn niet voldaan, want er is geen Shapiro-Wilk test op de verschilscores gedaan",
    "Je moet nagaan of de hypothesen overeenkomen met SPSS en eventueel 1 - p rapporteren",
    "Je moet de p-waarde eerst door 2 delen omdat SPSS tweezijdig rapporteert",
    "H0 wordt verworpen: de gemiddelde aandacht voor en na de vakantie verschilt significant"
   ],
   "a": 3,
   "u": "Met n = 300 (n ≥ 30) zijn de voorwaarden voldaan. Bij een tweezijdige toets deel je niet door 2 en controleer je de richting niet; p < 0.05 betekent dat H0 verworpen wordt."
  },
  {
   "h": "h7",
   "q": "Na het verwijderen van alcohol daalt R square van 0.153 naar 0.143. Wat betekent dit?",
   "o": [
    "Het nieuwe model verklaart iets minder variantie, maar alle overblijvende voorspellers zijn significant",
    "Het nieuwe model is ongeldig omdat de verklaarde variantie gedaald is",
    "Alcohol was toch de belangrijkste voorspeller van lichaamsgewicht",
    "Het verschil van 1% is de verklaarde variantie van sport en fastfood samen"
   ],
   "a": 0,
   "u": "Het verfijnde model verklaart 14.3% in plaats van 15.3%, dus iets minder. Sport en fastfood blijven wel significante voorspellers, zodat het model eenvoudiger is zonder veel verlies."
  },
  {
   "h": "h5",
   "q": "Hoe ga je in SPSS na of aan de normaliteitsvoorwaarde van een (enkelvoudige of meervoudige) regressie voldaan is?",
   "o": [
    "Je voert een Levene's test uit op de verklarende variabelen",
    "Je bewaart de gestandaardiseerde residuen en voert daarop een Shapiro-Wilk test uit",
    "Je berekent de verhouding tussen de grootste en kleinste variantie van y",
    "Je controleert of R square groter is dan 0.5"
   ],
   "a": 1,
   "u": "Via Save vraag je de gestandaardiseerde residuen als nieuwe variabele aan. Met Explore en 'Normality plots with tests' toets je die met Shapiro-Wilk op normaliteit."
  },
  {
   "h": "h6",
   "q": "Bij een ANOVA geeft Levene's test p = 0.020 (alfa = 5%). Wat betekent dit?",
   "o": [
    "Minstens 2 groepen hebben een significant verschillende variantie, dus de voorwaarde van gelijke varianties is geschonden",
    "Minstens 1 groepsgemiddelde verschilt significant van de andere",
    "De residuen zijn normaal verdeeld in alle groepen",
    "De varianties zijn in alle groepen gelijk, dus de ANOVA mag uitgevoerd worden"
   ],
   "a": 0,
   "u": "H0 van Levene's test stelt dat de varianties in alle groepen gelijk zijn. Met p = 0.020 < 0.05 verwerp je H0, waardoor de ANOVA eigenlijk niet uitgevoerd mag worden."
  },
  {
   "h": "h6",
   "q": "Je toetst eenzijdig of er een negatief verband is tussen alcohol en fastfood (Ha: rho < 0). Wat doe je als de richting in de SPSS-output niet overeenkomt met je hypothese?",
   "o": [
    "Je deelt de Sig. (1-tailed) door 2",
    "Je berekent 1 - p en gebruikt dat als overschrijdingskans",
    "Je vermenigvuldigt de Sig. (1-tailed) met 2",
    "Je schakelt over op een tweezijdige toets met dezelfde p-waarde"
   ],
   "a": 1,
   "u": "Bij een eenzijdige toets controleer je eerst of de richting van de correlatie overeenkomt met Ha. Is dat niet zo, dan moet je 1 - p berekenen."
  },
  {
   "h": "h4",
   "q": "Bij een chi-kwadraat afhankelijkheidstoets (df = 4) meldt SPSS: '2 cells (20%) have expected count less than 5' en 'The minimum expected count is 0,50'. Mag je de toets uitvoeren?",
   "o": [
    "Nee, want een verwachte frequentie kleiner dan 1 is nooit toegelaten",
    "Nee, want er zijn cellen met een verwachte frequentie kleiner dan 5",
    "Ja, want niet meer dan 20% van de verwachte frequenties is kleiner dan 5 en geen enkele is nul",
    "Ja, maar alleen als je overschakelt op de Kolmogorov-Smirnov test"
   ],
   "a": 2,
   "u": "Precies 20% is niet meer dan 20%, dus die voorwaarde is OK. De minimale verwachte frequentie is 0.50, dus geen enkele is nul, en met df = 4 geldt de extra eis voor df = 1 niet."
  }
 ],
 "hacks": [
  {
   "h": "algemeen",
   "kop": "Alfa, bèta, power onthouden",
   "t": "Alfa is de fout bij een correcte H0 (je verwerpt ten onrechte), bèta is de fout bij een correcte Ha (je aanvaardt ten onrechte). Power is wat overblijft van bèta: 1 min bèta, dus de kans dat je terecht H0 verwerpt wanneer Ha waar is."
  },
  {
   "h": "algemeen",
   "kop": "Zelfde of anders? Kies je toets",
   "t": "Vraag je eerst af: is er 1 groep vergeleken met een vaste waarde (one sample), dezelfde groep twee keer gemeten (gepaard) of twee losse groepen (ongepaard)? Zo weet je meteen welke t-toets past."
  },
  {
   "h": "algemeen",
   "kop": "Gepaard of niet, dat kies je eerst",
   "t": "Kies eerst het meetniveau: nominaal (categorie ja of nee) wijst op een proportietest, ordinaal wijst op een Wilcoxontoets. Kijk daarna of de steekproeven gepaard (tweemaal dezelfde eenheden, dus rangtekentest) of ongepaard (twee losse groepen, dus rangsomtest) zijn."
  },
  {
   "h": "algemeen",
   "kop": "Afhankelijk versus verdeling",
   "t": "Twee variabelen samen die je vergelijkt, dat is de Afhankelijkheidstoets (hangen ze samen?). Een variabele die je vergelijkt met vaste percentages, dat is de Verdelingstoets. Meet je minstens ordinaal en toets je tegen een hele theoretische verdeling zoals normaal of uniform, denk dan aan Kolmogorov-Smirnov."
  },
  {
   "h": "algemeen",
   "kop": "Nul betekent geen verband",
   "t": "Onthoud dat H0: β1 = 0 altijd 'geen helling, dus geen lineair verband' betekent. Verwerp je H0, dan besluit je dat x en y wel lineair samenhangen in de populatie."
  },
  {
   "h": "algemeen",
   "kop": "Meetniveau kiest je toets",
   "t": "Laat het meetniveau je toets bepalen: ratio of interval met een verband geeft Pearson, ordinaal met een verband geeft Spearman of Kendall, en drie of meer ongepaarde groepen op een ratio-uitkomst geeft ANOVA. Onthoud ook: p kleiner dan alfa betekent H0 verwerpen."
  }
 ],
 "theorie": [
  {
   "h": "h1",
   "kop": "Kernpunten",
   "items": [
    "Significantietoets in 4 stappen: formuleer H0 en Ha, bereken de toetsingsgrootheid, bereken p, formuleer de conclusie in APA-stijl.",
    "z-toets: toets voor het populatiegemiddelde wanneer de populatiestandaardafwijking gekend is.",
    "Nulhypothese H0: stelt dat het populatiegemiddelde gelijk is aan de veronderstelde waarde µ0.",
    "Alternatieve hypothese Ha: kan µ kleiner dan, groter dan of ongelijk aan µ0 stellen (eenzijdig of tweezijdig).",
    "Overschrijdingskans p: de kans op de gevonden data of extremer, verondersteld dat H0 waar is.",
    "Beslissingsregel: is p kleiner dan of gelijk aan alfa dan H0 verwerpen, is p groter dan alfa dan H0 aanvaarden.",
    "Gepaarde steekproeven (paired samples): twee herhaalde metingen bij dezelfde eenheden, bijvoorbeeld voor en na.",
    "Ongepaarde steekproeven (unpaired samples): metingen bij verschillende, losstaande groepen.",
    "Fout van de eerste soort (alfa): de kans dat H0 verworpen wordt terwijl H0 eigenlijk correct is.",
    "Fout van de tweede soort (bèta): de kans dat H0 aanvaard wordt terwijl Ha eigenlijk correct is.",
    "Power of onderscheidingsvermogen (1 min bèta): de kans dat H0 verworpen wordt terwijl Ha ook echt correct is.",
    "Onderscheidingsvermogen meet hoe gevoelig de toets is om een verschil, daling of stijging te detecteren.",
    "Betrouwbaarheidsinterval: kan gebruikt worden om H0 te aanvaarden of te verwerpen op basis van de gevonden marge.",
    "Conclusie in APA-stijl: rapporteer de beslissing samen met de toetsingsgrootheid z en de overschrijdingskans p."
   ]
  },
  {
   "h": "h2",
   "kop": "Kernpunten",
   "items": [
    "z-test: toets voor 1 steekproefgemiddelde wanneer sigma bekend is.",
    "t-test: toets voor 1 steekproefgemiddelde wanneer sigma onbekend is en geschat wordt met s.",
    "one sample t-test: vergelijkt het gemiddelde van 1 steekproef met een vaste referentiewaarde mu0.",
    "Gepaarde t-test: past een 1-steekproef t-procedure toe op de verschilscores van twee metingen bij dezelfde eenheden.",
    "Ongepaarde t-test: vergelijkt de gemiddelden van twee onafhankelijke steekproeven.",
    "Vrijheidsgraden: bij de t-test gelijk aan n min 1, waardoor er voor elke n een andere t-verdeling is.",
    "Nulhypothese H0: stelt dat het gemiddelde gelijk is aan mu0 (of dat het verschil nul is).",
    "Alternatieve hypothese HA: kan eenzijdig (groter dan of kleiner dan) of tweezijdig (verschillend van) zijn.",
    "Overschrijdingskans p: de kans op de geobserveerde of extremere data onder H0, vergeleken met alfa.",
    "Beslisregel: p kleiner dan alfa betekent H0 verwerpen, p groter dan alfa betekent H0 aanvaarden.",
    "Voorwaarde t-test: n groter of gelijk aan 30 of de (verschil)data is normaal verdeeld.",
    "Voorwaarde ongepaarde t-test: n1 en n2 elk minstens 30, of beide steekproeven komen uit een normaal verdeelde populatie.",
    "Betrouwbaarheidsinterval: als de getoetste waarde niet in het BI ligt, wordt H0 verworpen.",
    "Onderscheidingsvermogen (power): de kans om een reeel effect als significant te detecteren."
   ]
  },
  {
   "h": "h3",
   "kop": "Kernpunten",
   "items": [
    "One sample proportietest: toets voor 1 steekproef met een nominale variabele om een proportie te vergelijken met een verwachte waarde p0.",
    "Two samples proportietest: toets voor 2 ongepaarde steekproeven met een nominale variabele om twee proporties met elkaar te vergelijken.",
    "Voorwaarde proportietest: het aantal successen #p en het aantal mislukkingen #q moeten elk minstens 10 zijn.",
    "Nulhypothese proportietest: bij een steekproef stelt H0 dat p gelijk is aan p0, bij twee steekproeven dat p1 min p2 gelijk is aan 0.",
    "Wilcoxon rangsomtest: niet-parametrische toets voor 2 ongepaarde steekproeven op ordinaal niveau, of interval/ratio data die niet aan de ongepaarde t-test voorwaarden voldoen.",
    "Wilcoxon rangtekentest: niet-parametrische toets voor 2 gepaarde steekproeven op ordinaal niveau, of interval/ratio data die niet aan de gepaarde t-test voorwaarden voldoen.",
    "Voorwaarde Wilcoxon rangsomtest: beide steekproeven moeten minstens 10 observaties bevatten.",
    "Voorwaarde Wilcoxon rangtekentest: de steekproef moet minstens 10 observaties bevatten en paren met verschilscore 0 tellen niet mee.",
    "Ongepaarde steekproeven: twee losse groepen die onafhankelijk van elkaar gemeten zijn, zoals kinderen uit twee verschillende scholen.",
    "Gepaarde steekproeven: dezelfde eenheden die tweemaal gemeten worden, zoals hartslag voor en na een filmpje.",
    "Beslisregel: als de p-waarde groter is dan het significantieniveau alfa wordt H0 aanvaard, is de p-waarde kleiner dan alfa dan wordt H0 verworpen.",
    "Betrouwbaarheidsinterval en beslissing: ligt de hypothesewaarde binnen het BI dan wordt H0 aanvaard, ligt ze erbuiten dan wordt H0 verworpen.",
    "Verband BI en alfa: een tweezijdig BI van bijvoorbeeld 95% komt overeen met een tweezijdige alfa van 5% of een eenzijdige alfa van 2.5%."
   ]
  },
  {
   "h": "h4",
   "kop": "Kernpunten",
   "items": [
    "Chi-kwadraat afhankelijkheidstoets: gaat na of er een significant verband bestaat tussen twee variabelen waarbij minstens een variabele op nominaal niveau gemeten wordt.",
    "Chi-kwadraat verdelingstoets: gaat na of de verdeling van een op nominaal niveau gemeten variabele significant afwijkt van een theoretische verdeling.",
    "Nulhypothese afhankelijkheidstoets: de twee variabelen zijn stochastisch onafhankelijk; de alternatieve hypothese stelt dat ze stochastisch afhankelijk zijn.",
    "Nulhypothese verdelingstoets: de waargenomen verdeling komt overeen met de opgegeven theoretische verdeling of percentages.",
    "Verwachte frequentie: de frequentie die je onder de nulhypothese verwacht, bij de verdelingstoets berekend als proportie maal steekproefomvang n.",
    "Voorwaarde 20%-regel: zodra er meer dan 1 vrijheidsgraden zijn, mag hoogstens een vijfde van de verwachte frequenties onder 5 uitkomen.",
    "Strenge eis bij df gelijk aan 1: dan moet elke verwachte celfrequentie groter of gelijk aan 5 zijn.",
    "Tweede voorwaarde chi-kwadraat: geen enkele verwachte frequentie mag gelijk zijn aan nul.",
    "Vrijheidsgraden afhankelijkheidstoets: df is (r min 1) maal (k min 1), met r rijen en k kolommen.",
    "Vrijheidsgraden verdelingstoets: df is (k min 1), met k het aantal klassen of categorieen.",
    "Kolmogorov-Smirnov test: gaat na of de verdeling van een minstens ordinaal gemeten variabele significant afwijkt van een theoretische verdeling.",
    "KS-nulhypothese: de afwijking tussen de geobserveerde verdeling en de referentieverdeling is niet groter dan wat je bij toevallige steekproeftrekking uit die laatste mag verwachten.",
    "KS-werkwijze: een twee-aan-twee vergelijking tussen waargenomen en verwachte cumulatieve frequenties, waarbij het maximale absolute verschil beslissend is.",
    "Voorwaarde Kolmogorov-Smirnov: de steekproefomvang moet minstens 35 bedragen (n groter of gelijk aan 35)."
   ]
  },
  {
   "h": "h5",
   "kop": "Kernpunten",
   "items": [
    "Regressierechte (beschrijvend): beschrijving van een waargenomen lineair verband waarbij steekproef gelijk is aan populatie.",
    "Regressie-analyse (inferentie): een steekproef gebruiken om populatiewaarden te schatten.",
    "Populatieregressielijn: het werkelijke verband μy = β0 + β1x dat je met de steekproef wil schatten.",
    "Regressielijn als schatter: de berekende lijn schat de werkelijke regressielijn voor de populatie.",
    "β0 (intercept): het snijpunt van de populatieregressielijn met de y-as, geschat door b0.",
    "β1 (helling): de richtingscoëfficiënt van de populatieregressielijn, geschat door b1.",
    "b0 en b1: de schatters die op basis van de steekproef de populatieparameters β0 en β1 benaderen.",
    "Nulhypothese (H0: β1 = 0): stelt dat er geen lineair verband is tussen x en y in de populatie.",
    "Alternatieve hypothese (HA: β1 ≠ 0): stelt dat er wel een lineair verband bestaat.",
    "Determinatiecoëfficiënt (r²): de proportie minder voorspellingsfouten van y wanneer x gekend is.",
    "Uitschieters en invloedrijke waarnemingen: waarnemingen die de regressie ongeldig kunnen maken.",
    "F-toets bij regressie: toetst het model, met de relatie F = t² ten opzichte van de t-toets over de helling."
   ]
  },
  {
   "h": "h6",
   "kop": "Kernpunten",
   "items": [
    "Pearson's correlatietest: toets voor een lineair verband tussen twee variabelen op interval- of ratio-niveau.",
    "Voorwaarde Pearson: de data zijn bivariaat normaal verdeeld of de steekproefomvang n is groter dan 25.",
    "Rangcorrelatietesten: Spearman en Kendall, gebruikt wanneer beide variabelen op ordinale schaal gemeten zijn.",
    "Voorwaarde rangcorrelatie: de steekproefomvang n is minstens 10.",
    "Spearman (rs): rangcorrelatiecoefficient met nulhypothese rs gelijk aan 0.",
    "Kendall (tau): rangcorrelatiecoefficient gebaseerd op concordante en discordante paren, met nulhypothese tau gelijk aan 0.",
    "Nulhypothese correlatie: er is geen verband (r, rs of tau gelijk aan 0); de alternatieve hypothese stelt een verband.",
    "ANOVA: toets om drie of meer ongepaarde groepsgemiddelden te vergelijken op een ratio-variabele.",
    "Design ANOVA: een categorische variabele met meerdere groepen (ongepaarde steekproeven) en een uitkomst op ratio-niveau.",
    "Nulhypothese ANOVA: er is geen verschil tussen de groepsgemiddelden; HA stelt dat minstens 1 gemiddelde verschilt.",
    "F-toets: de toetsingsgrootheid van ANOVA, met vrijheidsgraden (aantal groepen min 1) en (totale n min aantal groepen).",
    "Beslissingsregel p-waarde: verwerp H0 wanneer de p-waarde kleiner is dan alfa (bijvoorbeeld 0.05).",
    "Beslissingsregel kritieke waarde: verwerp H0 wanneer de absolute geobserveerde toetsingsgrootheid groter is dan de kritieke waarde."
   ]
  }
 ],
 "hardPerHoofdstuk": {
  "h1": 1,
  "h2": 2,
  "h3": 2,
  "h4": 2,
  "h5": 1,
  "h6": 2
 }
};
