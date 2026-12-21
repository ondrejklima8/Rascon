// Čeština je výchozí jazyk a vzor struktury pro ostatní jazyky.
// Typ Dictionary se odvozuje z tohoto souboru (viz ../types.ts).
// {yearsOfExperience} se dopočítá (aktuální rok − 2008).

const cs = {
  "nav": [
    "O nás",
    "Služby",
    "Realizace",
    "Reference",
    "Kontakt"
  ],
  "title": "Stavíme na",
  "words": [
    "důvěře.",
    "zkušenostech.",
    "lidech.",
    "přípravě."
  ],
  "claim": [
    "Hledáme ",
    "řešení",
    ", ne výmluvy."
  ],
  "intro": "Generální dodavatel pro retail, kanceláře a průmyslové prostory",
  // Sekce O nás: nadpis na dvou řádcích a odstavce textu (libovolný počet).
  "about": {
    "title": [
      "Stavby známe",
      "z obou stran"
    ],
    "text": [
      "Dlouhá léta jsme pracovali přímo na straně investora. V obchodních řetězcích jsme měli na starosti výstavbu, rekonstrukce i každodenní provoz prodejen. Víme, co obnáší příprava projektu, schvalování investic, hlídání rozpočtu i odpovědnost za včasné otevření.",
      "Na dodavatelích jsme vždy oceňovali především otevřené jednání, spolehlivost a schopnost přijít s řešením, když něco nešlo podle plánu. Stejně dnes přistupujeme i k vám.",
      "Do náročných projektů se pouštíme rádi, ale známe své možnosti. Pokud něco nedokážeme splnit, řekneme vám to na rovinu hned na začátku. Záleží nám na tom, abyste se na nás obrátili i příště."
    ]
  },
  "stats": [
    [
      "{yearsOfExperience}",
      "Let zkušeností týmu"
    ],
    [
      "2022",
      "Založeno"
    ],
    [
      "83",
      "Dokončených projektů"
    ],
    [
      "Celá ČR",
      "Působnost po celé republice"
    ]
  ],
  "serviceTitle": "Co děláme",
  "services": [
    "Retail",
    "Kanceláře a průmyslové prostory",
    "Demolice"
  ],
  "scope": "Přebíráme kompletní realizace na klíč i samostatné etapy.",
  "team": "Zajišťujeme veškeré stavební a technologické profese – stavíme vlastním týmem a na specializované činnosti nasazujeme dlouhodobě ověřené subdodavatele.",
  "entrances": [
    "Dveře prodejny",
    "Dveře budovy RASCON"
  ],
  "answers": [
    [
      "Nejdřív se ptáme, kdy otevíráte a kdy potřebujete začít navážet zboží. Od těchto termínů plánujeme celou realizaci.",
      "Zajišťujeme kompletní fit-out nových prodejen i přestavby těch stávajících. Pracujeme i za plného provozu obchodních center."
    ],
    [
      "Vybudujeme vám kompletně nové kanceláře, rozšíříme ty stávající nebo je přizpůsobíme menšímu týmu.",
      "Postaráme se o příčky, podlahy, podhledy, technické rozvody, osvětlení, nábytek i vybavení interiéru.",
      {
        "text": "Pokud si přejete, připravíme vám kanceláře do posledního detailu.",
        "emphasis": "Od první příčky po poslední květinu."
      },
      "Realizujeme také rekonstrukce a stavební úpravy průmyslových prostor, šaten, sociálních zařízení a provozního zázemí."
    ],
    [
      "Bouráme příčky, demontujeme zařízení a vyklízíme celé provozy. Jednotky uvádíme do stavu Shell & Core přesně podle technických podmínek pronajímatele – od vybourání podlah na požadovanou výšku až po šetrnou demontáž nájemnických rozvodů a vzduchotechniky."
    ]
  ],
  "work": [
    "Naše práce",
    "Galerie",
    "Seznam"
  ],
  "referenceRequest": [
    "Tohle je jen část našich realizací.",
    "Rádi vám pošleme reference na podobné zakázky.",
    "Vyžádat si reference",
    "Žádost o reference"
  ],
  "contact": {
    "title": "Pošlete nám zadání.",
    "meeting": "Nebo se pojďme potkat.",
    "start": "Pro začátek stačí místo, přibližná plocha, popis prací a požadovaný termín předání.",
    "project": "Pokud už máte projekt, přiložte ho k e-mailu. Rádi se spojíme s vaším architektem nebo projektantem. Dokumentaci pro vás mohou připravit také naši partneři.",
    "position": "Jednatel a hlavní projektový manažer",
    "companyId": "IČO",
    "vatId": "DIČ",
    "back": "Zpět nahoru"
  },
  // Texty realizací na hlavní stránce. Neměnné údaje (rok, plocha, počet fotek) jsou v src/data/projects.ts.
  // Nepovinná pole (location, duration, scope) se při absenci nezobrazí. Musí být ve všech jazycích stejně.
  "projects": {
    "ca": {
      "type": "Demolice eskalátoru",
      "location": "Pardubice",
      "text": "Demolice eskalátoru v prodejně C&A v obchodním centru Pyramida v Pardubicích."
    },
    "hervis": {
      "type": "Předání jednotky ve stavu Shell & Core",
      "text": "Pro Hervis jsme připravili prázdnou obchodní jednotku k předání. Právě tak měl prostor podle zadání vypadat."
    },
    "lagardere": {
      "type": "Výstavba pekárny",
      "location": "Liberec",
      "text": "Výstavba pekárny pro Lagardère na libereckém nádraží."
    },
    "hamleys": {
      "type": "Demolice eskalátoru",
      "location": "Praha",
      "text": "Demolice eskalátoru v hračkářství Hamleys v ulici Na Příkopě v Praze."
    },
    "intersport": {
      "type": "Propojení dvou jednotek",
      "location": "Galerie Teplice",
      "text": "Dvě obchodní jednotky jsme uvedli do stavu Shell & Core. Vybourali jsme příčky a oba prostory spojili v jednu větší prodejnu. Zhotovili jsme podlahy i zázemí a instalovali rozvody vody, vzduchotechniku a elektrický rozvaděč. Nábytek jsme demontovali v původní prodejně a přestěhovali o dvě patra níž do nové."
    },
    "centralMost": {
      "type": "Rekonstrukce toalet",
      "location": "Most",
      "text": "Ve druhém patře u food courtu jsme zrekonstruovali toalety, umývárny i přebalovací koutek. Vyměnili jsme obklady, dlažbu, kabinky, strop a osvětlení."
    },
    "centralBistro": {
      "location": "Central Most",
      "text": "Ještě před založením RASCONu se členové našeho týmu podíleli na přestavbě jídelní zóny Central Bistro. Vzniklo tu posezení u knihovny, barové pulty i dětský koutek."
    }
  },
  "projectKinds": {
    "rascon": "Zakázka RASCONu",
    "team": "Zkušenost týmu"
  },
  "projectFacts": {
    "area": "Plocha",
    "duration": "Doba realizace",
    "scope": "Rozsah dodávky"
  },
  "ui": [
    "Přejít na obsah",
    "Úvod",
    "Hlavní navigace",
    "Menu",
    "Zavřít menu",
    "Zobrazit celou fotografii",
    "Předchozí fotografie",
    "Další fotografie",
    "Fotografie realizací",
    "Zobrazení realizací",
    "Zobrazit realizaci",
    "Detail realizace",
    "Zavřít detail",
    "Další služba",
    "Čas pořízení snímku",
    "Jazyk",
    "Karusel"
  ],
  "description": "Generální dodavatel pro retail, kanceláře a průmyslové prostory po celé ČR. Stavíme prodejny na klíč, rekonstruujeme komerční prostory a zajišťujeme demolice i předání ve stavu Shell & Core.",
  "clients": [
    "Reference",
    "Naši klienti"
  ],
  "animation": [
    "Animace stavby",
    "Animace služby",
    "Přehrát znovu"
  ],
  "office": [
    "Vzduchotechnika",
    "Podhled"
  ],
  "privacy": [
    "Zavřít",
    "Cookies",
    "Tento web nepoužívá cookies. Návštěvnost neměříme a nezobrazujeme reklamu.",
    "Jazyk, který si vyberete, si pamatujeme ve vašem prohlížeči, aby se web příště otevřel ve stejném jazyce. Nejde o cookies a nic jiného neukládáme.",
    "Naše profily na sociálních sítích se otevřou až po kliknutí. Pak platí pravidla dané sítě."
  ],
  "photoAlts": [
    "Eskalátory v pardubickém obchodním centru před demolicí",
    "Prodejní plocha s odkrytým potrubím vzduchotechniky",
    "Prodejní pult a vitrína v nové pekárně na libereckém nádraží",
    "Pracovníci nad odkrytým eskalátorem v pražském Hamleys",
    "Vstup do nové prodejny INTERSPORT v Galerii Teplice",
    "Pánské toalety",
    "Posezení u knihovny pod dřevěnými trámy"
  ],
  "albums": {
    "credit": "Foto",
    "wc": [
      "Pánské toalety",
      "Bezbariérové WC s přebalovacím koutkem",
      "Úklidová místnost",
      "Dámské toalety"
    ],
    "bistro": [
      "Posezení u knihovny pod dřevěnými trámy",
      "Zelené lavice pod závěsnými rostlinami",
      "Stoly a barový pult s červenými stoličkami",
      "Jídelní zóna s dřevěnou konstrukcí a zelení",
      "Červená křesla pod závěsnými svítidly",
      "Čtenářský koutek vedle knihovny",
      "Posezení u stěny s hodinami",
      "Dětský koutek s barevnou herní plochou",
      "Průchod mezi jídelními zónami",
      "Detail závěsných svítidel nad barem"
    ]
  },
  "servicePage": {
    "label": "Služby",
    "jump": "Jak postupujeme",
    "process": "Postup prací",
    "drawing": "Ilustrační výkres",
    "next": "Přejít na další fázi",
    "nextShort": "Další fáze",
    "phases": "Fáze prací",
    "faq": "Časté dotazy",
    "photo": "Foto",
    "enlarge": "Zvětšit fotografii",
    "close": "Zavřít",
    "detail": "Detail fotografie",
    "office": "KANCELÁŘ",
    "locker": "ŠATNA",
    "more": [
      "Více o retailu",
      "Více o kancelářích a průmyslových prostorech",
      "Více o demolicích"
    ]
  },
  "homeSeo": {"title": "RASCON Construction | Generální dodavatel prodejen a kanceláří", "description": "Stavíme a přestavujeme prodejny, kanceláře a průmyslové prostory po celé ČR. Zajistíme celou realizaci i jednotlivé etapy."}
};

export default cs;
