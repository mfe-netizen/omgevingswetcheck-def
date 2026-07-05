import { Activity } from "./types";

export const ACTIVITIES: Activity[] = [
  {
    id: "dakkapel",
    label: "Dakkapel plaatsen",
    description: "Een dakkapel vergoot de beloopbare ruimte op je zolderverdieping.",
    iconName: "Home",
    questions: [
      {
        id: "locatie",
        text: "Op welk dakvlak van de woning komt de dakkapel?",
        options: [
          { v: "achter", label: "Achterdakvlak of een zijdakvlak dat niet naar de weg of openbaar groen is gekeerd" },
          { v: "voor", label: "Voordakvlak of een zijdakvlak dat wel naar de weg of openbaar groen is gekeerd" }
        ]
      },
      {
        id: "monument",
        text: "Is het gebouw een monument of ligt het in een beschermd stads- of dorpsgezicht?",
        options: [
          { v: "nee", label: "Nee, het is een reguliere woning" },
          { v: "ja", label: "Ja, het is een monument of beschermd gezicht" }
        ]
      },
      {
        id: "maten",
        text: "Voldoet de dakkapel aan de standaardmaten? (Plat dak, max. 1.75m hoog, onderzijde tussen 0.5m en 1m boven de dakvoet, bovenzijde minimaal 0.5m onder de nok, zijkanten minimaal 0.5m vanaf de rand)",
        options: [
          { v: "ja", label: "Ja, hij voldoet aan al deze maatvoeringen" },
          { v: "nee", label: "Nee, hij wijkt af of ik weet het niet zeker" }
        ]
      }
    ]
  },
  {
    id: "schutting",
    label: "Schutting of muur",
    description: "Een schutting, tuinmuur of andere erfafscheiding om je privacy te waarborgen.",
    iconName: "Fence",
    questions: [
      {
        id: "locatie",
        text: "Waar op je perceel komt de erfafscheiding te staan?",
        options: [
          { v: "achter", label: "Achter de voorgevellijn (achtertuin of zijtuin niet grenzend aan de weg)" },
          { v: "voor", label: "Voor de voorgevellijn (in de voortuin of direct aan de straat)" }
        ]
      },
      {
        id: "hoogte",
        text: "Hoe hoog wordt de erfafscheiding?",
        options: [
          { v: "laag", label: "Maximaal 1 meter hoog (voor de gevel) of maximaal 2 meter hoog (achter de gevel)" },
          { v: "hoog", label: "Hoger dan 1 meter (voor de gevel) of hoger dan 2 meter (achter de gevel)" }
        ]
      },
      {
        id: "monument",
        text: "Is je woning een monument of gelegen in een rijksbeschermd gezicht?",
        options: [
          { v: "nee", label: "Nee" },
          { v: "ja", label: "Ja" }
        ]
      }
    ]
  },
  {
    id: "bijgebouw",
    label: "Schuur of bijgebouw",
    description: "Een vrijstaande berging, tuinhuis, garage of hobbyschuur in de tuin.",
    iconName: "Warehouse",
    questions: [
      {
        id: "locatie",
        text: "Komt het bijgebouw in het achtererfgebied te staan?",
        options: [
          { v: "ja", label: "Ja, in het achtererfgebied (minimaal 1 meter achter de voorgevel)" },
          { v: "nee", label: "Nee, (deels) in de voortuin of aan de straatzijde" }
        ]
      },
      {
        id: "oppervlakte",
        text: "Wat wordt de totale oppervlakte van al je bijgebouwen samen na deze bouw?",
        options: [
          { v: "klein", label: "Minder dan 50 m²" },
          { v: "midden", label: "Tussen de 50 m² en 150 m²" },
          { v: "groot", label: "Meer dan 150 m²" }
        ]
      },
      {
        id: "hoogte",
        text: "Wat wordt de maximale hoogte van de schuur?",
        options: [
          { v: "laag", label: "Maximaal 3 meter hoog" },
          { v: "midden", label: "Hoger dan 3 meter, maar lager dan 5 meter en voorzien van een schuin dak" },
          { v: "hoog", label: "Hoger dan 5 meter" }
        ]
      },
      {
        id: "monument",
        text: "Heeft je woning een monumentale status of ligt het in een beschermd gebied?",
        options: [
          { v: "nee", label: "Nee" },
          { v: "ja", label: "Ja" }
        ]
      }
    ]
  },
  {
    id: "aanbouw",
    label: "Aanbouw of uitbouw",
    description: "Een uitbreiding van je woonkamer of keuken direct vast aan je woning.",
    iconName: "Maximize",
    questions: [
      {
        id: "locatie",
        text: "Waar komt de aanbouw aan je woning?",
        options: [
          { v: "achter", label: "Aan de achtergevel of aan een zijgevel die niet aan openbaar gebied grenst" },
          { v: "voor", label: "Aan de voorgevel of aan een zijgevel die direct grenst aan straat of groen" }
        ]
      },
      {
        id: "diepte",
        text: "Hoe diep wordt de aan- of uitbouw (gemeten vanaf de oorspronkelijke gevel)?",
        options: [
          { v: "ondiep", label: "Maximaal 4 meter diep" },
          { v: "diep", label: "Dieper dan 4 meter" }
        ]
      },
      {
        id: "hoogte",
        text: "Hoe hoog wordt de aanbouw?",
        options: [
          { v: "laag", label: "Maximaal 30 cm boven de grens van de eerste verdiepingsvloer (of max 5m totaal)" },
          { v: "hoog", label: "Hoger dan de eerste verdieping of hoger dan 5 meter" }
        ]
      },
      {
        id: "monument",
        text: "Is er sprake van een monument of beschermd gezicht?",
        options: [
          { v: "nee", label: "Nee" },
          { v: "ja", label: "Ja" }
        ]
      }
    ]
  },
  {
    id: "overkapping",
    label: "Overkapping of veranda",
    description: "Een overkapping aan huis of los in de tuin om droog buiten te zitten.",
    iconName: "Tent",
    questions: [
      {
        id: "oppervlakte",
        text: "Hoe groot wordt de geplande overkapping?",
        options: [
          { v: "klein", label: "Maximaal 30 m²" },
          { v: "groot", label: "Groter dan 30 m²" }
        ]
      },
      {
        id: "hoogte",
        text: "Hoe hoog wordt de overkapping op het hoogste punt?",
        options: [
          { v: "laag", label: "Maximaal 3 meter hoog" },
          { v: "hoog", label: "Hoger dan 3 meter" }
        ]
      },
      {
        id: "erfgrens",
        text: "Hoe dicht komt de overkapping bij de erfgrens met de buren?",
        options: [
          { v: "dicht", label: "Binnen 1 meter van de erfgrens" },
          { v: "ver", label: "Op 1 meter of meer afstand van de erfgrens" }
        ]
      }
    ]
  },
  {
    id: "zonnepanelen",
    label: "Zonnepanelen",
    description: "Zonnepanelen op een schuin of plat dak om je eigen stroom op te wekken.",
    iconName: "Sun",
    questions: [
      {
        id: "dak",
        text: "Hoe worden de panelen gemonteerd?",
        options: [
          { v: "schuin", label: "Op een schuin dak (vlak liggend, binnen de randen van het dakvlak)" },
          { v: "plat", label: "Op een plat dak (hoek minder dan 35 graden, voldoende afstand tot de dakrand)" },
          { v: "veldfunctie", label: "Op een constructie op de grond (veldfunctie)" }
        ]
      },
      {
        id: "monument",
        text: "Betreft het een rijksmonument of een beschermd stads- of dorpsgezicht?",
        options: [
          { v: "nee", label: "Nee" },
          { v: "ja", label: "Ja" }
        ]
      }
    ]
  },
  {
    id: "airco",
    label: "Airco of warmtepomp",
    description: "Het plaatsen van een buitenunit voor koeling of verwarming.",
    iconName: "Wind",
    questions: [
      {
        id: "plaatsing",
        text: "Waar komt de buitenunit van de airco of warmtepomp?",
        options: [
          { v: "achter", label: "Op de grond of aan een achtergevel" },
          { v: "voor", label: "Aan de voorgevel of zijgevel grenzend aan de straat" }
        ]
      },
      {
        id: "geluid",
        text: "Voldoet de unit aan de geluidseisen (maximaal 40 dB geluid op de erfgrens)?",
        options: [
          { v: "ja", label: "Ja, de unit is fluisterstil of staat ver genoeg van de buren" },
          { v: "nee", label: "Nee, of dat weet ik niet zeker" }
        ]
      },
      {
        id: "monument",
        text: "Is je woning een beschermd monument?",
        options: [
          { v: "nee", label: "Nee" },
          { v: "ja", label: "Ja" }
        ]
      }
    ]
  },
  {
    id: "zwembad",
    label: "Zwembad of vijver",
    description: "Een zwembad, jacuzzi of grote vijver in je tuin.",
    iconName: "Waves",
    questions: [
      {
        id: "type",
        text: "Hoe wordt het zwembad gerealiseerd?",
        options: [
          { v: "bovengronds", label: "Bovengronds (verplaatsbaar of tijdelijk frame)" },
          { v: "ingegraven", label: "Ingegraven (permanent beton of polyester bad)" }
        ]
      },
      {
        id: "overkapping",
        text: "Komt er een vaste overkapping of koepel over het zwembad?",
        options: [
          { v: "nee", label: "Nee, het zwembad blijft open" },
          { v: "ja", label: "Ja, een vaste overkapping" }
        ]
      },
      {
        id: "locatie",
        text: "Waar komt het zwembad te liggen?",
        options: [
          { v: "achter", label: "Geheel in het achtererfgebied" },
          { v: "voor", label: "In de voortuin of zijtuin grenzend aan de straat" }
        ]
      }
    ]
  },
  {
    id: "boom",
    label: "Boom kappen",
    description: "Het weghalen of ingrijpend snoeien van een boom op je perceel.",
    iconName: "Trees",
    questions: [
      {
        id: "stamomtrek",
        text: "Wat is de stamomtrek van de boom (gemeten op 1,30 meter hoogte)?",
        options: [
          { v: "dun", label: "Minder dan 30 centimeter omtrek (diameter ± 10 cm)" },
          { v: "dik", label: "30 centimeter omtrek of meer" }
        ]
      },
      {
        id: "waardevol",
        text: "Staat de boom op een lijst van monumentale of waardevolle bomen van de gemeente?",
        options: [
          { v: "nee", label: "Nee, voor zover bekend niet" },
          { v: "ja", label: "Ja, dit is een beschermde boom" }
        ]
      }
    ]
  },
  {
    id: "oprit",
    label: "Oprit of uitweg",
    description: "Het aanleggen van een parkeerplaats of uitrit naar de openbare weg.",
    iconName: "Car",
    questions: [
      {
        id: "openbaar",
        text: "Moet er een aanpassing aan de stoeprand of openbare weg worden gedaan (uitweg)?",
        options: [
          { v: "ja", label: "Ja, er moet een inrit/verlaging van de stoep komen" },
          { v: "nee", label: "Nee, de inrit sluit aan op een bestaande inrit of er is geen weg-aanpassing nodig" }
        ]
      },
      {
        id: "verharding",
        text: "Komt de bestrating in de voortuin te liggen?",
        options: [
          { v: "ja", label: "Ja, we verharden een aanzienlijk deel van de voortuin" },
          { v: "nee", label: "Nee, achtertuin of alleen klein pad" }
        ]
      }
    ]
  }
];
