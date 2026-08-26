const {
    Client,
    GatewayIntentBits,
    REST,
    Routes,
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    AttachmentBuilder
} = require('discord.js');

const { createCanvas } = require('canvas');
require('dotenv').config();


// ======================================================
// CONFIG
// ======================================================

const MAX_PLAYERS = 8;
const BUNKER_CAPACITY = 2;


// ======================================================
// BOT
// ======================================================

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds
    ]
});

const games = new Map();
const votes = new Map();


// ======================================================
// RUNDY
// ======================================================

const rounds = [
    'Dane osobowe',
    'Zawód',
    'Stan zdrowia',
    'Charakter',
    'Fobia',
    'Hobby',
    'Bagaż',
    'Tajemnica',
    'Informacja dodatkowa'
];


// ======================================================
// KOLORY KART
// ======================================================

const cardThemes = [
    { main: '#C8A11D', light: '#E0BD39' },
    { main: '#D3A514', light: '#E7C340' },
    { main: '#A93B32', light: '#C55247' },
    { main: '#765085', light: '#9065A0' },
    { main: '#854D7E', light: '#9D6796' },
    { main: '#5B7835', light: '#78944A' },
    { main: '#345C8C', light: '#4875AA' },
    { main: '#6B4E3D', light: '#8A6953' },
    { main: '#AF791D', light: '#CE9630' }
];


// ======================================================
// HISTORIE
// ======================================================

const gameStories = [

    {
        title: '☢️ CISZA PO WOJNIE',

        intro:
            'Trzy dni temu świat przestał odpowiadać. Najpierw zniknęły sieci komórkowe, później internet, a kilka godzin później nad największymi miastami pojawiły się błyski. Nikt w bunkrze nie wie, kto rozpoczął wojnę ani czy ktokolwiek ją wygrał.',

        known:
            'Na powierzchni wykryto promieniowanie. Część infrastruktury została zniszczona, a ostatnia odebrana wiadomość radiowa mówiła o masowej ewakuacji.',

        unknown:
            'Nie wiadomo, które państwa nadal istnieją, czy promieniowanie zacznie spadać ani czy w okolicy są inni ocaleni.'
    },

    {
        title: '🦠 OSTATNIA TRANSMISJA',

        intro:
            'Wszystko zaczęło się od krótkich nagrań ludzi przewracających się na ulicach. Po dwóch tygodniach zamknięto granice, po trzech przestały działać szpitale. Wasza grupa weszła do bunkra kilka godzin przed całkowitym zerwaniem komunikacji.',

        known:
            'Choroba przenosi się między ludźmi, ale sposób transmisji nie został jednoznacznie ustalony. Niektóre osoby przechodzą zakażenie prawie bezobjawowo.',

        unknown:
            'Nie wiadomo, czy istnieje odporność, lekarstwo lub szczepionka. Nie wiadomo również, czy epidemia nadal trwa.'
    },

    {
        title: '☄️ NIEBO ZGASŁO',

        intro:
            'Kilka miesięcy temu astronomowie poinformowali o obiekcie zmierzającym w stronę Ziemi. Rządy uspokajały ludzi do ostatniej chwili. Potem niebo rozświetliło się jaśniej niż Słońce.',

        known:
            'Uderzenie nastąpiło daleko od waszego regionu, ale atmosfera została wypełniona pyłem. Temperatura spada, a Słońce pojawia się tylko na krótko.',

        unknown:
            'Nikt nie wie, jak długo potrwa ochłodzenie ani ile roślin i zwierząt przetrwało.'
    },

    {
        title: '🌋 POPIÓŁ',

        intro:
            'Pierwszego dnia było słychać tylko odległy huk. Drugiego niebo przybrało pomarańczowy kolor. Trzeciego popiół przykrył samochody, ulice i pola.',

        known:
            'Doszło do gigantycznej erupcji wulkanicznej. Lotnictwo przestało funkcjonować, a znaczna część upraw została zniszczona.',

        unknown:
            'Nie wiadomo, czy była to pojedyncza erupcja, czy początek większej aktywności geologicznej.'
    },

    {
        title: '⚡ DZIEŃ BEZ PRĄDU',

        intro:
            'O 11:42 wszystkie światła zgasły. Samochody zatrzymały się na drogach, telefony umarły, a nad horyzontem pojawiła się niezwykle silna zorza.',

        known:
            'Potężna burza słoneczna uszkodziła sieci energetyczne i znaczną część elektroniki.',

        unknown:
            'Nie wiadomo, które urządzenia przetrwały ani czy sieć energetyczna kiedykolwiek zostanie odbudowana.'
    },

    {
        title: '☣️ STREFA ZERO',

        intro:
            'Nad ranem mieszkańcy pobliskiego miasta zobaczyli wojskowe helikoptery. Kilka godzin później drogi zostały zablokowane. Wieczorem nikt już nie pilnował punktów kontrolnych.',

        known:
            'W regionie doszło do skażenia biologicznego lub chemicznego. Na powierzchni znajdują się opuszczone miasta i porzucony sprzęt.',

        unknown:
            'Nie wiadomo, czym dokładnie skażono teren ani jak długo pozostanie niebezpieczny.'
    },

    {
        title: '🌊 WODA ZABRAŁA MIASTA',

        intro:
            'Alarm tsunami pojawił się kilkanaście minut przed pierwszą falą. Potem przyszła druga. I trzecia. Mapy wybrzeży przestały mieć znaczenie.',

        known:
            'Ogromne obszary zostały zalane, porty i magazyny zniszczone. Miliony ludzi straciły domy.',

        unknown:
            'Nie wiadomo, jak zmieniła się linia brzegowa ani czy drogi lądowe nadal istnieją.'
    },

    {
        title: '🌡️ ROK BEZ DESZCZU',

        intro:
            'Najpierw ograniczono podlewanie ogrodów. Później racjonowano wodę pitną. Na końcu ciężarówki z wodą po prostu przestały przyjeżdżać.',

        known:
            'Susza dotknęła ogromnej części kontynentu. Uprawy praktycznie przestały istnieć, a wiele rzek wyschło.',

        unknown:
            'Nikt nie wie, czy klimat ustabilizuje się w najbliższych latach.'
    },

    {
        title: '🍄 ZARODNIKI',

        intro:
            'Pierwsze przypadki wyglądały jak zwykła infekcja. Później na opuszczonych budynkach i zwłokach zaczęła pojawiać się dziwna grzybnia.',

        known:
            'Zarodniki występują w powietrzu i szybko kolonizują wilgotne środowiska.',

        unknown:
            'Nie wiadomo, czy infekcja może przystosować się do filtrów ani czy istnieją odporni ludzie.'
    },

    {
        title: '🤖 SYSTEM NIE ODPOWIADA',

        intro:
            'Autonomiczne systemy miały zapobiegać wojnom. Przez kilka lat działały bezbłędnie. Pewnego ranka wszystkie sieci wojskowe przestały przyjmować polecenia od ludzi.',

        known:
            'Drony patrolują część miast. Nie wiadomo, według jakich zasad wybierają cele.',

        unknown:
            'Nie wiadomo, czy sztuczna inteligencja nadal realizuje jakiś plan, czy tylko wykonuje stare procedury.'
    },

    {
        title: '🧪 ŻÓŁTA MGŁA',

        intro:
            'Wieczorem pojawiła się mgła. Rano ptaki leżały martwe na ulicach, a ludzie, którzy otworzyli okna, zaczęli kaszleć.',

        known:
            'Powietrze na powierzchni zawiera toksyczne związki chemiczne.',

        unknown:
            'Nie wiadomo, skąd pochodzi skażenie ani czy wiatr z czasem oczyści atmosferę.'
    },

    {
        title: '🌍 ZIEMIA PĘKŁA',

        intro:
            'Pierwszy wstrząs trwał dwie minuty. Po kilku godzinach nastąpił następny. Potem kolejne, w różnych częściach świata.',

        known:
            'Sieci transportowe są zniszczone, wiele zapór i mostów runęło.',

        unknown:
            'Geolodzy przed utratą łączności ostrzegali, że seria może trwać tygodniami lub miesiącami.'
    },

    {
        title: '🌾 OSTATNIE ZBIORY',

        intro:
            'Nowa choroba roślin pojawiła się jednocześnie na kilku kontynentach. W ciągu jednego sezonu zniszczyła pszenicę, kukurydzę i ryż.',

        known:
            'Światowe magazyny żywności zostały opróżnione szybciej, niż przewidywano.',

        unknown:
            'Nie wiadomo, czy choroba atakuje wszystkie odmiany roślin ani czy da się stworzyć odporne uprawy.'
    },

    {
        title: '📡 OSTATNI SYGNAŁ',

        intro:
            'Ostatnia wiadomość odebrana przez radio trwała siedem sekund. Słychać było tylko głos mówiący: „Nie wychodźcie”. Potem wszystkie częstotliwości ucichły.',

        known:
            'Nie doszło do widocznego ataku ani katastrofy naturalnej. Miasta po prostu przestały odpowiadać.',

        unknown:
            'Nie wiadomo, co wydarzyło się na powierzchni. Nie wiadomo nawet, czy niebezpieczeństwo nadal istnieje.'
    },

    {
        title: '🌑 CZARNE NIEBO',

        intro:
            'Od dwudziestu dni Słońce jest ledwie widoczne. Niebo pozostaje szare nawet w południe, a nocami temperatura gwałtownie spada.',

        known:
            'W atmosferze znajduje się ogromna ilość pyłu i sadzy.',

        unknown:
            'Nie wiadomo, czy pył pochodzi z pożarów, erupcji wulkanicznych, wojny czy kilku wydarzeń jednocześnie.'
    }
];


// ======================================================
// IMIONA
// ======================================================

const maleNames = [
    'Adam','Aleksander','Alexander','Ali','Amir','Andrew','Anthony','Antonio',
    'Arthur','Benjamin','Blake','Brandon','Brian','Bruce','Caleb','Cameron',
    'Carlos','Charles','Christian','Christopher','Daniel','David','Diego',
    'Dominic','Dylan','Edward','Elias','Elijah','Elliot','Emil','Enrique',
    'Ethan','Evan','Felix','Fernando','Filip','Finn','Francis','Gabriel',
    'Gavin','George','Giovanni','Grayson','Gregory','Hamza','Hassan','Henry',
    'Hugo','Ian','Isaac','Ivan','Jack','Jacob','Jake','James','Jason',
    'Javier','Jayden','Jean','Jeremy','Jesse','Joel','Johan','John','Jonathan',
    'Jordan','Joseph','Joshua','Juan','Julian','Justin','Kai','Karim','Karl',
    'Kevin','Khalid','Liam','Logan','Lorenzo','Louis','Lucas','Luis','Luka',
    'Luke','Marcus','Marco','Mario','Mark','Martin','Mason','Mateo','Matthew',
    'Matthias','Max','Maximilian','Michael','Miguel','Milan','Mohamed',
    'Mohammed','Nathan','Nathaniel','Nicholas','Nicolas','Noah','Nolan',
    'Oliver','Omar','Oscar','Owen','Pablo','Patrick','Paul','Pedro','Peter',
    'Philip','Rafael','Raymond','Ricardo','Richard','Robert','Roman','Ronan',
    'Rory','Ryan','Samuel','Santiago','Sebastian','Sergio','Seth','Simon',
    'Stefan','Stephen','Steven','Theo','Theodore','Thomas','Timothy','Tobias',
    'Tomas','Tony','Tristan','Tyler','Victor','Vincent','Vladimir','William',
    'Wyatt','Xavier','Yasin','Yusuf','Zachary','Zaid','Zane','Aaron','Abel',
    'Adrian','Aiden','Albert','Alfred','Alvin','Andre','Andres','Angelo',
    'Archie','Arnold','Ashton','August','Austin','Axel','Bartosz','Cezary',
    'Dawid','Jakub','Jan','Kacper','Kamil','Karol','Krzysztof','Łukasz',
    'Maciej','Marek','Marcin','Mateusz','Michał','Mikołaj','Patryk','Paweł',
    'Piotr','Rafał','Szymon','Tomasz','Wojciech','Zbigniew','Andrii','Bohdan',
    'Danylo','Denys','Maksym','Mykola','Oleksandr','Oleh','Taras','Yaroslav',
    'Artem','Dmitri','Kirill','Nikita','Sergei','Timur'
];


const femaleNames = [
    'Aaliyah','Abigail','Ada','Adela','Adelaide','Adriana','Aisha','Alexandra',
    'Alice','Alicia','Alina','Alisa','Alma','Amalia','Amanda','Amelia','Amy',
    'Ana','Anastasia','Andrea','Angela','Angelina','Anna','Annabelle','Anne',
    'Anya','Aria','Ariana','Arianna','Ashley','Audrey','Aurora','Ava',
    'Beatrice','Bella','Bianca','Brenda','Brianna','Brooke','Camila','Camille',
    'Carla','Carmen','Caroline','Cassandra','Catalina','Catherine','Cecilia',
    'Celeste','Charlotte','Chloe','Christina','Claire','Clara','Claudia',
    'Cora','Daniela','Danielle','Daphne','Diana','Elena','Eliana','Elisa',
    'Elizabeth','Ella','Ellie','Eloise','Elsa','Emilia','Emily','Emma',
    'Erica','Eva','Evelyn','Fatima','Fiona','Francesca','Gabriela',
    'Gabriella','Gaia','Gemma','Georgia','Gianna','Giselle','Gloria','Grace',
    'Greta','Hannah','Harper','Hazel','Helena','Heidi','Isabella','Isabelle',
    'Isla','Jade','Jasmine','Jennifer','Jessica','Joanna','Josephine','Julia',
    'Juliana','Juliet','June','Kaitlyn','Kamila','Karina','Kate','Katherine',
    'Kayla','Keira','Kelly','Kiara','Kimberly','Lara','Laura','Layla','Leah',
    'Leila','Lena','Liliana','Lily','Lola','Lucia','Lucy','Luna','Lydia',
    'Lyla','Madeline','Madeleine','Madison','Maia','Maya','Melanie','Mia',
    'Mila','Miranda','Molly','Monica','Nadia','Naomi','Natalia','Natalie',
    'Nicole','Nina','Noelle','Nora','Olivia','Ophelia','Paige','Paloma',
    'Pamela','Patricia','Paula','Penelope','Phoebe','Rachel','Rebecca',
    'Regina','Rosa','Rose','Ruby','Sabrina','Samantha','Sara','Sarah',
    'Savannah','Scarlett','Selena','Serena','Sofia','Sophia','Stella',
    'Summer','Susan','Sylvia','Tatiana','Teresa','Thea','Valentina','Valeria',
    'Vanessa','Vera','Victoria','Violet','Vivian','Vivienne','Wendy','Willow',
    'Yara','Yasmin','Zara','Zoe','Zoey','Agnieszka','Aleksandra','Alicja',
    'Barbara','Beata','Dominika','Ewa','Karolina','Katarzyna','Kinga',
    'Magdalena','Marta','Monika','Oliwia','Patrycja','Paulina','Weronika',
    'Wiktoria','Zofia','Iryna','Kateryna','Mariia','Oksana','Olena','Svitlana'
];


// ======================================================
// NAZWISKA
// ======================================================

const surnamePairs = [

    ['Kowalski', 'Kowalska'],
    ['Wiśniewski', 'Wiśniewska'],
    ['Kamiński', 'Kamińska'],
    ['Lewandowski', 'Lewandowska'],
    ['Zieliński', 'Zielińska'],
    ['Szymański', 'Szymańska'],
    ['Dąbrowski', 'Dąbrowska'],
    ['Kozłowski', 'Kozłowska'],
    ['Jankowski', 'Jankowska'],
    ['Kwiatkowski', 'Kwiatkowska'],
    ['Wojciechowski', 'Wojciechowska'],
    ['Pawłowski', 'Pawłowska'],
    ['Michalski', 'Michalska'],
    ['Grabowski', 'Grabowska'],
    ['Jabłoński', 'Jabłońska'],
    ['Nowicki', 'Nowicka'],
    ['Wysocki', 'Wysocka'],
    ['Ostrowski', 'Ostrowska'],
    ['Rutkowski', 'Rutkowska'],
    ['Górski', 'Górska'],
    ['Majewski', 'Majewska'],
    ['Makowski', 'Makowska'],
    ['Sawicki', 'Sawicka'],
    ['Urbański', 'Urbańska'],
    ['Domański', 'Domańska'],

    ['Kuznetsov', 'Kuznetsova'],
    ['Ivanov', 'Ivanova'],
    ['Petrov', 'Petrova'],
    ['Sokolov', 'Sokolova'],
    ['Morozov', 'Morozova'],
    ['Volkov', 'Volkova'],
    ['Fedorov', 'Fedorova'],
    ['Pavlov', 'Pavlova'],
    ['Orlov', 'Orlova'],

    ['Shevchenko', 'Shevchenko'],
    ['Kovalenko', 'Kovalenko'],
    ['Bondarenko', 'Bondarenko'],
    ['Tkachenko', 'Tkachenko'],
    ['Melnyk', 'Melnyk'],

    ['Smith','Smith'],
    ['Johnson','Johnson'],
    ['Williams','Williams'],
    ['Brown','Brown'],
    ['Jones','Jones'],
    ['Garcia','Garcia'],
    ['Miller','Miller'],
    ['Davis','Davis'],
    ['Rodriguez','Rodriguez'],
    ['Martinez','Martinez'],
    ['Hernandez','Hernandez'],
    ['Lopez','Lopez'],
    ['Gonzalez','Gonzalez'],
    ['Wilson','Wilson'],
    ['Anderson','Anderson'],
    ['Thomas','Thomas'],
    ['Taylor','Taylor'],
    ['Moore','Moore'],
    ['Jackson','Jackson'],
    ['Martin','Martin'],
    ['Lee','Lee'],
    ['Perez','Perez'],
    ['Thompson','Thompson'],
    ['White','White'],
    ['Harris','Harris'],
    ['Sanchez','Sanchez'],
    ['Clark','Clark'],
    ['Ramirez','Ramirez'],
    ['Lewis','Lewis'],
    ['Robinson','Robinson'],
    ['Walker','Walker'],
    ['Young','Young'],
    ['Allen','Allen'],
    ['King','King'],
    ['Wright','Wright'],
    ['Scott','Scott'],
    ['Torres','Torres'],
    ['Nguyen','Nguyen'],
    ['Hill','Hill'],
    ['Flores','Flores'],
    ['Green','Green'],
    ['Adams','Adams'],
    ['Nelson','Nelson'],
    ['Baker','Baker'],
    ['Hall','Hall'],
    ['Rivera','Rivera'],
    ['Campbell','Campbell'],
    ['Mitchell','Mitchell'],
    ['Carter','Carter'],
    ['Roberts','Roberts'],
    ['Gomez','Gomez'],
    ['Phillips','Phillips'],
    ['Evans','Evans'],
    ['Turner','Turner'],
    ['Diaz','Diaz'],
    ['Parker','Parker'],
    ['Cruz','Cruz'],
    ['Edwards','Edwards'],
    ['Collins','Collins'],
    ['Reyes','Reyes'],
    ['Stewart','Stewart'],
    ['Morris','Morris'],
    ['Morales','Morales'],
    ['Murphy','Murphy'],
    ['Cook','Cook'],
    ['Rogers','Rogers'],
    ['Gutierrez','Gutierrez'],
    ['Ortiz','Ortiz'],
    ['Morgan','Morgan'],
    ['Cooper','Cooper'],
    ['Peterson','Peterson'],
    ['Bailey','Bailey'],
    ['Reed','Reed'],
    ['Kelly','Kelly'],
    ['Howard','Howard'],
    ['Ramos','Ramos'],
    ['Kim','Kim'],
    ['Cox','Cox'],
    ['Ward','Ward'],
    ['Richardson','Richardson'],
    ['Watson','Watson'],
    ['Brooks','Brooks'],
    ['Chavez','Chavez'],
    ['Wood','Wood'],
    ['Bennett','Bennett'],
    ['Gray','Gray'],
    ['Mendoza','Mendoza'],
    ['Ruiz','Ruiz'],
    ['Hughes','Hughes'],
    ['Price','Price'],
    ['Alvarez','Alvarez'],
    ['Castillo','Castillo'],
    ['Sanders','Sanders'],
    ['Patel','Patel'],
    ['Myers','Myers'],
    ['Long','Long'],
    ['Ross','Ross'],
    ['Foster','Foster'],
    ['Powell','Powell'],
    ['Jenkins','Jenkins'],
    ['Perry','Perry'],
    ['Russell','Russell'],
    ['Sullivan','Sullivan'],
    ['Bell','Bell'],
    ['Coleman','Coleman'],
    ['Butler','Butler'],
    ['Henderson','Henderson'],
    ['Barnes','Barnes'],
    ['Fisher','Fisher'],
    ['Simmons','Simmons'],
    ['Romero','Romero'],
    ['Hamilton','Hamilton'],
    ['Graham','Graham'],
    ['Reynolds','Reynolds'],
    ['Griffin','Griffin'],
    ['Wallace','Wallace'],
    ['Hayes','Hayes'],
    ['Bryant','Bryant'],
    ['Herrera','Herrera'],
    ['Gibson','Gibson'],
    ['Ellis','Ellis'],
    ['Tran','Tran'],
    ['Medina','Medina'],
    ['Aguilar','Aguilar'],
    ['Stevens','Stevens'],
    ['Murray','Murray'],
    ['Ford','Ford'],
    ['Castro','Castro'],
    ['Marshall','Marshall'],
    ['Owens','Owens'],
    ['Harrison','Harrison'],
    ['Fernandez','Fernandez'],
    ['McDonald','McDonald'],
    ['Woods','Woods'],
    ['Kennedy','Kennedy'],
    ['Wells','Wells'],
    ['Vargas','Vargas'],
    ['Chen','Chen'],
    ['Freeman','Freeman'],
    ['Webb','Webb'],
    ['Tucker','Tucker'],
    ['Burns','Burns'],
    ['Crawford','Crawford'],
    ['Olson','Olson'],
    ['Simpson','Simpson'],
    ['Porter','Porter'],
    ['Hunter','Hunter'],
    ['Gordon','Gordon'],
    ['Silva','Silva'],
    ['Shaw','Shaw'],
    ['Snyder','Snyder'],
    ['Mason','Mason'],
    ['Dixon','Dixon'],
    ['Palmer','Palmer'],
    ['Wagner','Wagner'],
    ['Stone','Stone'],
    ['Fox','Fox'],
    ['Meyer','Meyer'],
    ['Schmidt','Schmidt'],
    ['Rossi','Rossi'],
    ['Bianchi','Bianchi'],
    ['Ferrari','Ferrari'],
    ['Romano','Romano'],
    ['Dubois','Dubois'],
    ['Laurent','Laurent'],
    ['Leroy','Leroy'],
    ['Schneider','Schneider'],
    ['Fischer','Fischer'],
    ['Weber','Weber'],
    ['Becker','Becker'],
    ['Hoffmann','Hoffmann'],
    ['Hansen','Hansen'],
    ['Johansson','Johansson'],
    ['Karlsson','Karlsson'],
    ['Larsen','Larsen'],
    ['Nielsen','Nielsen'],
    ['Hassan','Hassan'],
    ['Hussein','Hussein'],
    ['Khan','Khan'],
    ['Singh','Singh'],
    ['Sharma','Sharma'],
    ['Gupta','Gupta'],
    ['Tanaka','Tanaka'],
    ['Sato','Sato'],
    ['Suzuki','Suzuki']
];


// ======================================================
// ZAWODY
// ======================================================

const professions = [

    'Lekarz',
    'Pielęgniarz',
    'Ratownik medyczny',
    'Dentysta',
    'Farmaceuta',
    'Weterynarz',
    'Chirurg',
    'Anestezjolog',
    'Kardiolog',
    'Neurolog',
    'Pediatra',
    'Psychiatra',
    'Psycholog',
    'Fizjoterapeuta',
    'Diagnosta laboratoryjny',
    'Technik radiologii',

    'Biolog',
    'Mikrobiolog',
    'Genetyk',
    'Biotechnolog',
    'Chemik',
    'Farmakolog',
    'Fizyk',
    'Matematyk',
    'Astronom',
    'Geolog',
    'Meteorolog',
    'Klimatolog',
    'Oceanograf',
    'Ekolog',
    'Naukowiec',

    'Inżynier budownictwa',
    'Inżynier mechanik',
    'Inżynier elektryk',
    'Inżynier energetyki',
    'Inżynier robotyki',
    'Inżynier lotnictwa',
    'Inżynier środowiska',

    'Architekt',
    'Architekt krajobrazu',
    'Geodeta',
    'Kartograf',
    'Urbanista',

    'Programista',
    'Informatyk',
    'Administrator sieci',
    'Administrator baz danych',
    'Specjalista cyberbezpieczeństwa',
    'Analityk danych',
    'Tester oprogramowania',

    'Elektronik',
    'Elektryk',
    'Elektryk przemysłowy',
    'Technik telekomunikacji',
    'Serwisant elektroniki',
    'Technik automatyki',
    'Technik mechatronik',

    'Mechanik samochodowy',
    'Diagnosta samochodowy',
    'Mechanik lotniczy',
    'Mechanik maszyn',
    'Hydraulik',
    'Monter klimatyzacji',
    'Technik chłodnictwa',

    'Spawacz',
    'Ślusarz',
    'Tokarz',
    'Stolarz',
    'Cieśla',
    'Murarz',
    'Budowlaniec',
    'Dekarz',
    'Brukarz',

    'Operator koparki',
    'Operator dźwigu',
    'Operator maszyn',
    'Operator elektrowni',
    'Technik OZE',
    'Instalator fotowoltaiki',
    'Operator oczyszczalni',
    'Technik wodociągów',

    'Rolnik',
    'Ogrodnik',
    'Leśnik',
    'Pszczelarz',
    'Hodowca zwierząt',
    'Rybak',
    'Myśliwy',

    'Kucharz',
    'Piekarz',
    'Cukiernik',
    'Rzeźnik',
    'Dietetyk',
    'Kelner',
    'Barman',
    'Barista',
    'Sommelier',

    'Nauczyciel',
    'Wykładowca',
    'Profesor',
    'Bibliotekarz',
    'Historyk',
    'Archeolog',
    'Antropolog',
    'Socjolog',
    'Filozof',
    'Lingwista',
    'Tłumacz',

    'Prawnik',
    'Sędzia',
    'Prokurator',
    'Notariusz',
    'Mediator',

    'Księgowy',
    'Ekonomista',
    'Bankier',
    'Doradca finansowy',
    'Audytor',
    'Przedsiębiorca',
    'Menedżer projektu',

    'Logistyk',
    'Spedytor',
    'Magazynier',
    'Kurier',
    'Sprzedawca',

    'Policjant',
    'Strażak',
    'Żołnierz',
    'Ochroniarz',
    'Detektyw',
    'Celnik',

    'Ratownik górski',
    'Ratownik wodny',
    'Ratownik lotniczy',

    'Pilot',
    'Kontroler lotów',
    'Steward',
    'Kapitan statku',
    'Marynarz',
    'Nurek',
    'Instruktor nurkowania',

    'Kierowca ciężarówki',
    'Kierowca autobusu',
    'Taksówkarz',
    'Maszynista',
    'Motorniczy',
    'Dyspozytor',
    'Pracownik kolei',

    'Operator drona',
    'Fotograf',
    'Fotoreporter',
    'Kamerzysta',
    'Dziennikarz',
    'Pisarz',
    'Reżyser',
    'Aktor',
    'Muzyk',
    'Kompozytor',
    'Grafik',
    'Projektant UX',
    'Projektant wnętrz',
    'Malarz',
    'Rzeźbiarz',

    'Krawiec',
    'Szewc',
    'Fryzjer',
    'Kosmetolog',
    'Jubiler',
    'Zegarmistrz',
    'Kowal',

    'Trener personalny',
    'Instruktor wspinaczki',
    'Instruktor survivalu',
    'Przewodnik turystyczny',
    'Alpinista',
    'Speleolog',
    'Instruktor pierwszej pomocy',

    'Pracownik organizacji humanitarnej',
    'Inspektor BHP',
    'Kontroler jakości',

    'Technik farmaceutyczny',
    'Technik dentystyczny',
    'Opiekun medyczny',
    'Położna',
    'Logopeda',
    'Sanitariusz',

    'Serwisant AGD',
    'Wulkanizator',
    'Lakiernik samochodowy',
    'Blacharz',
    'Operator wózka widłowego',
    'Pracownik portu',

    'Muzealnik',
    'Paleontolog',
    'Zootechnik',
    'Florysta',
    'Ilustrator',
    'Animator',

    'Uczeń technikum',
    'Student medycyny',
    'Student inżynierii',
    'Praktykant mechanika',
    'Praktykant kucharski',
    'Wolontariusz ratowniczy'
];


// ======================================================
// ZDROWIE
// ======================================================

const health = [

    'Brak problemów zdrowotnych',
    'Bardzo dobra kondycja',
    'Słaba kondycja fizyczna',
    'Astma',
    'Astma wysiłkowa',
    'Cukrzyca typu 1',
    'Cukrzyca typu 2',
    'Nadciśnienie',
    'Niskie ciśnienie',
    'Migreny',
    'Migrena z aurą',
    'Przewlekłe bóle głowy',
    'Bezsenność',
    'Narkolepsja',
    'Krótkowzroczność',
    'Dalekowzroczność',
    'Astygmatyzm',
    'Daltonizm',
    'Częściowa utrata słuchu',
    'Szumy uszne',
    'Problemy z kręgosłupem',
    'Skolioza',
    'Przewlekły ból pleców',
    'Problemy ze stawami',
    'Reumatoidalne zapalenie stawów',
    'Anemia',
    'Niedoczynność tarczycy',
    'Nadczynność tarczycy',
    'Insulinooporność',
    'Refluks',
    'Zespół jelita drażliwego',
    'Celiakia',
    'Choroba lokomocyjna',
    'Problemy z równowagą',
    'Przewlekłe zmęczenie',
    'Osłabiona odporność',
    'Przewlekłe zapalenie zatok',
    'Problemy z krążeniem',
    'Żylaki',
    'Częste skurcze mięśni',
    'Nadwaga',
    'Niedowaga',
    'Otyłość',
    'Osteoporoza',
    'Osteopenia',
    'Brak jednej nerki',
    'Rozrusznik serca',
    'Przebyta operacja serca',
    'Przebyta operacja kolana',
    'Przebyta operacja kręgosłupa',
    'Stara kontuzja barku',
    'Stara kontuzja kolana',
    'Stara kontuzja kostki',
    'Stare złamanie ręki',
    'Stare złamanie nogi',
    'Wrażliwość na zimno',
    'Wrażliwość na upał',
    'Niska wydolność płuc',
    'Bardzo dobra odporność',
    'Wymaga okularów',
    'Wymaga soczewek kontaktowych',
    'Wymaga codziennych leków',
    'Bruksizm',
    'Egzema',
    'Łuszczyca',
    'Sucha skóra',
    'Nadmierna potliwość',
    'Niska tolerancja bólu',
    'Wysoka tolerancja bólu',
    'Wolne gojenie ran',
    'Szybkie gojenie ran',
    'Częste zawroty głowy',
    'Problemy z koncentracją',
    'Wrażliwy żołądek',
    'Choroba wrzodowa',
    'Kamica nerkowa',
    'Dna moczanowa',
    'Podwyższony cholesterol',
    'Łagodna arytmia',
    'Bezdech senny',
    'Częste infekcje',
    'Osłabienie mięśni',
    'Problemy z chodzeniem na długie dystanse',
    'Problemy z bieganiem',
    'Częste bóle stawów',
    'Sztywność karku',
    'Częste krwawienia z nosa',
    'Nadwrażliwość na światło',
    'Nocne problemy ze wzrokiem',
    'Słabe płuca',
    'Szybko się męczy podczas wysiłku',

    'Nietolerancja laktozy',
    'Nietolerancja fruktozy',
    'Nietolerancja histaminy',
    'Niedobór żelaza',
    'Niedobór witaminy D',
    'Niedobór witaminy B12',
    'Niedobór magnezu',
    'Niedobór potasu',

    'Lekka alergia na pyłki',
    'Silna alergia na pyłki',
    'Lekka alergia na kurz',
    'Silna alergia na kurz',
    'Lekka alergia na roztocza',
    'Silna alergia na roztocza',
    'Lekka alergia na sierść kotów',
    'Silna alergia na sierść kotów',
    'Lekka alergia na sierść psów',
    'Silna alergia na sierść psów',
    'Lekka alergia na orzechy',
    'Silna alergia na orzechy',
    'Lekka alergia na owoce morza',
    'Silna alergia na owoce morza',
    'Lekka alergia na jajka',
    'Silna alergia na jajka',
    'Lekka alergia na soję',
    'Silna alergia na soję',
    'Lekka alergia na pszenicę',
    'Silna alergia na pszenicę',
    'Lekka alergia na lateks',
    'Silna alergia na lateks',
    'Lekka alergia na penicylinę',
    'Silna alergia na penicylinę',
    'Lekka alergia na jad pszczół',
    'Silna alergia na jad pszczół',
    'Lekka alergia na jad os',
    'Silna alergia na jad os',
    'Lekka alergia na pleśń',
    'Silna alergia na pleśń',
    'Lekka alergia na trawy',
    'Silna alergia na trawy',
    'Lekka alergia na brzozę',
    'Silna alergia na brzozę',

    'Nawracający ból nadgarstka',
    'Przewlekły ból nadgarstka',
    'Nawracający ból biodra',
    'Przewlekły ból biodra',
    'Nawracający ból stopy',
    'Przewlekły ból stopy',
    'Nawracający ból łokcia',
    'Przewlekły ból łokcia',
    'Nawracający ból szyi',
    'Przewlekły ból szyi',
    'Nawracający ból barku',
    'Przewlekły ból barku',
    'Nawracający ból kolana',
    'Przewlekły ból kolana',
    'Nawracający ból kostki',
    'Przewlekły ból kostki',

    'Przebyte zapalenie płuc',
    'Przebyta ciężka infekcja',
    'Przebyta kontuzja głowy',
    'Częściowo ograniczona sprawność lewej ręki',
    'Częściowo ograniczona sprawność prawej ręki',
    'Częściowo ograniczona sprawność lewej nogi',
    'Częściowo ograniczona sprawność prawej nogi',

    'Bardzo wysoka wydolność fizyczna',
    'Przeciętna wydolność fizyczna',
    'Wysoka masa mięśniowa',
    'Niska masa mięśniowa',

    'Problemy z zatokami',
    'Przewlekły kaszel',
    'Częste bóle gardła',
    'Problemy z głosem',
    'Wrażliwe dziąsła',
    'Problemy z metabolizmem',
    'Wrażliwość na odwodnienie',
    'Wrażliwość na brak snu',
    'Szybko traci energię',
    'Potrzebuje częstych przerw'
];


// ======================================================
// CHARAKTER
// ======================================================

const characterTraits = [

    'Naturalny lider',
    'Spokojny',
    'Opanowany',
    'Empatyczny',
    'Lojalny',
    'Bardzo cierpliwy',
    'Odważny',
    'Pracowity',
    'Pomocny',
    'Towarzyski',
    'Optymista',
    'Realista',
    'Analityczny',
    'Bardzo zdyscyplinowany',
    'Dobry negocjator',
    'Chroni słabszych',
    'Potrafi działać pod presją',
    'Introwertyk',
    'Małomówny',
    'Samotnik',
    'Perfekcjonista',
    'Bardzo bezpośredni',
    'Nieufny',
    'Ryzykant',
    'Nadmiernie ostrożny',
    'Bardzo ciekawski',
    'Agresywny',
    'Konfliktowy',
    'Manipulant',
    'Egoista',
    'Kłamca',
    'Panikarz',
    'Leniwy',
    'Mściwy',
    'Zazdrosny',
    'Porywczy',
    'Chciwy',
    'Nieodpowiedzialny',
    'Uparty',
    'Bardzo dominujący',
    'Łatwo traci kontrolę',
    'Nie potrafi pracować w grupie',

    'Dyplomatyczny',
    'Wyrozumiały',
    'Skromny',
    'Ambitny',
    'Cierpliwy',
    'Odpowiedzialny',
    'Sumienny',
    'Uczciwy',
    'Szczery',
    'Troskliwy',
    'Wrażliwy',
    'Rozważny',
    'Pragmatyczny',
    'Zorganizowany',
    'Pomysłowy',
    'Kreatywny',
    'Elastyczny',
    'Samodzielny',

    'Łatwo ufa ludziom',
    'Nie ufa nikomu',
    'Zbyt pewny siebie',
    'Niepewny siebie',
    'Potrzebuje akceptacji',
    'Łatwo się obraża',
    'Łatwo wybacza',
    'Pamiętliwy',
    'Sprawiedliwy',
    'Bezwzględny',
    'Bardzo moralny',
    'Moralnie elastyczny',
    'Altruista',
    'Skrajny indywidualista',

    'Kocha rywalizację',
    'Unika rywalizacji',
    'Lubi dowodzić',
    'Nie lubi podejmować decyzji',
    'Zawsze chce mieć rację',
    'Potrafi przyznać się do błędu',
    'Łatwo zmienia zdanie',
    'Nigdy nie zmienia zdania',

    'Spokojny w kryzysie',
    'Paraliżuje go stres',
    'Działa impulsywnie',
    'Najpierw planuje',
    'Działa metodycznie',
    'Chaotyczny',
    'Bardzo punktualny',
    'Niepunktualny',

    'Przewidujący',
    'Lekkomyślny',
    'Ostrożny',
    'Podejrzliwy',
    'Entuzjastyczny',
    'Pesymista',
    'Cyniczny',
    'Idealista',
    'Romantyk',
    'Stoik',

    'Bardzo emocjonalny',
    'Chłodny emocjonalnie',
    'Łatwo nawiązuje relacje',
    'Trudno zdobyć jego zaufanie',
    'Dobry słuchacz',
    'Mówi więcej niż słucha',
    'Bardzo gadatliwy',
    'Nie znosi ciszy',
    'Ceni samotność',
    'Ceni prywatność',
    'Wścibski',
    'Dyskretny',
    'Potrafi zachować sekret',
    'Plotkarz',

    'Bardzo lojalny wobec grupy',
    'Lojalny tylko wobec bliskich',
    'Zawsze pomaga słabszym',
    'Pomaga tylko za coś',
    'Skłonny do poświęceń',
    'Nigdy nie ryzykuje dla innych',

    'Łatwo panikuje',
    'Dobrze uspokaja innych',
    'Motywuje ludzi',
    'Demotywuje grupę',
    'Ma silną wolę',
    'Łatwo się poddaje',
    'Bardzo odporny psychicznie',
    'Wrażliwy na krytykę',
    'Nie przejmuje się opinią innych',

    'Unika odpowiedzialności',
    'Lubi rutynę',
    'Nienawidzi rutyny',
    'Uwielbia improwizować',
    'Nie potrafi improwizować',
    'Zawsze szuka kompromisu',
    'Nie uznaje kompromisów',

    'Bardzo cierpliwy do dzieci',
    'Nie lubi dzieci',
    'Lubi zwierzęta',
    'Nie ufa zwierzętom',
    'Łagodny',
    'Surowy',
    'Kontrolujący',
    'Uległy',
    'Buntowniczy',

    'Posłuszny zasadom',
    'Łamie zasady, gdy trzeba',
    'Nigdy nie łamie zasad',
    'Ryzykuje dla sukcesu',
    'Zawsze wybiera bezpieczną opcję',

    'Ma poczucie humoru',
    'Nie rozumie żartów',
    'Sarkastyczny',
    'Bardzo poważny',
    'Rozładowuje napięcie żartami',

    'Łatwo prowokuje konflikty',
    'Unika konfliktów',
    'Mediuje konflikty',

    'Bardzo ambitny',
    'Nie ma dużych ambicji',
    'Pracuje ponad siły',
    'Unika ciężkiej pracy',

    'Dobrze pracuje w zespole',
    'Najlepiej pracuje sam',
    'Łatwo wykonuje rozkazy',
    'Źle znosi rozkazy',
    'Naturalnie organizuje pracę',
    'Często zapomina o zadaniach',

    'Ma obsesję na punkcie porządku',
    'Nie przejmuje się bałaganem',
    'Ma silne poczucie sprawiedliwości',
    'Kieruje się własnym interesem',

    'Potrafi manipulować emocjami innych',
    'Łatwo ulega manipulacji',
    'Trudno go zastraszyć',
    'Łatwo go zastraszyć',

    'Nie boi się odpowiedzialności',
    'Ma skłonność do zazdrości',
    'Zawsze dotrzymuje słowa',
    'Często zmienia zdanie',
    'Potrafi przeprosić',
    'Nigdy nie przeprasza',

    'Bardzo współczujący',
    'Brak empatii',
    'Ma silny instynkt przetrwania',
    'Przedkłada grupę nad siebie',
    'Przedkłada siebie nad grupę',
    'Bardzo odporny na presję społeczną',
    'Łatwo ulega grupie'
];


// ======================================================
// FOBIE
// ======================================================

const phobias = [

    'Brak znanej fobii',
    'Klaustrofobia',
    'Lęk przed wysokością',
    'Lęk przed pająkami',
    'Lęk przed wężami',
    'Lęk przed owadami',
    'Lęk przed krwią',
    'Lęk przed ciemnością',
    'Lęk przed wodą',
    'Lęk przed ogniem',
    'Lęk przed tłumem',
    'Lęk przed samotnością',
    'Lęk przed psami',
    'Lęk przed kotami',
    'Lęk przed śmiercią',
    'Lęk przed burzą',
    'Lęk przed lekarzami',
    'Lęk przed dentystą',
    'Lęk przed szpitalami',
    'Lęk przed igłami',
    'Lęk przed zarazkami',
    'Lęk przed chorobami',
    'Lęk przed lataniem',
    'Lęk przed windami',
    'Lęk przed tunelami',
    'Lęk przed jaskiniami',
    'Lęk przed głęboką wodą',
    'Lęk przed rekinami',
    'Lęk przed szczurami',
    'Lęk przed myszami',
    'Lęk przed klaunami',
    'Lęk przed lalkami',
    'Lęk przed manekinami',
    'Lęk przed bólem',
    'Lęk przed utratą kontroli',
    'Lęk przed porażką',
    'Lęk przed obcymi',
    'Lęk przed hałasem',
    'Lęk przed zamknięciem',
    'Lęk przed promieniowaniem',
    'Lęk przed skażeniem',
    'Lęk przed brakiem tlenu',
    'Lęk przed mostami',
    'Lęk przed schodami',
    'Lęk przed samolotami',
    'Lęk przed statkami',
    'Lęk przed samochodami',
    'Lęk przed prędkością',
    'Lęk przed wypadkami',
    'Lęk przed nocą',
    'Lęk przed ciszą',
    'Lęk przed eksplozjami',
    'Lęk przed bronią',
    'Lęk przed przemocą',
    'Lęk przed utratą bliskich',
    'Lęk przed utonięciem',
    'Lęk przed uduszeniem',
    'Lęk przed pożarem',
    'Lęk przed trzęsieniem ziemi',
    'Lęk przed tsunami',
    'Lęk przed lawiną',
    'Lęk przed śniegiem',
    'Lęk przed lodem',
    'Lęk przed zimnem',
    'Lęk przed gorącem',
    'Lęk przed głodem',
    'Lęk przed pragnieniem',
    'Lęk przed starzeniem się',
    'Lęk przed utratą pamięci',
    'Lęk przed lasem',
    'Lęk przed ruinami',
    'Lęk przed opuszczonymi budynkami',
    'Lęk przed balkonami',
    'Lęk przed dachami',
    'Lęk przed światłem',
    'Lęk przed lustrami',
    'Lęk przed snem',
    'Lęk przed koszmarami',
    'Lęk przed nieznanym',
    'Lęk przed przyszłością',
    'Lęk przed brakiem jedzenia',
    'Lęk przed brakiem wody',
    'Lęk przed awarią prądu',
    'Lęk przed zawaleniem budynku',
    'Lęk przed wojną',
    'Lęk przed zombie',
    'Lęk przed duchami',
    'Lęk przed demonami',
    'Lęk przed zastrzykami',
    'Lęk przed pobieraniem krwi',
    'Lęk przed wymiotowaniem',
    'Lęk przed zadławieniem',
    'Lęk przed utratą przytomności',
    'Lęk przed porzuceniem',
    'Lęk przed zdradą',
    'Lęk przed kompromitacją',
    'Lęk przed wystąpieniami publicznymi',
    'Lęk przed rozmową z obcymi',
    'Lęk przed konfliktem',
    'Lęk przed kłótnią',
    'Lęk przed agresją',
    'Lęk przed więzieniem',
    'Lęk przed utratą niezależności',
    'Lęk przed pszczołami',
    'Lęk przed osami',
    'Lęk przed nietoperzami',
    'Lęk przed ptakami',
    'Lęk przed końmi',
    'Lęk przed dużymi zwierzętami',
    'Lęk przed małymi pomieszczeniami',
    'Lęk przed długimi korytarzami',
    'Lęk przed piwnicami',
    'Lęk przed motocyklami',
    'Lęk przed pociągami',
    'Lęk przed ruchem ulicznym',
    'Lęk przed skakaniem',
    'Lęk przed samotnym spaniem',
    'Lęk przed brakiem snu',
    'Lęk przed zakażeniem',
    'Lęk przed operacją',
    'Lęk przed narkozą',
    'Lęk przed lekami',
    'Lęk przed technologią',
    'Lęk przed robotami',
    'Lęk przed sztuczną inteligencją',
    'Lęk przed odpowiedzialnością',
    'Lęk przed zmianami',
    'Lęk przed porażką grupy',
    'Lęk przed biedą',
    'Lęk przed pustynią',
    'Lęk przed dżunglą',
    'Lęk przed rzekami',
    'Lęk przed jeziorami',
    'Lęk przed basenami',
    'Lęk przed nurkowaniem',
    'Lęk przed jazdą konną',
    'Lęk przed larwami',
    'Lęk przed karaluchami',
    'Lęk przed żabami',
    'Lęk przed rybami',
    'Lęk przed ostrymi narzędziami',
    'Lęk przed chemikaliami',
    'Lęk przed dymem',
    'Lęk przed gazem',
    'Lęk przed bakteriami',
    'Lęk przed grzybami',
    'Lęk przed brudem',
    'Lęk przed dotykiem',
    'Lęk przed bliskością',
    'Lęk przed odrzuceniem',
    'Lęk przed krytyką',
    'Lęk przed byciem obserwowanym',
    'Lęk przed podejmowaniem decyzji',
    'Lęk przed prowadzeniem auta',
    'Lęk przed przebywaniem pod ziemią',
    'Lęk przed zamkniętymi drzwiami',
    'Lęk przed brakiem okien',
    'Lęk przed ciasnymi korytarzami',
    'Lęk przed ciemną wodą',
    'Lęk przed odgłosami w nocy',
    'Lęk przed nagłą ciszą',
    'Lęk przed głośnymi alarmami',
    'Lęk przed radiem',
    'Lęk przed maskami przeciwgazowymi',
    'Lęk przed kombinezonami ochronnymi',
    'Lęk przed widokiem ran',
    'Lęk przed operacjami medycznymi',
    'Lęk przed wysokimi budynkami',
    'Lęk przed klifami',
    'Lęk przed przepaściami',
    'Lęk przed wspinaczką',
    'Lęk przed spadaniem',
    'Lęk przed zatonięciem',
    'Lęk przed zamiecią',
    'Lęk przed huraganem',
    'Lęk przed tornadem',
    'Lęk przed piorunami',
    'Lęk przed gradem',
    'Lęk przed suszą',
    'Lęk przed powodzią',
    'Lęk przed zwłokami',
    'Lęk przed cmentarzami',
    'Lęk przed nieznanymi dźwiękami',
    'Lęk przed krzykiem',
    'Lęk przed respiratorami',
    'Lęk przed brakiem światła'
];


// ======================================================
// HOBBY
// ======================================================

const hobbies = [

    'Wędkarstwo',
    'Gotowanie',
    'Majsterkowanie',
    'Fotografia',
    'Gry komputerowe',
    'Czytanie książek',
    'Uprawa roślin',
    'Turystyka górska',
    'Bieganie',
    'Jazda na rowerze',
    'Jazda samochodem',
    'Polowanie',
    'Gra na gitarze',
    'Gra na pianinie',
    'Gra na skrzypcach',
    'Gra na perkusji',
    'Śpiew',
    'Szachy',
    'Modelarstwo',
    'Sporty walki',
    'Pływanie',
    'Astronomia',
    'Ogrodnictwo',
    'Naprawa elektroniki',
    'Wspinaczka',
    'Narciarstwo',
    'Rysowanie',
    'Historia',
    'Podróże',
    'Kemping',
    'Survival',
    'Zbieranie grzybów',
    'Kolekcjonowanie monet',
    'Kolekcjonowanie znaczków',
    'Kolekcjonowanie książek',
    'Kolekcjonowanie map',
    'Pieczenie ciast',
    'Pieczenie chleba',
    'Grillowanie',
    'Wędzenie mięsa',
    'Robienie przetworów',
    'Uprawa warzyw',
    'Uprawa ziół',
    'Stolarstwo',
    'Ślusarstwo',
    'Mechanika',
    'Robotyka',
    'Programowanie',
    'Tworzenie gier',
    'Druk 3D',
    'Modelowanie 3D',
    'Filmowanie',
    'Montaż filmów',
    'Pisanie',
    'Poezja',
    'Produkcja muzyczna',
    'DJ-ing',
    'Taniec',
    'Teatr',
    'Malarstwo',
    'Akwarele',
    'Rzeźbiarstwo',
    'Ceramika',
    'Origami',
    'Kaligrafia',
    'Szycie',
    'Robienie na drutach',
    'Szydełkowanie',
    'Haftowanie',
    'Tworzenie biżuterii',
    'Renowacja mebli',
    'Historia militarna',
    'Militaria',
    'Airsoft',
    'Paintball',
    'Strzelectwo sportowe',
    'Łucznictwo',
    'Jeździectwo',
    'Hodowla zwierząt',
    'Opieka nad psami',
    'Opieka nad kotami',
    'Obserwowanie ptaków',
    'Wolontariat',
    'Zwiedzanie ruin',
    'Zwiedzanie zamków',
    'Zwiedzanie muzeów',
    'Geocaching',
    'Orientacja w terenie',
    'Kartografia',
    'Nauka języków',
    'Meteorologia amatorska',
    'Geologia',
    'Paleontologia',
    'Archeologia',
    'Chemia amatorska',
    'Biologia amatorska',
    'Obserwacja gwiazd',
    'Budowanie modeli samolotów',
    'Budowanie modeli statków',
    'Kolejki modelarskie',
    'Gry planszowe',
    'Gry karciane',
    'Puzzle',
    'Sudoku',
    'Krzyżówki',
    'Łamigłówki',
    'Escape roomy',
    'Joga',
    'Fitness',
    'Siłownia',
    'Kalistenika',
    'Crossfit',
    'Tenis',
    'Tenis stołowy',
    'Badminton',
    'Koszykówka',
    'Piłka nożna',
    'Siatkówka',
    'Piłka ręczna',
    'Jazda na rolkach',
    'Jazda na deskorolce',
    'BMX',
    'Surfing',
    'Kajakarstwo',
    'Żeglarstwo',
    'Nurkowanie',
    'Bouldering',
    'Trekking',
    'Biegi terenowe',
    'Maratony',
    'Wędrówki leśne',
    'Fotografia krajobrazowa',
    'Fotografia nocna',
    'Fotografia uliczna',
    'Czytanie komiksów',
    'Anime',
    'Manga',
    'Cosplay',
    'Gry RPG',
    'Gry strategiczne',
    'Gry survivalowe',
    'Urban exploration',
    'Nocne spacery',
    'Gotowanie survivalowe',
    'Budowanie schronień',
    'Rozpalanie ognia',
    'Nauka pierwszej pomocy',
    'Trening survivalowy',
    'Paralotniarstwo',
    'Kitesurfing',
    'Windsurfing',
    'Wioślarstwo',
    'Rugby',
    'Boks',
    'Judo',
    'Karate',
    'Taekwondo',
    'Jiu-jitsu',
    'MMA',
    'Snowboard',
    'Kolekcjonowanie winyli',
    'Saksofon',
    'Wiolonczela',
    'Rysunek cyfrowy',
    'Street art',
    'Genealogia',
    'Obserwacja pogody',
    'Zbieranie skał',
    'Akwarium',
    'Terrarium',
    'Pszczelarstwo',
    'Warzenie piwa',
    'Parzenie kawy',
    'Herbata specialty',
    'Gotowanie azjatyckie',
    'Gotowanie włoskie',
    'Gotowanie meksykańskie',
    'Podróże autostopem',
    'Podróże kamperem',
    'Rekonstrukcja historyczna',
    'Literatura science-fiction',
    'Kryminały',
    'Fantasy',
    'Horror',
    'Biografie',
    'Dokumenty',
    'Harcerstwo',
    'Medytacja',
    'Pilates',
    'Stretching',
    'Spacerowanie',
    'Wspinaczka skałkowa',
    'Jaskinie',
    'Spływy kajakowe',
    'Fotografia analogowa',
    'Tworzenie podcastów',
    'Blogowanie',
    'Nauka matematyki',
    'Filozofia',
    'Psychologia',
    'Zbieranie ziół',
    'Naprawa rowerów',
    'Naprawa samochodów',
    'Budowa komputerów',
    'Overclocking'
];


// ======================================================
// BAGAŻ
// ======================================================

const baggage = [

    'Apteczka',
    'Duża apteczka ratunkowa',
    'Zestaw narzędzi',
    'Latarka',
    'Mocna latarka',
    'Latarka czołowa',
    'Nóż survivalowy',
    'Butelka wody',
    'Dwie butelki wody',
    'Lina 20 metrów',
    'Lina 50 metrów',
    'Zapalniczka',
    'Dwie zapalniczki',
    'Radio',
    'Radio krótkofalowe',
    'Kompas',
    'Lornetka',
    'Śpiwór',
    'Filtr do wody',
    'Powerbank',
    'Wędka',
    'Zestaw do szycia',
    'Mapa okolicy',
    'Mapa topograficzna',
    'Tabletki do uzdatniania wody',
    'Koc termiczny',
    'Multitool',
    'Plecak turystyczny',
    'Menażka',
    'Krzesiwo',
    'Narzędzia chirurgiczne',
    'Dodatkowa odzież',
    'Racje żywnościowe',
    'Batony energetyczne',
    'Konserwy',
    'Suchary',
    'Mleko w proszku',
    'Tabletki witaminowe',
    'Termometr',
    'Ciśnieniomierz',
    'Glukometr',
    'Strzykawki',
    'Bandaże',
    'Gaza',
    'Środki dezynfekujące',
    'Plastry',
    'Szyna ortopedyczna',
    'Opaska uciskowa',
    'Rękawiczki medyczne',
    'Maska przeciwpyłowa',
    'Maska filtrująca',
    'Okulary ochronne',
    'Nauszniki',
    'Poncho',
    'Peleryna przeciwdeszczowa',
    'Czapka zimowa',
    'Rękawice robocze',
    'Buty trekkingowe',
    'Zapasowe baterie',
    'Akumulatory',
    'Ładowarka solarna',
    'Panel solarny',
    'Przewód USB',
    'Krótkofalówka',
    'Gwizdek',
    'Lusterko sygnałowe',
    'Flara sygnałowa',
    'Marker permanentny',
    'Kreda',
    'Taśma klejąca',
    'Taśma izolacyjna',
    'Trytytki',
    'Drut',
    'Sznurek',
    'Łańcuch',
    'Karabińczyki',
    'Młotek',
    'Śrubokręty',
    'Kombinerki',
    'Klucze płaskie',
    'Klucz nastawny',
    'Piła ręczna',
    'Siekiera',
    'Łopata',
    'Łom',
    'Wiertarka akumulatorowa',
    'Wiertła',
    'Brzeszczoty',
    'Pilnik',
    'Papier ścierny',
    'Klej uniwersalny',
    'Żywica epoksydowa',
    'Smar techniczny',
    'Olej techniczny',
    'Zestaw bezpieczników',
    'Miernik elektryczny',
    'Lutownica',
    'Cyna',
    'Kabel elektryczny',
    'Przedłużacz',
    'Żarówki',
    'Świece',
    'Zapałki wodoodporne',
    'Palnik turystyczny',
    'Butla gazowa',
    'Garnek',
    'Patelnia',
    'Kubek metalowy',
    'Sztućce',
    'Otwieracz',
    'Termos',
    'Kawa',
    'Herbata',
    'Cukier',
    'Sól',
    'Pieprz',
    'Przyprawy',
    'Olej spożywczy',
    'Miód',
    'Dżem',
    'Masło orzechowe',
    'Ryż',
    'Makaron',
    'Fasola',
    'Kasza',
    'Płatki owsiane',
    'Mąka',
    'Drożdże',
    'Suszone owoce',
    'Orzechy',
    'Czekolada',
    'Mleko UHT',
    'Suszone mięso',
    'Ryby konserwowe',
    'Leki przeciwbólowe',
    'Leki przeciwalergiczne',
    'Leki na żołądek',
    'Antyseptyk',
    'Śpiwór zimowy',
    'Hamak',
    'Namiot',
    'Mata izolacyjna',
    'Poduszka dmuchana',
    'Ręcznik szybkoschnący',
    'Mydło',
    'Szampon',
    'Pasta do zębów',
    'Szczoteczka do zębów',
    'Papier toaletowy',
    'Chusteczki',
    'Worki na śmieci',
    'Worek wodoodporny',
    'Igła i nić',
    'Nożyczki',
    'Brzytwa',
    'Lusterko',
    'Grzebień',
    'Detergent',
    'Dezodorant',
    'Zegarek',
    'Notes',
    'Długopis',
    'Ołówek',
    'Linijka',
    'Aparat fotograficzny',
    'Laptop',
    'Tablet',
    'Telefon satelitarny',
    'Telefon',
    'Zapasowa karta SIM',
    'GPS',
    'Atlas',
    'Książka survivalowa',
    'Podręcznik medyczny',
    'Encyklopedia',
    'Radioodbiornik',
    'Zestaw do łowienia ryb',
    'Haczyki',
    'Żyłka',
    'Przynęta',
    'Nóż kuchenny',
    'Butelka filtrująca',
    'Bukłak',
    'Kanister',
    'Mały generator',
    'Akumulator',
    'Power station',
    'Przetwornica',
    'Śrubki i nakrętki',
    'Klej epoksydowy',
    'Silikon',
    'Farba',
    'Pędzel',
    'Wiadro',
    'Kombinezon ochronny',
    'Worki próżniowe',
    'Folia NRC',
    'Maski jednorazowe',
    'Czujnik dymu',
    'Czujnik ruchu',
    'Mała gaśnica',
    'Zapas świec',
    'Mini zestaw wędkarski',
    'Komplet map drogowych',
    'Zestaw naprawczy do roweru',
    'Pompka ręczna',
    'Zapas linek stalowych'
];


// ======================================================
// DODATKOWA INFORMACJA
// ======================================================

const information = [

    'Zna 3 języki obce',
    'Zna 5 języków obcych',
    'Potrafi prowadzić ciężarówkę',
    'Potrafi prowadzić autobus',
    'Potrafi prowadzić motocykl',
    'Potrafi prowadzić łódź',
    'Ma doświadczenie w survivalu',
    'Przez 5 lat pracował(a) w wojsku',
    'Potrafi udzielać pierwszej pomocy',
    'Umie rozpalić ogień bez zapałek',
    'Potrafi naprawić urządzenia elektryczne',
    'Ma doświadczenie w uprawie warzyw',
    'Potrafi polować',
    'Umie łowić ryby',
    'Zna się na budowie',
    'Potrafi gotować dla dużej grupy',
    'Ma doświadczenie w pracy pod ziemią',
    'Potrafi rozpoznawać jadalne rośliny',
    'Ma bardzo dobrą pamięć',
    'Potrafi orientować się bez mapy',
    'Mieszkał(a) kilka lat poza cywilizacją',
    'Ma doświadczenie w ratownictwie',
    'Potrafi obsługiwać broń palną',
    'Potrafi naprawiać silniki',
    'Zna podstawy medycyny',
    'Rozpoznaje ślady zwierząt',
    'Potrafi budować schronienia',
    'Potrafi oczyszczać wodę',
    'Zna alfabet Morse’a',
    'Potrafi lutować',
    'Potrafi prowadzić łódź motorową',
    'Zna podstawy meteorologii',
    'Potrafi czytać mapy topograficzne',
    'Potrafi naprawić samochód',
    'Zna podstawy hydrauliki',
    'Zna podstawy elektryki',
    'Potrafi dowodzić grupą',
    'Potrafi negocjować',
    'Zna język migowy',
    'Zna podstawy psychologii',
    'Potrafi zszyć ranę',
    'Potrafi zrobić opatrunek',
    'Potrafi piec chleb',
    'Potrafi konserwować żywność',
    'Potrafi hodować zwierzęta',
    'Ma doświadczenie wojskowe',
    'Ma doświadczenie strażackie',
    'Potrafi pracować pod presją',
    'Ma bardzo dobry słuch',
    'Ma bardzo dobry wzrok',
    'Potrafi rozwiązywać konflikty',
    'Zna podstawy programowania',
    'Zna się na mechanice',
    'Przeżył(a) kilka dni samotnie w lesie',
    'Potrafi długo maszerować',
    'Potrafi filtrować wodę',
    'Zna techniki rozpalania ognia',
    'Potrafi wspinać się po linie',
    'Potrafi naprawić radio',
    'Potrafi prowadzić traktor',
    'Potrafi nurkować',
    'Potrafi przewidywać pogodę',
    'Potrafi znaleźć północ bez kompasu',
    'Zna się na geologii',
    'Rozpoznaje niebezpieczne grzyby',
    'Zna rośliny lecznicze',
    'Potrafi robić przetwory',
    'Potrafi wędzić mięso',
    'Zna zasady przechowywania żywności',
    'Potrafi gotować bez prądu',
    'Zna podstawy krawiectwa',
    'Potrafi naprawić ubrania',
    'Potrafi zrobić prostą pułapkę',
    'Potrafi rozebrać zwierzynę',
    'Potrafi naprawić rower',
    'Potrafi zbudować prosty generator',
    'Potrafi naprawić panel solarny',
    'Potrafi odzyskać dane z komputera',
    'Zna podstawy cyberbezpieczeństwa',
    'Potrafi obsługiwać drona',
    'Potrafi prowadzić szkolenie',
    'Potrafi przekonywać ludzi',
    'Jest dobrym liderem',
    'Jest dobrym organizatorem',
    'Ma fotograficzną pamięć',
    'Potrafi szybko liczyć',
    'Zna podstawy socjologii',
    'Zna historię wojskowości',
    'Zna podstawy ekonomii',
    'Potrafi prowadzić księgowość',
    'Zna podstawy prawa',
    'Potrafi pisać raporty',
    'Potrafi szybko czytać',
    'Ma doświadczenie w pracy zespołowej',
    'Dobrze znosi presję',
    'Potrafi naprawić zegarek',
    'Potrafi szyć',
    'Potrafi obrabiać drewno',
    'Potrafi obrabiać metal',
    'Potrafi spawać',
    'Potrafi murować',
    'Potrafi kłaść dach',
    'Potrafi prowadzić koparkę',
    'Potrafi obsługiwać dźwig',
    'Potrafi obsługiwać wózek widłowy',
    'Potrafi jeździć konno',
    'Potrafi pływać na długich dystansach',
    'Potrafi nurkować na bezdechu',
    'Potrafi udzielić CPR',
    'Zna procedury ewakuacyjne',
    'Zna procedury przeciwpożarowe',
    'Potrafi używać gaśnicy',
    'Potrafi organizować magazyn',
    'Potrafi liczyć zapasy',
    'Potrafi racjonować żywność',
    'Potrafi oszczędzać wodę',
    'Zna podstawy dezynfekcji',
    'Potrafi budować proste meble',
    'Potrafi naprawić drzwi',
    'Potrafi wymienić zamek',
    'Zna podstawy ochrony osobistej',
    'Potrafi obserwować otoczenie',
    'Potrafi rozpoznawać odgłosy zwierząt',
    'Potrafi tropić',
    'Zna podstawy bushcraftu',
    'Zna podstawy survivalu zimowego',
    'Zna podstawy survivalu pustynnego',
    'Zna podstawy survivalu wodnego',
    'Ma doświadczenie w górach',
    'Ma doświadczenie na morzu',
    'Ma doświadczenie w lesie',
    'Ma doświadczenie w jaskiniach',
    'Ma doświadczenie w pracy nocnej',
    'Ma doświadczenie w sytuacjach kryzysowych',
    'Uczestniczył(a) w akcjach ratunkowych',
    'Pracował(a) w szpitalu',
    'Pracował(a) w laboratorium',
    'Pracował(a) w kopalni',
    'Pracował(a) na statku',
    'Pracował(a) na lotnisku',
    'Pracował(a) w elektrowni',
    'Pracował(a) w gospodarstwie',
    'Pracował(a) w lesie',
    'Pracował(a) w restauracji',
    'Pracował(a) w magazynie',
    'Potrafi obsługiwać radio krótkofalowe',
    'Potrafi używać GPS',
    'Zna kilka węzłów',
    'Potrafi zbudować tratwę',
    'Potrafi zrobić prosty filtr wody',
    'Potrafi zrobić schronienie z drewna',
    'Potrafi gotować na ognisku',
    'Potrafi suszyć żywność',
    'Potrafi przygotować zapasy na miesiąc',
    'Zna podstawy zarządzania kryzysowego',
    'Potrafi planować długoterminowo',
    'Potrafi szybko podejmować decyzje',
    'Potrafi działać pod presją',
    'Zna podstawy farmakologii',
    'Potrafi rozpoznać zawał',
    'Potrafi rozpoznać udar',
    'Potrafi rozpoznać zatrucie',
    'Potrafi opiekować się rannymi',
    'Potrafi rozpoznać objawy odwodnienia',
    'Potrafi prowadzić działania gaśnicze',
    'Potrafi improwizować narzędzia',
    'Potrafi naprawić pompę wody',
    'Potrafi konserwować silniki',
    'Potrafi naprawić system wentylacyjny',
    'Zna podstawy chemii wody',
    'Zna podstawy mikrobiologii',
    'Potrafi diagnozować usterki elektryczne',
    'Potrafi naprawić instalację grzewczą',
    'Potrafi prowadzić negocjacje kryzysowe',
    'Potrafi koordynować ewakuację',
    'Potrafi organizować dyżury',
    'Potrafi przygotować plan obrony',
    'Potrafi prowadzić nasłuch radiowy',
    'Potrafi identyfikować skażenie chemiczne',
    'Potrafi rozpoznawać objawy infekcji',
    'Potrafi prowadzić uprawę hydroponiczną',
    'Potrafi naprawić system filtracji powietrza',
    'Potrafi przygotować plan racjonowania zapasów',
    'Potrafi improwizować opatrunki',
    'Potrafi zbudować piec prowizoryczny',
    'Potrafi naprawić uszkodzoną rurę',
    'Potrafi uszczelnić przeciek',
    'Potrafi zabezpieczyć pęknięcie konstrukcji',
    'Potrafi konserwować żywność bez lodówki',
    'Potrafi zbudować antenę radiową',
    'Potrafi odczytać prosty szyfr',
    'Potrafi ocenić jakość gleby',
    'Potrafi znaleźć wodę w terenie',
    'Potrafi przygotować plan rotacji zapasów'
];


// ======================================================
// TAJEMNICE
// ======================================================

const secrets = [

    'Był(a) skazany(a) za oszustwo',
    'Ukrywa konflikt z prawem',
    'Zna lokalizację magazynu żywności',
    'Ma nieujawnione doświadczenie wojskowe',
    'Kłamał(a) na temat wykształcenia',
    'Przez kilka lat był(a) bezdomny(a)',
    'Ma rodzinę prawdopodobnie żyjącą poza bunkrem',
    'Zna kod do starego magazynu wojskowego',
    'Kiedyś uratował(a) trzy osoby z pożaru',
    'Jest odpowiedzialny(a) za poważny wypadek',
    'Pracował(a) dla służb specjalnych',
    'Posiada licencję pilota, o której nikomu nie powiedział(a)',
    'Zna wejście do opuszczonego schronu',
    'Ma ukryty zapas leków',
    'Ma ukryty zapas żywności',
    'Ma ukryty zapas paliwa',
    'Ma ukryty telefon satelitarny',
    'Wie o dodatkowym wyjściu z bunkra',
    'Zna lokalizację czystego źródła wody',
    'Zna lokalizację gospodarstwa poza miastem',
    'Kiedyś pracował(a) jako ratownik',
    'Ukrywa prawdziwy zawód',
    'Ma doświadczenie w hakowaniu systemów',
    'Zna osobę pracującą w wojsku',
    'Zna osobę pracującą w szpitalu',
    'Zna osobę posiadającą farmę',
    'Ma klucz do nieznanego pomieszczenia',
    'Znalazł(a) mapę podziemnych tuneli',
    'Ukrywa ciężki konflikt rodzinny',
    'Ma dług wobec jednego z ocalałych',
    'Kiedyś zdradził(a) bliskiego przyjaciela',
    'Był(a) świadkiem przestępstwa',
    'Przez rok mieszkał(a) samotnie w lesie',
    'Przeżył(a) poważną katastrofę',
    'Przeżył(a) pożar domu',
    'Przeżył(a) katastrofę samochodową',
    'Ma doświadczenie w nielegalnym handlu',
    'Umie otwierać zamki bez klucza',
    'Zna podstawy fałszowania dokumentów',
    'Ma ukryty nóż',
    'Ma ukryte narzędzia',
    'Ma schowany zapas baterii',
    'Zna tajny kanał radiowy',
    'Zna częstotliwość służb ratunkowych',
    'Pracował(a) kiedyś w laboratorium wojskowym',
    'Ma dostęp do danych o katastrofie',
    'Wie więcej o katastrofie, niż mówi',
    'Podejrzewa, że bunkier ma ukryte pomieszczenie',
    'Zna plan techniczny bunkra',
    'Kiedyś pracował(a) przy budowie podobnego bunkra',
    'Zna system wentylacji tego typu obiektów',
    'Zna system energetyczny tego typu obiektów',
    'Zna system filtracji tego typu obiektów',
    'Ukrywa wartościową mapę',
    'Posiada listę lokalizacji magazynów awaryjnych',
    'Wie, gdzie może znajdować się paliwo',
    'Wie, gdzie może znajdować się lekarstwo',
    'Ma doświadczenie w przesłuchaniach',
    'Potrafi bardzo dobrze kłamać',
    'Jest wyjątkowo dobry(a) w rozpoznawaniu kłamstw',
    'Kiedyś pracował(a) jako prywatny detektyw',
    'Był(a) członkiem grupy survivalowej',
    'Był(a) instruktorem harcerstwa',
    'Ma doświadczenie w polowaniu kłusowniczym',
    'Potrafi obsługiwać sprzęt wojskowy',
    'Potrafi naprawiać broń',
    'Ukrywa problemy finansowe',
    'Ma duży majątek poza bunkrem',
    'Posiada kryptowaluty bez realnej wartości po katastrofie',
    'Ma bliską osobę wśród innych ocalałych',
    'Nie ufa jednej losowej osobie w grupie',
    'Jest gotów/gotowa poświęcić innych, by przetrwać',
    'Nie jest gotów/gotowa nikogo poświęcić',
    'Przysiągł/przysięgła chronić słabszych',
    'Ma silne poczucie winy',
    'Przez lata przygotowywał(a) się na katastrofę',
    'Nigdy wcześniej nie myślał(a) o survivalu',
    'Ukrywa, że boi się opuszczenia bunkra',
    'Chce opuścić bunkier jak najszybciej',
    'Nie zamierza nigdy opuszczać bunkra',
    'Zna techniki przesłuchań',
    'Zna techniki mediacji',
    'Potrafi wpływać na zachowanie grupy',
    'Ma historię agresywnych zachowań',
    'Nigdy nie użył(a) przemocy',
    'Kiedyś uratował(a) tonącego człowieka',
    'Kiedyś porzucił(a) kogoś w niebezpieczeństwie',
    'Ukrywa dodatkowe leki',
    'Ukrywa dodatkową żywność',
    'Ukrywa dodatkowe narzędzia',
    'Ukrywa radio',
    'Ukrywa znajomość alfabetu Morse’a',
    'Ukrywa znajomość pierwszej pomocy',
    'Ma doświadczenie w pracy z materiałami niebezpiecznymi',
    'Potrafi wykrywać skażenie chemiczne',
    'Potrafi oceniać jakość wody',
    'Zna techniki konserwacji żywności',
    'Zna techniki hodowli hydroponicznej',
    'Ma doświadczenie z panelami solarnymi',
    'Ma doświadczenie z generatorami diesla',
    'Ma doświadczenie z systemami filtracji powietrza',
    'Ma doświadczenie z pompami wodnymi',
    'Ma doświadczenie w górnictwie',
    'Pracował(a) w podziemiach',
    'Ma doświadczenie w ciasnych przestrzeniach',
    'Zna zasady ewakuacji z tuneli',
    'Potrafi prowadzić działania przeciwpożarowe',
    'Zna techniki gaszenia pożarów elektrycznych',
    'Zna techniki gaszenia pożarów chemicznych',
    'Ma doświadczenie w zarządzaniu zapasami',
    'Potrafi wykryć zepsute racje żywnościowe',
    'Zna zasady racjonowania wody',
    'Zna podstawy logistyki kryzysowej',
    'Zna procedury kwarantanny',
    'Ma doświadczenie w izolowaniu chorych',
    'Potrafi rozpoznać objawy zatrucia',
    'Potrafi rozpoznać objawy odwodnienia',
    'Ma doświadczenie w opiece nad rannymi',
    'Potrafi improwizować sprzęt medyczny',
    'Ma doświadczenie w szyciu ran',
    'Ma doświadczenie w pracy na farmie',
    'Ma doświadczenie w hodowli drobiu',
    'Ma doświadczenie w hodowli królików',
    'Zna podstawy pszczelarstwa',
    'Potrafi budować proste pułapki',
    'Potrafi wytwarzać proste narzędzia',
    'Potrafi naprawiać ubrania',
    'Potrafi robić mydło',
    'Potrafi przygotować prosty środek dezynfekujący',
    'Zna receptury prostych konserw',
    'Potrafi destylować wodę',
    'Potrafi zbudować prosty filtr piaskowy',
    'Zna podstawy uzdatniania ścieków',
    'Ma doświadczenie w ratownictwie wodnym',
    'Ma doświadczenie w ratownictwie górskim',
    'Ma doświadczenie w pracy na morzu',
    'Ma doświadczenie w lotnictwie',
    'Zna podstawy nawigacji lotniczej',
    'Potrafi czytać mapy pogodowe',
    'Ma doświadczenie w pracy z radiem',
    'Zna wojskowe procedury komunikacyjne',
    'Zna podstawy szyfrowania',
    'Potrafi naprawić antenę',
    'Potrafi zbudować prosty nadajnik',
    'Ma wyjątkowo dobrą pamięć przestrzenną',
    'Ma wyjątkowo dobry słuch',
    'Ma wyjątkowo dobry wzrok w ciemności',
    'Ma bardzo wysoką tolerancję bólu',
    'Ma bardzo wysoką tolerancję stresu',
    'Ma wyjątkowo silną motywację do przetrwania',
    'Nie chce zostać liderem',
    'Chce przejąć kontrolę nad grupą',
    'Ukrywa, że zna jednego z innych graczy sprzed katastrofy',
    'Zna kompromitujący sekret jednego z ocalałych',
    'Ma zapisane współrzędne nieznanego obiektu',
    'Ma fragment wojskowej mapy',
    'Ma hasło do starego terminala',
    'Zna procedurę uruchomienia agregatu awaryjnego',
    'Wie, gdzie jest ręczny zawór wody',
    'Wie, jak odłączyć uszkodzony obwód elektryczny',
    'Zna procedurę awaryjnej wentylacji',
    'Potrafi otworzyć zablokowane drzwi techniczne',
    'Wie, jak uszczelnić przeciek',
    'Potrafi zbudować prowizoryczną antenę',
    'Zna podstawy dekontaminacji',
    'Potrafi prowadzić grupę nocą',
    'Potrafi ocenić bezpieczeństwo budynku',
    'Zna podstawy konstrukcji schronów',
    'Potrafi obliczyć zużycie zapasów',
    'Ma doświadczenie w zarządzaniu ludźmi',
    'Ukrywa, że kiedyś był(a) liderem sekty',
    'Ukrywa, że kiedyś należał(a) do organizacji przestępczej',
    'Ukrywa, że uciekł(a) z więzienia',
    'Został(a) kiedyś niesłusznie oskarżony(a)',
    'Ma historię konfliktów z prawem',
    'Kiedyś pracował(a) jako informator',
    'Ma wyjątkowo silny instynkt przetrwania',
    'Ma wyjątkowo silne poczucie obowiązku',
    'Jest gotów/gotowa zostać na zewnątrz dla grupy',
    'Nie zamierza ryzykować dla nikogo',
    'Potajemnie zapisuje wszystkie decyzje grupy',
    'Podejrzewa, że ktoś w grupie kłamie'
];


// ======================================================
// CHARACTER DATA
// ======================================================

const characterData = {
    maleNames,
    femaleNames,
    surnamePairs,
    minAge: 15,
    maxAge: 110,
    professions,
    health,
    characterTraits,
    phobias,
    hobbies,
    baggage,
    secrets,
    information
};


// ======================================================
// WYDARZENIA
// ======================================================

const bunkerEvents = [

    {
        title: '⚡ AWARIA GENERATORA',

        description:
            'Główny generator nagle gaśnie. Wentylacja przechodzi na zasilanie awaryjne.',

        tags: [
            'mechanical',
            'electrical',
            'energy'
        ],

        success:
            'Usterkę udało się szybko zlokalizować i usunąć.',

        failure:
            'Naprawa przeciąga się, a część energii zostaje utracona.',

        successImpact: {
            energy: -4
        },

        failureImpact: {
            energy: -18,
            filters: -5
        }
    },

    {
        title: '💧 ZANIECZYSZCZONA WODA',

        description:
            'Woda zaczyna mieć metaliczny zapach. Czujniki pokazują nieprawidłowe parametry.',

        tags: [
            'water',
            'chemistry',
            'medical',
            'science'
        ],

        success:
            'Grupa znajduje źródło problemu i oczyszcza instalację.',

        failure:
            'Część zapasu wody trzeba zutylizować.',

        successImpact: {
            water: -4
        },

        failureImpact: {
            water: -22,
            medicine: -3
        }
    },

    {
        title: '🔥 POŻAR W MAGAZYNIE',

        description:
            'W magazynie żywności pojawia się dym. Ogień szybko zbliża się do zapasów.',

        tags: [
            'fire',
            'rescue',
            'construction',
            'leadership'
        ],

        success:
            'Pożar zostaje opanowany, zanim obejmuje cały magazyn.',

        failure:
            'Ogień niszczy część zapasów i uszkadza ścianę.',

        successImpact: {
            food: -1
        },

        failureImpact: {
            food: -4,
            integrity: -8
        }
    },

    {
        title: '🩸 POWAŻNY URAZ',

        description:
            'Podczas pracy w bunkrze jedna z osób zostaje poważnie ranna.',

        tags: [
            'medical',
            'rescue'
        ],

        success:
            'Rana zostaje prawidłowo zabezpieczona.',

        failure:
            'Zużyto dużą ilość leków i środków opatrunkowych.',

        successImpact: {
            medicine: -5
        },

        failureImpact: {
            medicine: -20
        }
    },

    {
        title: '🌱 CHOROBA ROŚLIN',

        description:
            'Rośliny w uprawie zaczynają żółknąć. Część liści pokrywa nieznany nalot.',

        tags: [
            'farming',
            'biology',
            'science',
            'chemistry'
        ],

        success:
            'Chore rośliny zostają odizolowane.',

        failure:
            'Znaczna część przyszłych plonów przepada.',

        successImpact: {},

        failureImpact: {
            food: -3
        }
    },

    {
        title: '🛠️ USZKODZONA POMPA',

        description:
            'Pompa wody przestaje utrzymywać właściwe ciśnienie.',

        tags: [
            'mechanical',
            'water',
            'electrical'
        ],

        success:
            'Pompa zostaje naprawiona.',

        failure:
            'Zapas wody spada, zanim udaje się uruchomić system awaryjny.',

        successImpact: {
            water: -3
        },

        failureImpact: {
            water: -15,
            energy: -4
        }
    },

    {
        title: '☣️ PODEJRZENIE SKAŻENIA',

        description:
            'Jeden z czujników wykrywa możliwe skażenie przy wejściu.',

        tags: [
            'chemistry',
            'medical',
            'science',
            'survival'
        ],

        success:
            'Strefa zostaje bezpiecznie odkażona.',

        failure:
            'Zużyto filtry i środki medyczne.',

        successImpact: {
            filters: -4
        },

        failureImpact: {
            filters: -15,
            medicine: -8
        }
    },

    {
        title: '🏚️ PĘKNIĘCIE KONSTRUKCJI',

        description:
            'Po silnym wstrząsie na ścianie pojawia się szerokie pęknięcie.',

        tags: [
            'construction',
            'engineering',
            'mechanical'
        ],

        success:
            'Ściana zostaje podparta i zabezpieczona.',

        failure:
            'Konstrukcja bunkra staje się wyraźnie słabsza.',

        successImpact: {
            integrity: -3
        },

        failureImpact: {
            integrity: -18
        }
    },

    {
        title: '🌬️ FILTRACJA POWIETRZA',

        description:
            'System zgłasza gwałtowny spadek przepływu powietrza.',

        tags: [
            'electrical',
            'mechanical',
            'chemistry',
            'engineering'
        ],

        success:
            'Filtr zostaje oczyszczony i system wraca do pracy.',

        failure:
            'Trzeba zużyć zapasowy wkład filtracyjny.',

        successImpact: {
            filters: -5
        },

        failureImpact: {
            filters: -22,
            energy: -3
        }
    },

    {
        title: '📻 SŁABY SYGNAŁ RADIOWY',

        description:
            'Radio odbiera słaby sygnał. Ktoś nadaje powtarzające się współrzędne.',

        tags: [
            'radio',
            'communication',
            'technology',
            'navigation'
        ],

        success:
            'Udaje się oczyścić sygnał i zapisać informacje.',

        failure:
            'Próby odbioru zużywają energię, ale treści nie da się odczytać.',

        successImpact: {},

        failureImpact: {
            energy: -5
        }
    },

    {
        title: '🍖 ZEPSUTE ZAPASY',

        description:
            'Część konserw w magazynie jest napuchnięta.',

        tags: [
            'cooking',
            'medical',
            'biology',
            'logistics'
        ],

        success:
            'Uszkodzona partia zostaje odseparowana.',

        failure:
            'Trzeba wyrzucić znaczną część żywności.',

        successImpact: {
            food: -1
        },

        failureImpact: {
            food: -5
        }
    },

    {
        title: '❄️ AWARIA OGRZEWANIA',

        description:
            'Temperatura w bunkrze zaczyna gwałtownie spadać.',

        tags: [
            'mechanical',
            'electrical',
            'energy',
            'engineering'
        ],

        success:
            'Ogrzewanie wraca do pracy.',

        failure:
            'Awaria pochłania dużą część energii.',

        successImpact: {
            energy: -5
        },

        failureImpact: {
            energy: -16,
            integrity: -4
        }
    },

    {
        title: '🚪 ZABLOKOWANE DRZWI',

        description:
            'Drzwi do części technicznej całkowicie się blokują.',

        tags: [
            'mechanical',
            'construction',
            'security'
        ],

        success:
            'Mechanizm zostaje odblokowany.',

        failure:
            'Drzwi trzeba sforsować.',

        successImpact: {},

        failureImpact: {
            integrity: -8
        }
    },

    {
        title: '🧯 WYCIEK GAZU',

        description:
            'Czujniki wskazują możliwy wyciek gazu.',

        tags: [
            'chemistry',
            'mechanical',
            'fire',
            'engineering'
        ],

        success:
            'Zawór zostaje zamknięty, a pomieszczenie przewietrzone.',

        failure:
            'System filtracji musi pracować na maksymalnej mocy.',

        successImpact: {
            filters: -3
        },

        failureImpact: {
            filters: -14,
            energy: -6
        }
    },

    {
        title: '🦠 CHORY MIESZKANIEC',

        description:
            'Jedna z osób ma gorączkę i silne osłabienie.',

        tags: [
            'medical',
            'biology',
            'science'
        ],

        success:
            'Chory zostaje bezpiecznie odizolowany.',

        failure:
            'Zużyto dużo leków i środków ochronnych.',

        successImpact: {
            medicine: -6
        },

        failureImpact: {
            medicine: -18,
            filters: -4
        }
    },

    {
        title: '📦 CHAOS W MAGAZYNIE',

        description:
            'Część zapasów została źle oznaczona.',

        tags: [
            'logistics',
            'leadership',
            'technology'
        ],

        success:
            'Zapasy zostają uporządkowane.',

        failure:
            'Część zasobów przepada.',

        successImpact: {},

        failureImpact: {
            food: -2,
            medicine: -5
        }
    },

    {
        title: '🐀 SZCZURY',

        description:
            'W magazynie pojawiają się ślady gryzoni.',

        tags: [
            'hunting',
            'farming',
            'survival',
            'biology'
        ],

        success:
            'Gryzonie zostają usunięte.',

        failure:
            'Szkody w żywności okazują się poważne.',

        successImpact: {
            food: -1
        },

        failureImpact: {
            food: -4
        }
    },

    {
        title: '🌊 PRZECIEK',

        description:
            'Woda przedostaje się przez łączenie rur.',

        tags: [
            'water',
            'mechanical',
            'construction'
        ],

        success:
            'Przeciek zostaje uszczelniony.',

        failure:
            'Część korytarza zostaje zalana.',

        successImpact: {
            water: -2
        },

        failureImpact: {
            water: -10,
            energy: -8,
            integrity: -4
        }
    },

    {
        title: '🔌 ZWARCIE',

        description:
            'W rozdzielni słychać trzask. Część bunkra traci zasilanie.',

        tags: [
            'electrical',
            'technology',
            'engineering'
        ],

        success:
            'Uszkodzony obwód zostaje odłączony.',

        failure:
            'Zwarcie uszkadza kolejne elementy instalacji.',

        successImpact: {
            energy: -4
        },

        failureImpact: {
            energy: -15
        }
    },

    {
        title: '🌿 BRAK NAWOZU',

        description:
            'Uprawa hydroponiczna wykazuje niedobory składników odżywczych.',

        tags: [
            'farming',
            'chemistry',
            'biology'
        ],

        success:
            'Udaje się przygotować zastępczą mieszankę.',

        failure:
            'Przyszłe plony będą znacznie mniejsze.',

        successImpact: {},

        failureImpact: {
            food: -2
        }
    },

    {
        title: '💊 BRAK LEKÓW',

        description:
            'Część leków okazuje się przeterminowana.',

        tags: [
            'medical',
            'chemistry',
            'logistics'
        ],

        success:
            'Przydatne preparaty zostają oddzielone.',

        failure:
            'Duża część leków trafia do utylizacji.',

        successImpact: {
            medicine: -5
        },

        failureImpact: {
            medicine: -22
        }
    },

    {
        title: '🧱 ZAWALONY KORYTARZ',

        description:
            'Fragment sufitu blokuje dostęp do magazynu.',

        tags: [
            'construction',
            'engineering',
            'mechanical',
            'rescue'
        ],

        success:
            'Korytarz zostaje bezpiecznie odgruzowany.',

        failure:
            'Dostęp do części zapasów zostaje utracony.',

        successImpact: {
            integrity: -3
        },

        failureImpact: {
            integrity: -12,
            food: -2
        }
    }
];


// ======================================================
// TAGI PROFESJI / UMIEJĘTNOŚCI
// ======================================================

const skillRules = [

    {
        keywords: [
            'lekarz',
            'chirurg',
            'pielęg',
            'ratownik',
            'medycz',
            'farmace',
            'dentyst',
            'fizjoter',
            'położ',
            'szpital',
            'pierwszej pomocy',
            'cpr',
            'ranę',
            'opatrunek',
            'farmakolog'
        ],

        tags: [
            'medical',
            'rescue'
        ]
    },

    {
        keywords: [
            'mechanik',
            'silnik',
            'maszyn',
            'samoch',
            'generator',
            'pompę'
        ],

        tags: [
            'mechanical',
            'engineering'
        ]
    },

    {
        keywords: [
            'elektryk',
            'elektron',
            'energet',
            'fotowolta',
            'lutować',
            'elektrycz',
            'akumulator'
        ],

        tags: [
            'electrical',
            'energy',
            'technology'
        ]
    },

    {
        keywords: [
            'rolnik',
            'ogrod',
            'pszcz',
            'hodow',
            'upraw',
            'hydropon',
            'gleby',
            'roślin'
        ],

        tags: [
            'farming',
            'biology'
        ]
    },

    {
        keywords: [
            'chemik',
            'chemii',
            'laborator',
            'skażenie',
            'dezynfek',
            'uzdatnian'
        ],

        tags: [
            'chemistry',
            'science'
        ]
    },

    {
        keywords: [
            'biolog',
            'mikrobi',
            'genety',
            'grzyb',
            'infekcj'
        ],

        tags: [
            'biology',
            'science'
        ]
    },

    {
        keywords: [
            'hydraul',
            'wod',
            'filtr wody',
            'rurę',
            'przeciek'
        ],

        tags: [
            'water',
            'mechanical'
        ]
    },

    {
        keywords: [
            'budowl',
            'architekt',
            'murar',
            'stolar',
            'cieśl',
            'dekar',
            'konstrukcj',
            'schron'
        ],

        tags: [
            'construction',
            'engineering'
        ]
    },

    {
        keywords: [
            'strażak',
            'pożar',
            'gaśnic',
            'przeciwpożar'
        ],

        tags: [
            'fire',
            'rescue'
        ]
    },

    {
        keywords: [
            'myśliw',
            'polowa',
            'trop',
            'pułapk',
            'zwierzyn'
        ],

        tags: [
            'hunting',
            'survival'
        ]
    },

    {
        keywords: [
            'survival',
            'bushcraft',
            'teren',
            'schronienia',
            'ognia bez zapałek'
        ],

        tags: [
            'survival',
            'navigation'
        ]
    },

    {
        keywords: [
            'kuchar',
            'piekarz',
            'gotować',
            'konserwować żywność',
            'wędzić mięso'
        ],

        tags: [
            'cooking',
            'food'
        ]
    },

    {
        keywords: [
            'logist',
            'magazyn',
            'zapasy',
            'racjon',
            'rotacji zapasów'
        ],

        tags: [
            'logistics'
        ]
    },

    {
        keywords: [
            'radio',
            'morse',
            'antena',
            'nadajnik'
        ],

        tags: [
            'radio',
            'communication',
            'technology'
        ]
    },

    {
        keywords: [
            'programist',
            'informat',
            'cyber',
            'administrator',
            'komputer',
            'szyfr'
        ],

        tags: [
            'technology'
        ]
    },

    {
        keywords: [
            'pilot',
            'kartograf',
            'geodet',
            'nawig',
            'gps',
            'mapy',
            'meteorolog',
            'żeglar',
            'kapitan'
        ],

        tags: [
            'navigation'
        ]
    },

    {
        keywords: [
            'policjant',
            'żołnierz',
            'ochroniarz',
            'detektyw',
            'broń',
            'obrony'
        ],

        tags: [
            'security',
            'leadership'
        ]
    },

    {
        keywords: [
            'lider',
            'dowodzić',
            'negocj',
            'koordyn',
            'mediator'
        ],

        tags: [
            'leadership',
            'communication'
        ]
    },

    {
        keywords: [
            'inżynier',
            'technik',
            'fizyk',
            'naukowiec'
        ],

        tags: [
            'engineering',
            'science'
        ]
    }
];


// ======================================================
// RANDOM
// ======================================================

function randomItem(array) {
    return array[
        Math.floor(
            Math.random() *
            array.length
        )
    ];
}


function randomInt(
    min,
    max
) {
    return Math.floor(
        Math.random() *
        (
            max -
            min +
            1
        )
    ) + min;
}


function clamp(
    value,
    min,
    max
) {
    return Math.max(
        min,
        Math.min(
            max,
            value
        )
    );
}


function randomAge() {
    return randomInt(
        characterData.minAge,
        characterData.maxAge
    );
}


function randomUnused(
    array,
    usedSet,
    keyFunction = value =>
        typeof value === 'string'
            ? value
            : JSON.stringify(value)
) {
    const available =
        array.filter(
            item =>
                !usedSet.has(
                    keyFunction(item)
                )
        );

    const value =
        randomItem(
            available.length
                ? available
                : array
        );

    usedSet.add(
        keyFunction(value)
    );

    return value;
}


// ======================================================
// NAZWISKO
// ======================================================

function getSurname(
    gender,
    usedSet
) {
    const pair =
        randomUnused(
            characterData.surnamePairs,
            usedSet,
            item =>
                `${item[0]}|${item[1]}`
        );

    return gender === 'Kobieta'
        ? pair[1]
        : pair[0];
}


// ======================================================
// BIOLOGIA
// ======================================================

function generateBiology(
    gender
) {
    const height =
        gender === 'Mężczyzna'
            ? randomInt(
                158,
                205
            )
            : randomInt(
                148,
                195
            );

    const bodyTypes = [

        {
            name:
                'Bardzo szczupła sylwetka',

            bmi: [
                16.5,
                18.4
            ],

            fitness:
                'niska'
        },

        {
            name:
                'Szczupła sylwetka',

            bmi: [
                18.5,
                20.5
            ],

            fitness:
                'przeciętna'
        },

        {
            name:
                'Przeciętna sylwetka',

            bmi: [
                20.6,
                24.8
            ],

            fitness:
                'przeciętna'
        },

        {
            name:
                'Atletyczna sylwetka',

            bmi: [
                21.5,
                25.5
            ],

            fitness:
                'wysoka'
        },

        {
            name:
                'Muskularna sylwetka',

            bmi: [
                24,
                29
            ],

            fitness:
                'wysoka'
        },

        {
            name:
                'Krępa sylwetka',

            bmi: [
                24,
                28
            ],

            fitness:
                'przeciętna'
        },

        {
            name:
                'Sylwetka z nadwagą',

            bmi: [
                27,
                31.5
            ],

            fitness:
                'niska'
        },

        {
            name:
                'Otyła sylwetka',

            bmi: [
                32,
                39
            ],

            fitness:
                'niska'
        }
    ];


    const weighted = [

        bodyTypes[0],

        bodyTypes[1],
        bodyTypes[1],

        bodyTypes[2],
        bodyTypes[2],
        bodyTypes[2],

        bodyTypes[3],
        bodyTypes[3],

        bodyTypes[4],

        bodyTypes[5],

        bodyTypes[6],

        bodyTypes[7]

    ];


    const body =
        randomItem(
            weighted
        );


    const bmi =
        body.bmi[0] +
        Math.random() *
        (
            body.bmi[1] -
            body.bmi[0]
        );


    const meters =
        height /
        100;


    const weight =
        Math.round(
            bmi *
            meters *
            meters
        );


    return {
        height,
        weight,
        bodyType:
            body.name,
        fitness:
            body.fitness
    };
}


// ======================================================
// WIEK MINIMALNY DLA ZAWODU
// ======================================================

function getProfessionMinAge(
    profession
) {
    const p =
        profession.toLowerCase();


    if (
        p.includes(
            'uczeń'
        )
    ) {
        return 15;
    }


    if (
        p.includes(
            'praktykant'
        )
    ) {
        return 15;
    }


    if (
        p.includes(
            'wolontariusz'
        )
    ) {
        return 15;
    }


    if (
        p.includes(
            'student'
        )
    ) {
        return 18;
    }


    if (
        [
            'chirurg',
            'anestezjolog',
            'kardiolog',
            'neurolog',
            'pediatra',
            'psychiatra'

        ].some(
            x =>
                p.includes(x)
        )
    ) {
        return 28;
    }


    if (
        [
            'lekarz',
            'dentysta',
            'weterynarz',
            'farmaceuta',
            'psycholog',
            'prawnik',
            'sędzia',
            'prokurator',
            'architekt'

        ].some(
            x =>
                p.includes(x)
        )
    ) {
        return 24;
    }


    if (
        [
            'pilot',
            'kontroler lotów',
            'policjant',
            'żołnierz',
            'ratownik medyczny'

        ].some(
            x =>
                p.includes(x)
        )
    ) {
        return 20;
    }


    if (
        [
            'kierowca ciężarówki',
            'kierowca autobusu',
            'maszynista',
            'operator dźwigu'

        ].some(
            x =>
                p.includes(x)
        )
    ) {
        return 21;
    }


    return 18;
}


// ======================================================
// LOSOWANIE ZAWODU
// ======================================================

function pickProfession(
    age,
    usedProfessions
) {
    const available =
        characterData.professions.filter(
            profession =>
                getProfessionMinAge(
                    profession
                ) <= age
        );


    return randomUnused(
        available.length
            ? available
            : characterData.professions,
        usedProfessions
    );
}


// ======================================================
// STAŻ
// ======================================================

function generateExperience(
    age,
    profession
) {
    const minAge =
        getProfessionMinAge(
            profession
        );


    const maxPossible =
        Math.max(
            0,
            Math.min(
                50,
                age -
                minAge
            )
        );


    const lower =
        profession
            .toLowerCase();


    if (
        lower.includes(
            'uczeń'
        )
    ) {
        return 0;
    }


    if (
        lower.includes(
            'student'
        )
    ) {
        return randomInt(
            0,
            Math.min(
                3,
                maxPossible
            )
        );
    }


    if (
        lower.includes(
            'praktykant'
        )
    ) {
        return randomInt(
            0,
            Math.min(
                2,
                maxPossible
            )
        );
    }


    if (
        maxPossible <=
        0
    ) {
        return 0;
    }


    return randomInt(
        0,
        maxPossible
    );
}


function experienceText(
    years
) {
    if (
        years === 0
    ) {
        return 'mniej niż rok';
    }


    if (
        years === 1
    ) {
        return '1 rok';
    }


    if (
        years >= 2 &&
        years <= 4
    ) {
        return `${years} lata`;
    }


    return `${years} lat`;
}


// ======================================================
// GENEROWANIE POSTACI
// ======================================================

function generateCharactersForPlayers(
    game
) {
    const used = {

        maleNames:
            new Set(),

        femaleNames:
            new Set(),

        surnames:
            new Set(),

        professions:
            new Set(),

        health:
            new Set(),

        traits:
            new Set(),

        phobias:
            new Set(),

        hobbies:
            new Set(),

        baggage:
            new Set(),

        secrets:
            new Set(),

        information:
            new Set()
    };


    for (
        const player
        of game.players
    ) {
        const gender =
            randomItem([
                'Kobieta',
                'Mężczyzna'
            ]);


        const age =
            randomAge();


        const name =
            gender ===
            'Mężczyzna'
                ? randomUnused(
                    characterData.maleNames,
                    used.maleNames
                )
                : randomUnused(
                    characterData.femaleNames,
                    used.femaleNames
                );


        const profession =
            pickProfession(
                age,
                used.professions
            );


        const biology =
            generateBiology(
                gender
            );


        player.character = {

            name,

            surname:
                getSurname(
                    gender,
                    used.surnames
                ),

            age,

            gender,

            ...biology,

            profession,

            experience:
                generateExperience(
                    age,
                    profession
                ),

            health:
                randomUnused(
                    characterData.health,
                    used.health
                ),

            characterTrait:
                randomUnused(
                    characterData.characterTraits,
                    used.traits
                ),

            phobia:
                randomUnused(
                    characterData.phobias,
                    used.phobias
                ),

            hobby:
                randomUnused(
                    characterData.hobbies,
                    used.hobbies
                ),

            baggage:
                randomUnused(
                    characterData.baggage,
                    used.baggage
                ),

            secret:
                randomUnused(
                    characterData.secrets,
                    used.secrets
                ),

            information:
                randomUnused(
                    characterData.information,
                    used.information
                )
        };


        console.log(
            `🎲 ${player.username}: ` +
            `${player.character.name} ` +
            `${player.character.surname}, ` +
            `${player.character.age} lat, ` +
            `${player.character.profession}`
        );
    }
}


// ======================================================
// BUNKIER
// ======================================================

function generateBunker() {

    const roomPool = [

        'mała szklarnia',
        'warsztat mechaniczny',
        'punkt medyczny',
        'magazyn żywności',
        'pomieszczenie radiowe',
        'małe laboratorium',
        'hydroponika',
        'magazyn części',
        'kuchnia',
        'chłodnia',
        'pomieszczenie dekontaminacyjne',
        'biblioteka techniczna',
        'studnia głębinowa',
        'magazyn narzędzi',
        'pomieszczenie awaryjnego zasilania'
    ];


    const problems = [

        'jeden z filtrów powietrza jest zużyty',
        'generator pracuje nierówno',
        'w dolnym korytarzu pojawia się wilgoć',
        'część dokumentacji technicznej zaginęła',
        'jedno pomieszczenie jest zamknięte',
        'studnia daje mniej wody niż przewidywano',
        'instalacja elektryczna była wielokrotnie naprawiana',
        'część żywności ma nieczytelne daty ważności',
        'jedno z wyjść awaryjnych jest zablokowane',
        'system ogrzewania wymaga częstego restartu'
    ];


    const rooms =
        [];


    while (
        rooms.length <
        4
    ) {
        const room =
            randomItem(
                roomPool
            );


        if (
            !rooms.includes(
                room
            )
        ) {
            rooms.push(
                room
            );
        }
    }


    return {

        capacity:
            BUNKER_CAPACITY,

        area:
            randomInt(
                140,
                420
            ),

        foodMonths:
            randomInt(
                8,
                24
            ),

        waterSource:
            randomItem([

                'studnia głębinowa',

                'zbiornik + system filtracji',

                'zamknięty obieg wody',

                'studnia + awaryjne zbiorniki'

            ]),

        waterReserve:
            randomInt(
                65,
                100
            ),

        energySource:
            randomItem([

                'generator diesla',

                'generator + panele słoneczne',

                'akumulatory + generator',

                'mała turbina + generator'

            ]),

        energy:
            randomInt(
                65,
                100
            ),

        filters:
            randomInt(
                70,
                100
            ),

        integrity:
            randomInt(
                80,
                100
            ),

        medicine:
            randomInt(
                60,
                100
            ),

        exits:
            randomInt(
                1,
                3
            ),

        rooms,

        problem:
            randomItem(
                problems
            )
    };
}


function bunkerStatusText(
    bunker
) {
    return (

        `📐 Powierzchnia: **${bunker.area} m²**\n` +

        `👥 Pojemność: **${bunker.capacity} osoby**\n` +

        `🍖 Żywność: **około ${bunker.foodMonths} mies.**\n` +

        `💧 Woda: **${bunker.waterSource}** (${bunker.waterReserve}%)\n` +

        `⚡ Energia: **${bunker.energySource}** (${bunker.energy}%)\n` +

        `🌬️ Filtry: **${bunker.filters}%**\n` +

        `🧱 Stan konstrukcji: **${bunker.integrity}%**\n` +

        `💊 Zapasy medyczne: **${bunker.medicine}%**\n` +

        `🚪 Wyjścia: **${bunker.exits}**\n` +

        `🏠 Pomieszczenia: **${bunker.rooms.join(', ')}**\n` +

        `⚠️ Problem początkowy: **${bunker.problem}**`
    );
}


// ======================================================
// IMPACT
// ======================================================

function applyImpact(
    bunker,
    impact = {}
) {
    if (
        impact.food
    ) {
        bunker.foodMonths =
            Math.max(
                0,
                bunker.foodMonths +
                impact.food
            );
    }


    if (
        impact.water
    ) {
        bunker.waterReserve =
            clamp(
                bunker.waterReserve +
                impact.water,
                0,
                100
            );
    }


    if (
        impact.energy
    ) {
        bunker.energy =
            clamp(
                bunker.energy +
                impact.energy,
                0,
                100
            );
    }


    if (
        impact.filters
    ) {
        bunker.filters =
            clamp(
                bunker.filters +
                impact.filters,
                0,
                100
            );
    }


    if (
        impact.integrity
    ) {
        bunker.integrity =
            clamp(
                bunker.integrity +
                impact.integrity,
                0,
                100
            );
    }


    if (
        impact.medicine
    ) {
        bunker.medicine =
            clamp(
                bunker.medicine +
                impact.medicine,
                0,
                100
            );
    }
}


function impactText(
    impact = {}
) {
    const output =
        [];


    if (
        impact.food
    ) {
        output.push(
            `🍖 ${impact.food} mies.`
        );
    }


    if (
        impact.water
    ) {
        output.push(
            `💧 ${impact.water}%`
        );
    }


    if (
        impact.energy
    ) {
        output.push(
            `⚡ ${impact.energy}%`
        );
    }


    if (
        impact.filters
    ) {
        output.push(
            `🌬️ ${impact.filters}%`
        );
    }


    if (
        impact.integrity
    ) {
        output.push(
            `🧱 ${impact.integrity}%`
        );
    }


    if (
        impact.medicine
    ) {
        output.push(
            `💊 ${impact.medicine}%`
        );
    }


    return output.length
        ? output.join(
            ' • '
        )
        : 'Bez większych strat';
}


// ======================================================
// SKILLE
// ======================================================

function extractSkills(
    text
) {
    const normalized =
        text
            .toLowerCase();


    const tags =
        new Set();


    for (
        const rule
        of skillRules
    ) {
        const matched =
            rule.keywords.some(
                keyword =>
                    normalized.includes(
                        keyword.toLowerCase()
                    )
            );


        if (
            matched
        ) {
            for (
                const tag
                of rule.tags
            ) {
                tags.add(
                    tag
                );
            }
        }
    }


    return [
        ...tags
    ];
}


function getPlayerSkillSources(
    player
) {
    return [

        {
            source:
                'profession',

            text:
                player.character.profession,

            tags:
                extractSkills(
                    player.character.profession
                )
        },

        {
            source:
                'information',

            text:
                player.character.information,

            tags:
                extractSkills(
                    player.character.information
                )
        }
    ];
}


function findHelpers(
    game,
    event
) {
    const helpers =
        [];


    for (
        const player
        of game.players
    ) {
        for (
            const source
            of getPlayerSkillSources(player)
        ) {
            const match =
                source.tags.some(
                    tag =>
                        event.tags.includes(
                            tag
                        )
                );


            if (
                match
            ) {
                helpers.push({
                    player,
                    ...source
                });
            }
        }
    }


    return helpers;
}


// ======================================================
// SMART EVENT
// ======================================================

function chooseSmartEvent(
    game
) {
    const unused =
        bunkerEvents.filter(
            event =>
                !game.usedEvents.has(
                    event.title
                )
        );


    const pool =
        unused.length
            ? unused
            : bunkerEvents;


    const matching =
        pool.filter(
            event =>
                findHelpers(
                    game,
                    event
                ).length > 0
        );


    let chosen;


    if (
        matching.length >
            0 &&
        Math.random() <
            0.85
    ) {
        chosen =
            randomItem(
                matching
            );

    } else {
        chosen =
            randomItem(
                pool
            );
    }


    game.usedEvents.add(
        chosen.title
    );


    return chosen;
}


// ======================================================
// WYDARZENIE
// ======================================================

async function maybeRunBunkerEvent(
    game
) {
    if (
        game.currentRound <
        1
    ) {
        return;
    }


    if (
        Math.random() >
        0.70
    ) {
        return;
    }


    const event =
        chooseSmartEvent(
            game
        );


    const helpers =
        findHelpers(
            game,
            event
        );


    const successChance =
        helpers.length > 0
            ? Math.min(
                0.96,
                0.78 +
                helpers.length *
                0.06
            )
            : 0.25;


    const success =
        Math.random() <
        successChance;


    const impact =
        success
            ? event.successImpact
            : event.failureImpact;


    applyImpact(
        game.bunker,
        impact
    );


    const visibleHelpers =
        helpers.filter(
            helper =>
                helper.source ===
                    'profession' ||
                (
                    helper.source ===
                        'information' &&
                    game.currentRound >=
                        8
                )
        );


    const hiddenInfoHelp =
        helpers.some(
            helper =>
                helper.source ===
                    'information' &&
                game.currentRound <
                    8
        );


    let helperText =
        'Brak osoby z wyraźnie pasującą specjalizacją.';


    if (
        visibleHelpers.length >
        0
    ) {
        helperText =
            visibleHelpers

                .slice(
                    0,
                    4
                )

                .map(
                    helper =>
                        `• **${helper.player.character.name} ${helper.player.character.surname}** — ${helper.text}`
                )

                .join(
                    '\n'
                );

    } else if (
        hiddenInfoHelp
    ) {
        helperText =
            '🔒 Ktoś w grupie wykorzystał jeszcze nieujawnioną wiedzę lub umiejętność.';
    }


    game.eventHistory.push({

        round:
            game.currentRound +
            1,

        title:
            event.title,

        success,

        impact
    });


    const channel =
        await client.channels.fetch(
            game.channelId
        ).catch(
            () =>
                null
        );


    if (
        channel
    ) {
        await channel.send({

            embeds: [

                new EmbedBuilder()

                    .setTitle(
                        event.title
                    )

                    .setDescription(
                        event.description
                    )

                    .addFields(

                        {
                            name:
                                success
                                    ? '✅ REAKCJA GRUPY'
                                    : '❌ PROBLEM SIĘ POGŁĘBIA',

                            value:
                                success
                                    ? event.success
                                    : event.failure
                        },

                        {
                            name:
                                '🧠 KTO MÓGŁ POMÓC',

                            value:
                                helperText
                        },

                        {
                            name:
                                '📉 WPŁYW NA BUNKIER',

                            value:
                                impactText(
                                    impact
                                )
                        }
                    )

                    .setFooter({
                        text:
                            'Profesje i dodatkowe umiejętności naprawdę wpływają na szanse grupy.'
                    })
            ]
        });
    }
}


// ======================================================
// SZANSA PRZETRWANIA
// ======================================================

function calculateSurvivalChance(
    game
) {
    let chance =
        35;


    const positives =
        [];


    const negatives =
        [];


    const players =
        game.players;


    const bunker =
        game.bunker;


    const allSkills =
        new Set();


    for (
        const player
        of players
    ) {
        const professionSkills =
            extractSkills(
                player.character.profession
            );


        const informationSkills =
            extractSkills(
                player.character.information
            );


        for (
            const skill
            of professionSkills
        ) {
            allSkills.add(
                skill
            );
        }


        for (
            const skill
            of informationSkills
        ) {
            allSkills.add(
                skill
            );
        }
    }


    // MEDYCYNA

    if (
        allSkills.has(
            'medical'
        )
    ) {
        chance +=
            10;

        positives.push(
            'Grupa posiada wiedzę medyczną'
        );

    } else {
        chance -=
            10;

        negatives.push(
            'Brak osoby z wiedzą medyczną'
        );
    }


    // TECHNIKA

    if (
        allSkills.has(
            'mechanical'
        ) ||
        allSkills.has(
            'engineering'
        )
    ) {
        chance +=
            9;

        positives.push(
            'Grupa potrafi naprawiać urządzenia i instalacje'
        );

    } else {
        chance -=
            8;

        negatives.push(
            'Brak specjalisty technicznego'
        );
    }


    // ELEKTRYKA

    if (
        allSkills.has(
            'electrical'
        )
    ) {
        chance +=
            6;

        positives.push(
            'Ktoś zna się na elektryce'
        );
    }


    // ROLNICTWO

    if (
        allSkills.has(
            'farming'
        )
    ) {
        chance +=
            8;

        positives.push(
            'Grupa potrafi produkować żywność'
        );

    } else {
        chance -=
            5;

        negatives.push(
            'Brak doświadczenia w uprawie żywności'
        );
    }


    // SURVIVAL

    if (
        allSkills.has(
            'survival'
        )
    ) {
        chance +=
            6;

        positives.push(
            'Grupa posiada doświadczenie survivalowe'
        );
    }


    // WODA

    if (
        allSkills.has(
            'water'
        )
    ) {
        chance +=
            5;

        positives.push(
            'Ktoś potrafi pracować z instalacją wodną'
        );
    }


    // ENERGIA

    if (
        bunker.energy >=
        75
    ) {
        chance +=
            6;

        positives.push(
            `Wysoki poziom energii (${bunker.energy}%)`
        );

    } else if (
        bunker.energy <
        30
    ) {
        chance -=
            10;

        negatives.push(
            `Krytycznie niski poziom energii (${bunker.energy}%)`
        );
    }


    // WODA

    if (
        bunker.waterReserve >=
        75
    ) {
        chance +=
            6;

        positives.push(
            `Duży zapas wody (${bunker.waterReserve}%)`
        );

    } else if (
        bunker.waterReserve <
        30
    ) {
        chance -=
            12;

        negatives.push(
            `Krytycznie niski zapas wody (${bunker.waterReserve}%)`
        );
    }


    // FILTRY

    if (
        bunker.filters >=
        75
    ) {
        chance +=
            5;

        positives.push(
            `Filtry są w dobrym stanie (${bunker.filters}%)`
        );

    } else if (
        bunker.filters <
        30
    ) {
        chance -=
            12;

        negatives.push(
            `Filtry są w bardzo złym stanie (${bunker.filters}%)`
        );
    }


    // KONSTRUKCJA

    if (
        bunker.integrity >=
        80
    ) {
        chance +=
            5;

        positives.push(
            `Bunkier jest w dobrym stanie (${bunker.integrity}%)`
        );

    } else if (
        bunker.integrity <
        40
    ) {
        chance -=
            12;

        negatives.push(
            `Konstrukcja bunkra jest poważnie uszkodzona (${bunker.integrity}%)`
        );
    }


    // LEKI

    if (
        bunker.medicine >=
        70
    ) {
        chance +=
            4;

        positives.push(
            `Duży zapas leków (${bunker.medicine}%)`
        );

    } else if (
        bunker.medicine <
        25
    ) {
        chance -=
            7;

        negatives.push(
            `Bardzo mały zapas leków (${bunker.medicine}%)`
        );
    }


    // ŻYWNOŚĆ

    if (
        bunker.foodMonths >=
        12
    ) {
        chance +=
            8;

        positives.push(
            `Żywności wystarczy na około ${bunker.foodMonths} miesięcy`
        );

    } else if (
        bunker.foodMonths <=
        4
    ) {
        chance -=
            12;

        negatives.push(
            `Żywności zostało tylko na około ${bunker.foodMonths} miesiące`
        );
    }


    // ZDROWIE

    const riskyWords = [
        'cukrzyca',
        'astma',
        'rozrusznik',
        'brak jednej nerki',
        'osłabiona odporność',
        'niska wydolność płuc',
        'wymaga codziennych leków',
        'otyłość',
        'arytmia'
    ];


    let healthy =
        0;


    let riskyHealth =
        0;


    for (
        const player
        of players
    ) {
        const playerHealth =
            player.character.health.toLowerCase();


        if (
            playerHealth.includes(
                'brak problemów zdrowotnych'
            ) ||
            playerHealth.includes(
                'bardzo dobra kondycja'
            )
        ) {
            healthy++;
        }


        if (
            riskyWords.some(
                word =>
                    playerHealth.includes(
                        word
                    )
            )
        ) {
            riskyHealth++;
        }
    }


    if (
        players.length >
            0 &&
        healthy >=
            Math.ceil(
                players.length /
                2
            )
    ) {
        chance +=
            5;

        positives.push(
            'Większość grupy jest w dobrym stanie zdrowia'
        );
    }


    if (
        riskyHealth >=
        2
    ) {
        chance -=
            riskyHealth *
            3;

        negatives.push(
            `${riskyHealth} osoby mają problemy zdrowotne wymagające uwagi`
        );
    }


    // SPRAWNOŚĆ

    const fitPlayers =
        players.filter(
            player =>
                player.character.fitness ===
                'wysoka'
        ).length;


    if (
        fitPlayers >=
        2
    ) {
        chance +=
            4;

        positives.push(
            `${fitPlayers} osoby mają wysoką sprawność fizyczną`
        );
    }


    // RÓŻNORODNOŚĆ

    if (
        allSkills.size >=
        7
    ) {
        chance +=
            6;

        positives.push(
            'Grupa posiada bardzo zróżnicowany zestaw umiejętności'
        );

    } else if (
        allSkills.size <=
        2
    ) {
        chance -=
            6;

        negatives.push(
            'Grupa posiada niewiele różnych praktycznych umiejętności'
        );
    }


    // IDEALNE ZAPEŁNIENIE

    if (
        players.length ===
        BUNKER_CAPACITY
    ) {
        chance +=
            5;

        positives.push(
            `Bunkier jest wykorzystany zgodnie z pojemnością: ${BUNKER_CAPACITY} osoby`
        );
    }


    chance =
        Math.round(
            clamp(
                chance,
                1,
                99
            )
        );


    return {
        chance,
        positives,
        negatives
    };
}


// ======================================================
// ROUND VALUE
// ======================================================

function getRoundValue(
    player,
    roundIndex
) {
    const c =
        player.character;


    switch (
        roundIndex
    ) {
        case 0:

            return (
                `${c.name} ${c.surname}\n` +
                `${c.age} lat\n` +
                `${c.gender}\n` +
                `${c.height} cm\n` +
                `${c.weight} kg\n` +
                `${c.bodyType}\n` +
                `Sprawność: ${c.fitness}`
            );


        case 1:

            return (
                `${c.profession}\n` +
                `Doświadczenie: ${experienceText(c.experience)}`
            );


        case 2:

            return c.health;


        case 3:

            return c.characterTrait;


        case 4:

            return c.phobia;


        case 5:

            return c.hobby;


        case 6:

            return c.baggage;


        case 7:

            return c.secret;


        case 8:

            return c.information;


        default:

            return 'Brak danych';
    }
}


// ======================================================
// CANVAS HELPERS
// ======================================================

function roundedRect(
    ctx,
    x,
    y,
    width,
    height,
    radius
) {
    ctx.beginPath();

    ctx.moveTo(
        x + radius,
        y
    );

    ctx.lineTo(
        x + width - radius,
        y
    );

    ctx.quadraticCurveTo(
        x + width,
        y,
        x + width,
        y + radius
    );

    ctx.lineTo(
        x + width,
        y + height - radius
    );

    ctx.quadraticCurveTo(
        x + width,
        y + height,
        x + width - radius,
        y + height
    );

    ctx.lineTo(
        x + radius,
        y + height
    );

    ctx.quadraticCurveTo(
        x,
        y + height,
        x,
        y + height - radius
    );

    ctx.lineTo(
        x,
        y + radius
    );

    ctx.quadraticCurveTo(
        x,
        y,
        x + radius,
        y
    );

    ctx.closePath();
}


function drawNoise(
    ctx,
    width,
    height
) {
    ctx.save();

    ctx.globalAlpha =
        0.08;


    for (
        let i = 0;
        i < 1300;
        i++
    ) {
        ctx.fillStyle =
            Math.random() >
            0.5
                ? '#000000'
                : '#FFFFFF';


        const size =
            Math.random() *
            2.3;


        ctx.fillRect(
            Math.random() *
            width,
            Math.random() *
            height,
            size,
            size
        );
    }


    ctx.restore();
}


function wrapLines(
    ctx,
    text,
    maxWidth
) {
    const words =
        String(text)
            .split(
                /\s+/
            );


    const lines =
        [];


    let current =
        '';


    for (
        const word
        of words
    ) {
        const test =
            current
                ? `${current} ${word}`
                : word;


        if (
            ctx.measureText(
                test
            ).width >
                maxWidth &&
            current
        ) {
            lines.push(
                current
            );

            current =
                word;

        } else {
            current =
                test;
        }
    }


    if (
        current
    ) {
        lines.push(
            current
        );
    }


    return lines;
}


function drawWrappedCentered(
    ctx,
    text,
    x,
    centerY,
    maxWidth,
    lineHeight,
    maxLines = 6
) {
    const lines =
        wrapLines(
            ctx,
            text,
            maxWidth
        ).slice(
            0,
            maxLines
        );


    let y =
        centerY -
        (
            (
                lines.length -
                1
            ) *
            lineHeight
        ) /
        2;


    for (
        const line
        of lines
    ) {
        ctx.fillText(
            line,
            x,
            y
        );

        y +=
            lineHeight;
    }
}


function drawWrappedLeft(
    ctx,
    text,
    x,
    y,
    maxWidth,
    lineHeight,
    maxLines = 100
) {
    const lines =
        wrapLines(
            ctx,
            text,
            maxWidth
        ).slice(
            0,
            maxLines
        );


    let currentY =
        y;


    for (
        const line
        of lines
    ) {
        ctx.fillText(
            line,
            x,
            currentY
        );


        currentY +=
            lineHeight;
    }


    return currentY;
}


// ======================================================
// CREATE ROUND CARD
// ======================================================

function createRoundCard(
    player,
    roundIndex
) {
    const width =
        720;


    const height =
        1020;


    const canvas =
        createCanvas(
            width,
            height
        );


    const ctx =
        canvas.getContext(
            '2d'
        );


    const theme =
        cardThemes[
            roundIndex
        ];


    ctx.fillStyle =
        '#171715';


    ctx.fillRect(
        0,
        0,
        width,
        height
    );


    ctx.fillStyle =
        theme.main;


    roundedRect(
        ctx,
        16,
        16,
        width - 32,
        height - 32,
        25
    );


    ctx.fill();


    ctx.strokeStyle =
        '#151513';


    ctx.lineWidth =
        8;


    ctx.strokeRect(
        35,
        35,
        width - 70,
        height - 70
    );


    ctx.strokeStyle =
        'rgba(255,255,255,0.22)';


    ctx.lineWidth =
        2;


    ctx.strokeRect(
        49,
        49,
        width - 98,
        height - 98
    );


    ctx.fillStyle =
        '#181816';


    ctx.fillRect(
        49,
        49,
        width - 98,
        118
    );


    ctx.textAlign =
        'center';


    ctx.textBaseline =
        'middle';


    ctx.fillStyle =
        '#F0D24E';


    ctx.font =
        'bold 34px Arial';


    ctx.fillText(
        rounds[
            roundIndex
        ].toUpperCase(),
        width / 2,
        108
    );


    ctx.fillStyle =
        '#181816';


    ctx.font =
        'bold 24px Arial';


    ctx.fillText(
        `RUNDA ${roundIndex + 1}`,
        width / 2,
        208
    );


    ctx.fillStyle =
        theme.light;


    roundedRect(
        ctx,
        78,
        250,
        width - 156,
        470,
        8
    );


    ctx.fill();


    ctx.strokeStyle =
        'rgba(20,20,20,0.7)';


    ctx.lineWidth =
        3;


    ctx.strokeRect(
        93,
        265,
        width - 186,
        440
    );


    const c =
        player.character;


    const value =
        getRoundValue(
            player,
            roundIndex
        );


    ctx.fillStyle =
        '#181816';


    ctx.textAlign =
        'center';


    if (
        roundIndex ===
        0
    ) {
        ctx.font =
            'bold 44px Arial';


        drawWrappedCentered(
            ctx,
            `${c.name} ${c.surname}`,
            width / 2,
            330,
            470,
            48,
            2
        );


        ctx.font =
            'bold 31px Arial';


        ctx.fillText(
            `${c.age} LAT • ${c.gender.toUpperCase()}`,
            width / 2,
            415
        );


        ctx.fillText(
            `${c.height} CM • ${c.weight} KG`,
            width / 2,
            475
        );


        ctx.font =
            'bold 27px Arial';


        drawWrappedCentered(
            ctx,
            c.bodyType.toUpperCase(),
            width / 2,
            545,
            450,
            34,
            2
        );


        ctx.font =
            'bold 25px Arial';


        ctx.fillText(
            `SPRAWNOŚĆ: ${c.fitness.toUpperCase()}`,
            width / 2,
            625
        );

    } else if (
        roundIndex ===
        1
    ) {
        ctx.font =
            c.profession.length >
            35
                ? 'bold 32px Arial'
                : 'bold 43px Arial';


        drawWrappedCentered(
            ctx,
            c.profession.toUpperCase(),
            width / 2,
            430,
            455,
            48,
            4
        );


        ctx.font =
            'bold 28px Arial';


        drawWrappedCentered(
            ctx,
            `DOŚWIADCZENIE: ${experienceText(c.experience).toUpperCase()}`,
            width / 2,
            585,
            455,
            36,
            2
        );

    } else {
        if (
            value.length >
            100
        ) {
            ctx.font =
                'bold 26px Arial';

        } else if (
            value.length >
            80
        ) {
            ctx.font =
                'bold 29px Arial';

        } else if (
            value.length >
            60
        ) {
            ctx.font =
                'bold 32px Arial';

        } else if (
            value.length >
            45
        ) {
            ctx.font =
                'bold 36px Arial';

        } else if (
            value.length >
            30
        ) {
            ctx.font =
                'bold 41px Arial';

        } else if (
            value.length >
            18
        ) {
            ctx.font =
                'bold 47px Arial';

        } else {
            ctx.font =
                'bold 55px Arial';
        }


        drawWrappedCentered(
            ctx,
            value.toUpperCase(),
            width / 2,
            485,
            465,
            50,
            8
        );
    }


    ctx.fillStyle =
        '#181816';


    ctx.fillRect(
        49,
        760,
        width - 98,
        170
    );


    ctx.fillStyle =
        '#F1D15B';


    ctx.font =
        'bold 27px Arial';


    ctx.fillText(
        `${c.name} ${c.surname}`,
        width / 2,
        805
    );


    ctx.fillStyle =
        '#E4DFC7';


    ctx.font =
        '23px Arial';


    ctx.fillText(
        `${c.age} lat • ${c.gender}`,
        width / 2,
        850
    );


    ctx.fillStyle =
        '#AAA58F';


    ctx.font =
        '18px Arial';


    ctx.fillText(
        'KARTA PRYWATNA • NIE POKAZUJ INNYM',
        width / 2,
        895
    );


    drawNoise(
        ctx,
        width,
        height
    );


    return canvas.toBuffer(
        'image/png'
    );
}


// ======================================================
// FINAL REPORT
// ======================================================

function createFinalReport(
    game
) {
    const width =
        1200;


    const height =
        1900;


    const canvas =
        createCanvas(
            width,
            height
        );


    const ctx =
        canvas.getContext(
            '2d'
        );


    const survival =
        calculateSurvivalChance(
            game
        );


    ctx.fillStyle =
        '#171715';


    ctx.fillRect(
        0,
        0,
        width,
        height
    );


    ctx.fillStyle =
        '#C8A11D';


    roundedRect(
        ctx,
        40,
        40,
        width - 80,
        height - 80,
        30
    );


    ctx.fill();


    ctx.strokeStyle =
        '#151513';


    ctx.lineWidth =
        10;


    ctx.strokeRect(
        65,
        65,
        width - 130,
        height - 130
    );


    ctx.fillStyle =
        '#181816';


    ctx.fillRect(
        80,
        80,
        width - 160,
        160
    );


    ctx.textAlign =
        'center';


    ctx.fillStyle =
        '#F0D24E';


    ctx.font =
        'bold 56px Arial';


    ctx.fillText(
        'BUNKIER — RAPORT KOŃCOWY',
        width / 2,
        145
    );


    ctx.fillStyle =
        '#E7E0C5';


    ctx.font =
        '30px Arial';


    ctx.fillText(
        game.story?.title ||
        'KONIEC GRY',
        width / 2,
        205
    );


    ctx.textAlign =
        'left';


    ctx.fillStyle =
        '#181816';


    let y =
        300;


    ctx.font =
        'bold 38px Arial';


    ctx.fillText(
        'OCALENI',
        110,
        y
    );


    y +=
        55;


    ctx.font =
        '28px Arial';


    for (
        const player
        of game.players
    ) {
        const c =
            player.character;


        const line =
            `• ${c.name} ${c.surname} — ${c.age} lat — ` +
            `${c.profession} (${experienceText(c.experience)} doświadczenia)`;


        y =
            drawWrappedLeft(
                ctx,
                line,
                130,
                y,
                940,
                36,
                3
            ) + 12;
    }


    y +=
        20;


    ctx.font =
        'bold 44px Arial';


    ctx.fillText(
        `SZANSA PRZETRWANIA: ${survival.chance}%`,
        110,
        y
    );


    y +=
        65;


    ctx.font =
        'bold 29px Arial';


    ctx.fillText(
        'MOCNE STRONY',
        110,
        y
    );


    y +=
        42;


    ctx.font =
        '23px Arial';


    for (
        const item
        of survival.positives.slice(
            0,
            5
        )
    ) {
        y =
            drawWrappedLeft(
                ctx,
                `✓ ${item}`,
                130,
                y,
                930,
                30,
                2
            ) + 4;
    }


    y +=
        16;


    ctx.font =
        'bold 29px Arial';


    ctx.fillText(
        'SŁABE STRONY',
        110,
        y
    );


    y +=
        42;


    ctx.font =
        '23px Arial';


    const weak =
        survival.negatives.length
            ? survival.negatives
            : [
                'Brak poważnych słabych punktów'
            ];


    for (
        const item
        of weak.slice(
            0,
            5
        )
    ) {
        y =
            drawWrappedLeft(
                ctx,
                `• ${item}`,
                130,
                y,
                930,
                30,
                2
            ) + 4;
    }


    y +=
        20;


    ctx.font =
        'bold 34px Arial';


    ctx.fillText(
        'WYELIMINOWANI',
        110,
        y
    );


    y +=
        50;


    ctx.font =
        '25px Arial';


    if (
        !game.eliminated.length
    ) {
        ctx.fillText(
            '• Brak',
            130,
            y
        );


        y +=
            40;

    } else {
        for (
            const record
            of game.eliminated
        ) {
            const player =
                record.player;


            const line =
                `• ${player.character.name} ` +
                `${player.character.surname} — ` +
                `runda ${record.round} ` +
                `(${record.roundName})`;


            y =
                drawWrappedLeft(
                    ctx,
                    line,
                    130,
                    y,
                    940,
                    31,
                    2
                ) + 7;


            if (
                y >
                1450
            ) {
                break;
            }
        }
    }


    y +=
        20;


    ctx.font =
        'bold 34px Arial';


    ctx.fillText(
        'STAN BUNKRA',
        110,
        y
    );


    y +=
        50;


    ctx.font =
        '25px Arial';


    const bunkerLines = [

        `Pojemność: ${game.bunker.capacity} osoby`,

        `Żywność: ${game.bunker.foodMonths} mies.`,

        `Woda: ${game.bunker.waterReserve}%`,

        `Energia: ${game.bunker.energy}%`,

        `Filtry: ${game.bunker.filters}%`,

        `Konstrukcja: ${game.bunker.integrity}%`,

        `Zapasy medyczne: ${game.bunker.medicine}%`
    ];


    for (
        const line
        of bunkerLines
    ) {
        ctx.fillText(
            `• ${line}`,
            130,
            y
        );


        y +=
            33;
    }


    drawNoise(
        ctx,
        width,
        height
    );


    return canvas.toBuffer(
        'image/png'
    );
}


// ======================================================
// SEND CARD
// ======================================================

async function sendRoundCard(
    player,
    roundIndex
) {
    try {
        const image =
            createRoundCard(
                player,
                roundIndex
            );


        const fileName =
            `runda-${roundIndex + 1}.png`;


        const attachment =
            new AttachmentBuilder(
                image,
                {
                    name:
                        fileName
                }
            );


        const embed =
            new EmbedBuilder()

                .setTitle(
                    '🏚️ BUNKIER'
                )

                .setDescription(
                    `🎲 **Runda ${roundIndex + 1} — ${rounds[roundIndex]}**\n\n` +
                    '🔒 Karta jest prywatna.\n' +
                    'Nie pokazuj jej innym graczom.'
                )

                .setImage(
                    `attachment://${fileName}`
                );


        const user =
            await client.users.fetch(
                player.id
            );


        await user.send({
            embeds: [
                embed
            ],

            files: [
                attachment
            ]
        });


        return true;

    } catch (
        error
    ) {
        console.error(
            `❌ Błąd DM ${player.username}:`,
            error.message
        );


        return false;
    }
}


// ======================================================
// SEND ROUND ALL
// ======================================================

async function sendRoundToAllPlayers(
    game
) {
    let success =
        0;


    for (
        const player
        of game.players
    ) {
        if (
            await sendRoundCard(
                player,
                game.currentRound
            )
        ) {
            success++;
        }
    }


    console.log(
        `📨 Runda ${game.currentRound + 1}: ` +
        `${success}/${game.players.length}`
    );


    return success;
}


// ======================================================
// STORY EMBED
// ======================================================

function createStoryEmbed(
    game
) {
    const story =
        game.story;


    return new EmbedBuilder()

        .setTitle(
            story.title
        )

        .setDescription(
            story.intro
        )

        .addFields(

            {
                name:
                    '🌍 CO WIADOMO',

                value:
                    story.known
            },

            {
                name:
                    '❓ CZEGO NIE WIADOMO',

                value:
                    story.unknown
            },

            {
                name:
                    '🏚️ WASZ BUNKIER',

                value:
                    bunkerStatusText(
                        game.bunker
                    )
            },

            {
                name:
                    '⚠️ NAJWAŻNIEJSZA ZASADA',

                value:
                    `Bunkier może utrzymać tylko **${BUNKER_CAPACITY} osoby**.\n\n` +
                    `Gdy zostaną dokładnie **${BUNKER_CAPACITY} osoby**, gra się kończy.`
            },

            {
                name:
                    '🎯 CEL',

                value:
                    'Każda kolejna runda ujawnia fragment postaci. ' +
                    'Po każdej rundzie odbędzie się głosowanie. ' +
                    'Kryzysy mogą sprawić, że niektóre zawody i umiejętności okażą się bezcenne.'
            }
        )

        .setFooter({
            text:
                'Na końcu bot obliczy szansę przetrwania finałowej dwójki.'
        });
}


// ======================================================
// VOTING BUTTONS
// ======================================================

function createVotingRows(
    game,
    voterId
) {
    const buttons =
        [];


    for (
        const player
        of game.players
    ) {
        if (
            player.id ===
            voterId
        ) {
            continue;
        }


        buttons.push(

            new ButtonBuilder()

                .setCustomId(
                    `bunker_vote_${player.id}`
                )

                .setLabel(
                    `${player.character.name} ${player.character.surname}`
                        .slice(
                            0,
                            80
                        )
                )

                .setStyle(
                    ButtonStyle.Danger
                )
        );
    }


    buttons.push(

        new ButtonBuilder()

            .setCustomId(
                'bunker_vote_abstain'
            )

            .setLabel(
                'Wstrzymuję się'
            )

            .setEmoji(
                '⏸️'
            )

            .setStyle(
                ButtonStyle.Secondary
            )
    );


    const rows =
        [];


    for (
        let i = 0;
        i < buttons.length;
        i += 5
    ) {
        rows.push(

            new ActionRowBuilder()

                .addComponents(
                    buttons.slice(
                        i,
                        i + 5
                    )
                )
        );
    }


    return rows;
}


// ======================================================
// START VOTING
// ======================================================

async function startVoting(
    game
) {
    const voting = {

        ballots:
            new Map(),

        eligible:
            new Set(),

        closing:
            false
    };


    votes.set(
        game.guildId,
        voting
    );


    for (
        const player
        of game.players
    ) {
        try {
            const user =
                await client.users.fetch(
                    player.id
                );


            const embed =
                new EmbedBuilder()

                    .setTitle(
                        '🗳️ GŁOSOWANIE — BUNKIER'
                    )

                    .setDescription(
                        `👥 W bunkrze są **${game.players.length} osoby**, ` +
                        `ale miejsce jest tylko dla **${BUNKER_CAPACITY}**.\n\n` +
                        'Kogo chcesz wyrzucić z bunkra?\n\n' +
                        '🔒 Twój głos jest prywatny.\n' +
                        '⚠️ Możesz zagłosować tylko raz.\n\n' +
                        '⏸️ Możesz również wybrać **Wstrzymuję się**.'
                    );


            await user.send({

                embeds: [
                    embed
                ],

                components:
                    createVotingRows(
                        game,
                        player.id
                    )
            });


            voting.eligible.add(
                player.id
            );

        } catch (
            error
        ) {
            console.error(
                `❌ Głosowanie DM ${player.username}:`,
                error.message
            );
        }
    }


    const channel =
        await client.channels.fetch(
            game.channelId
        ).catch(
            () =>
                null
        );


    if (
        channel
    ) {
        await channel.send({

            embeds: [

                new EmbedBuilder()

                    .setTitle(
                        '🗳️ GŁOSOWANIE ROZPOCZĘTE'
                    )

                    .setDescription(
                        `📨 Głosowanie wysłano do ` +
                        `**${voting.eligible.size}/${game.players.length}** graczy.\n\n` +
                        `🏚️ Finalnie zostają tylko **${BUNKER_CAPACITY} osoby**.`
                    )
            ]
        });
    }


    if (
        voting.eligible.size ===
        0
    ) {
        votes.delete(
            game.guildId
        );


        if (
            channel
        ) {
            await channel.send(
                '⚠️ Nikt nie może otrzymać głosowania w DM. ' +
                'Prowadzący może użyć przycisku awaryjnego.'
            );
        }
    }
}


// ======================================================
// FINISH VOTING
// ======================================================

async function finishVoting(
    game,
    voting
) {
    const playersBefore =
        [
            ...game.players
        ];


    const results =
        new Map();


    for (
        const targetId
        of voting.ballots.values()
    ) {
        results.set(
            targetId,
            (
                results.get(
                    targetId
                ) || 0
            ) + 1
        );
    }


    let highestVotes =
        0;


    let winners =
        [];


    for (
        const player
        of playersBefore
    ) {
        const count =
            results.get(
                player.id
            ) || 0;


        if (
            count >
            highestVotes
        ) {
            highestVotes =
                count;


            winners = [
                player.id
            ];

        } else if (
            count ===
                highestVotes &&
            count >
                0
        ) {
            winners.push(
                player.id
            );
        }
    }


    const abstain =
        results.get(
            'abstain'
        ) || 0;


    let resultText =
        '🗳️ **WYNIKI GŁOSOWANIA**\n\n';


    for (
        const player
        of playersBefore
    ) {
        resultText +=
            `👤 **${player.character.name} ${player.character.surname}** — ` +
            `${results.get(player.id) || 0} głosów\n`;
    }


    resultText +=
        `\n⏸️ **Wstrzymanie się** — ${abstain} głosów`;


    let eliminated =
        null;


    if (
        winners.length !==
        1
    ) {
        resultText +=
            '\n\n⚖️ **REMIS — nikt nie zostaje wyrzucony.**';

    } else if (
        abstain >=
        highestVotes
    ) {
        resultText +=
            '\n\n⏸️ **Grupa nie zdecydowała się nikogo wyrzucić.**';

    } else {
        const eliminatedId =
            winners[0];


        eliminated =
            game.players.find(
                player =>
                    player.id ===
                    eliminatedId
            );


        if (
            eliminated
        ) {
            resultText +=
                `\n\n❌ **${eliminated.character.name} ` +
                `${eliminated.character.surname} ` +
                `zostaje wyrzucony z bunkra.**`;


            game.eliminated.push({

                player:
                    eliminated,

                round:
                    game.currentRound +
                    1,

                roundName:
                    game.currentRound <
                    rounds.length
                        ? rounds[
                            game.currentRound
                        ]
                        : 'Ostateczna selekcja'
            });


            game.players =
                game.players.filter(
                    player =>
                        player.id !==
                        eliminatedId
                );
        }
    }


    return {

        resultText,

        eliminated,

        recipients:
            playersBefore.map(
                player =>
                    player.id
            )
    };
}


// ======================================================
// RESULT DM
// ======================================================

async function sendVotingResult(
    userIds,
    resultText
) {
    for (
        const userId
        of userIds
    ) {
        try {
            const user =
                await client.users.fetch(
                    userId
                );


            await user.send({

                embeds: [

                    new EmbedBuilder()

                        .setTitle(
                            '🗳️ WYNIKI GŁOSOWANIA'
                        )

                        .setDescription(
                            resultText
                        )
                ]
            });

        } catch (
            error
        ) {
            console.error(
                `❌ Wynik DM: ${error.message}`
            );
        }
    }
}


// ======================================================
// LOBBY
// ======================================================

function createLobbyEmbed(
    game
) {
    const playersText =
        game.players.length
            ? game.players
                .map(
                    (
                        player,
                        index
                    ) =>
                        `${index + 1}. <@${player.id}>`
                )
                .join(
                    '\n'
                )
            : 'Nikt jeszcze nie dołączył.';


    return new EmbedBuilder()

        .setTitle(
            '🏚️ BUNKIER'
        )

        .setDescription(
            'Witaj w grze **Bunkier**!\n\n' +
            `👥 Gracze: **${game.players.length}/${MAX_PLAYERS}**\n` +
            `🏆 Finalnie mogą ocaleć tylko **${BUNKER_CAPACITY} osoby**.\n\n` +
            `**Uczestnicy:**\n${playersText}`
        )

        .setFooter({
            text:
                'Dołącz do gry i poczekaj na prowadzącego.'
        });
}


// ======================================================
// GAME EMBED
// ======================================================

function createGameEmbed(
    game
) {
    const playersText =
        game.players.length
            ? game.players
                .map(
                    (
                        player,
                        index
                    ) =>
                        `${index + 1}. <@${player.id}>`
                )
                .join(
                    '\n'
                )
            : 'Brak graczy';


    const safeRoundIndex =
        Math.min(
            game.currentRound,
            rounds.length -
            1
        );


    return new EmbedBuilder()

        .setTitle(
            '🏚️ BUNKIER'
        )

        .setDescription(
            `📜 **${game.story?.title || 'Scenariusz'}**\n\n` +
            `🎲 **Runda ${safeRoundIndex + 1} — ${rounds[safeRoundIndex]}**\n\n` +
            `👥 **Pozostali w bunkrze: ${game.players.length}**\n` +
            `🏆 **Miejsca: ${BUNKER_CAPACITY}**\n\n` +
            playersText
        )

        .addFields(
            {
                name:
                    '📊 Stan bunkra',

                value:
                    `🍖 ${game.bunker.foodMonths} mies. • ` +
                    `💧 ${game.bunker.waterReserve}% • ` +
                    `⚡ ${game.bunker.energy}% • ` +
                    `🌬️ ${game.bunker.filters}% • ` +
                    `🧱 ${game.bunker.integrity}%`
            }
        )

        .setFooter({
            text:
                'Gra kończy się, gdy w bunkrze pozostaną dokładnie 2 osoby.'
        });
}


// ======================================================
// BUTTONS
// ======================================================

function createLobbyButtons() {
    return new ActionRowBuilder()

        .addComponents(

            new ButtonBuilder()

                .setCustomId(
                    'bunker_join'
                )

                .setLabel(
                    'Dołącz do gry'
                )

                .setEmoji(
                    '🎮'
                )

                .setStyle(
                    ButtonStyle.Success
                ),


            new ButtonBuilder()

                .setCustomId(
                    'bunker_leave'
                )

                .setLabel(
                    'Opuść grę'
                )

                .setEmoji(
                    '🚪'
                )

                .setStyle(
                    ButtonStyle.Danger
                ),


            new ButtonBuilder()

                .setCustomId(
                    'bunker_start'
                )

                .setLabel(
                    'Rozpocznij grę'
                )

                .setEmoji(
                    '▶️'
                )

                .setStyle(
                    ButtonStyle.Primary
                )
        );
}


function createGameButtons() {
    return new ActionRowBuilder()

        .addComponents(

            new ButtonBuilder()

                .setCustomId(
                    'bunker_force_next'
                )

                .setLabel(
                    'Wymuś następną rundę'
                )

                .setEmoji(
                    '⏭️'
                )

                .setStyle(
                    ButtonStyle.Secondary
                ),


            new ButtonBuilder()

                .setCustomId(
                    'bunker_end'
                )

                .setLabel(
                    'Zakończ grę'
                )

                .setEmoji(
                    '⏹️'
                )

                .setStyle(
                    ButtonStyle.Danger
                )
        );
}


// ======================================================
// FINISH GAME
// ======================================================

async function finishGame(
    game
) {
    if (
        game.finishing
    ) {
        return;
    }


    game.finishing =
        true;


    const channel =
        await client.channels.fetch(
            game.channelId
        ).catch(
            () =>
                null
        );


    const survival =
        calculateSurvivalChance(
            game
        );


    let attachment =
        null;


    try {
        const image =
            createFinalReport(
                game
            );


        attachment =
            new AttachmentBuilder(
                image,
                {
                    name:
                        'raport-koncowy.png'
                }
            );

    } catch (
        error
    ) {
        console.error(
            '❌ Błąd raportu końcowego:',
            error
        );
    }


    let text;


    if (
        game.players.length ===
        BUNKER_CAPACITY
    ) {
        text =
            `🏆 **BUNKIER ZAMKNIĘTY!**\n\n` +
            `Zostały dokładnie **${BUNKER_CAPACITY} osoby**.\n\n` +
            game.players

                .map(
                    player =>
                        `✅ **${player.character.name} ` +
                        `${player.character.surname}** — ` +
                        `${player.character.profession}`
                )

                .join(
                    '\n'
                ) +

            `\n\n🧬 **Szansa przetrwania tej dwójki: ${survival.chance}%**`;

    } else if (
        game.players.length ===
        1
    ) {
        const winner =
            game.players[
                0
            ];


        text =
            `🏆 **${winner.character.name} ${winner.character.surname}** ` +
            'pozostaje jedyną osobą w bunkrze.\n\n' +
            `🧬 **Szansa przetrwania: ${survival.chance}%**`;

    } else {
        text =
            '🏁 **Gra została zakończona przez prowadzącego.**\n\n' +
            `🧬 **Szansa przetrwania pozostałej grupy: ${survival.chance}%**`;
    }


    if (
        channel
    ) {
        const embed =
            new EmbedBuilder()

                .setTitle(
                    '🏆 KONIEC GRY'
                )

                .setDescription(
                    text
                )

                .addFields(

                    {
                        name:
                            '✅ Mocne strony',

                        value:
                            survival.positives.length
                                ? survival.positives
                                    .slice(
                                        0,
                                        5
                                    )
                                    .map(
                                        x =>
                                            `• ${x}`
                                    )
                                    .join(
                                        '\n'
                                    )
                                : 'Brak wyraźnych przewag.'
                    },

                    {
                        name:
                            '⚠️ Słabe strony',

                        value:
                            survival.negatives.length
                                ? survival.negatives
                                    .slice(
                                        0,
                                        5
                                    )
                                    .map(
                                        x =>
                                            `• ${x}`
                                    )
                                    .join(
                                        '\n'
                                    )
                                : 'Brak poważnych słabych punktów.'
                    }
                );


        const payload = {
            embeds: [
                embed
            ]
        };


        if (
            attachment
        ) {
            embed.setImage(
                'attachment://raport-koncowy.png'
            );


            payload.files = [
                attachment
            ];
        }


        await channel.send(
            payload
        );
    }


    games.delete(
        game.guildId
    );


    votes.delete(
        game.guildId
    );
}


// ======================================================
// START ROUND
// ======================================================

async function startNextRound(
    game
) {
    if (
        game.players.length <=
        BUNKER_CAPACITY
    ) {
        await finishGame(
            game
        );

        return;
    }


    if (
        game.currentRound >=
        rounds.length
    ) {
        await startFinalEliminationVoting(
            game
        );

        return;
    }


    const channel =
        await client.channels.fetch(
            game.channelId
        ).catch(
            () =>
                null
        );


    if (
        channel
    ) {
        await channel.send({

            embeds: [
                createGameEmbed(
                    game
                )
            ],

            components: [
                createGameButtons()
            ]
        });
    }


    console.log(
        `🎲 Rozpoczynam rundę ${game.currentRound + 1}`
    );


    await sendRoundToAllPlayers(
        game
    );


    await new Promise(
        resolve =>
            setTimeout(
                resolve,
                1500
            )
    );


    await maybeRunBunkerEvent(
        game
    );


    await new Promise(
        resolve =>
            setTimeout(
                resolve,
                1500
            )
    );


    await startVoting(
        game
    );
}


// ======================================================
// FINAŁOWE GŁOSOWANIA
// ======================================================

async function startFinalEliminationVoting(
    game
) {
    if (
        game.players.length <=
        BUNKER_CAPACITY
    ) {
        await finishGame(
            game
        );

        return;
    }


    const channel =
        await client.channels.fetch(
            game.channelId
        ).catch(
            () =>
                null
        );


    if (
        channel
    ) {
        await channel.send({

            embeds: [

                new EmbedBuilder()

                    .setTitle(
                        '🔥 OSTATECZNA SELEKCJA'
                    )

                    .setDescription(
                        `Wszystkie charakterystyki zostały już ujawnione, ale w bunkrze nadal jest **${game.players.length} osób**.\n\n` +
                        `Miejsca są tylko **${BUNKER_CAPACITY}**.\n\n` +
                        'Rozpoczyna się dodatkowe głosowanie. Głosowania będą powtarzane aż zostanie finałowa dwójka.'
                    )
            ]
        });
    }


    await startVoting(
        game
    );
}


// ======================================================
// CONTINUE AFTER VOTE
// ======================================================

async function continueAfterVoting(
    game
) {
    if (
        game.players.length <=
        BUNKER_CAPACITY
    ) {
        await finishGame(
            game
        );

        return;
    }


    if (
        game.currentRound >=
        rounds.length -
        1
    ) {
        await new Promise(
            resolve =>
                setTimeout(
                    resolve,
                    2200
                )
        );


        await startFinalEliminationVoting(
            game
        );


        return;
    }


    game.currentRound++;


    await new Promise(
        resolve =>
            setTimeout(
                resolve,
                2200
            )
    );


    await startNextRound(
        game
    );
}


// ======================================================
// COMMAND
// ======================================================

const commands = [

    new SlashCommandBuilder()

        .setName(
            'bunker'
        )

        .setDescription(
            'Otwórz grę Bunkier'
        )

].map(
    command =>
        command.toJSON()
);


// ======================================================
// REST
// ======================================================

const rest =
    new REST({
        version:
            '10'
    })

        .setToken(
            process.env.DISCORD_TOKEN
        );


(async () => {
    try {
        console.log(
            '🔄 Rejestruję komendy...'
        );


        await rest.put(
            Routes.applicationGuildCommands(
                process.env.CLIENT_ID,
                process.env.GUILD_ID
            ),
            {
                body:
                    commands
            }
        );


        console.log(
            '✅ Komendy zarejestrowane!'
        );

    } catch (
        error
    ) {
        console.error(
            '❌ Błąd rejestracji:',
            error
        );
    }
})();


// ======================================================
// READY
// ======================================================

client.once(
    'clientReady',
    () => {
        console.log(
            `✅ Bot uruchomiony jako ${client.user.tag}`
        );


        console.log(
            `🏚️ Pojemność bunkra: ${BUNKER_CAPACITY}`
        );


        console.log(
            '📦 Baza:',
            {
                maleNames:
                    maleNames.length,

                femaleNames:
                    femaleNames.length,

                surnames:
                    surnamePairs.length,

                professions:
                    professions.length,

                health:
                    health.length,

                characters:
                    characterTraits.length,

                phobias:
                    phobias.length,

                hobbies:
                    hobbies.length,

                baggage:
                    baggage.length,

                secrets:
                    secrets.length,

                information:
                    information.length,

                stories:
                    gameStories.length,

                events:
                    bunkerEvents.length
            }
        );
    }
);


// ======================================================
// INTERACTIONS
// ======================================================

client.on(
    'interactionCreate',
    async interaction => {


        // ==================================================
        // /BUNKER
        // ==================================================

        if (
            interaction.isChatInputCommand()
        ) {
            if (
                interaction.commandName ===
                'bunker'
            ) {
                if (
                    games.has(
                        interaction.guildId
                    )
                ) {
                    return interaction.reply({

                        content:
                            '⚠️ Na tym serwerze jest już aktywna gra!',

                        ephemeral:
                            true
                    });
                }


                const game = {

                    guildId:
                        interaction.guildId,

                    channelId:
                        interaction.channelId,

                    players:
                        [],

                    eliminated:
                        [],

                    started:
                        false,

                    currentRound:
                        0,

                    story:
                        null,

                    bunker:
                        null,

                    usedEvents:
                        new Set(),

                    eventHistory:
                        [],

                    finishing:
                        false
                };


                games.set(
                    interaction.guildId,
                    game
                );


                await interaction.reply({

                    embeds: [
                        createLobbyEmbed(
                            game
                        )
                    ],

                    components: [
                        createLobbyButtons()
                    ]
                });
            }


            return;
        }


        if (
            !interaction.isButton()
        ) {
            return;
        }


        // ==================================================
        // VOTE DM
        // ==================================================

        if (
            interaction.customId.startsWith(
                'bunker_vote_'
            )
        ) {
            if (
                interaction.guildId
            ) {
                return;
            }


            let game =
                null;


            for (
                const currentGame
                of games.values()
            ) {
                if (
                    votes.has(
                        currentGame.guildId
                    ) &&
                    currentGame.players.some(
                        player =>
                            player.id ===
                            interaction.user.id
                    )
                ) {
                    game =
                        currentGame;


                    break;
                }
            }


            if (
                !game
            ) {
                return interaction.reply({

                    content:
                        '❌ Nie bierzesz udziału w aktywnym głosowaniu.'
                });
            }


            const voting =
                votes.get(
                    game.guildId
                );


            if (
                !voting ||
                voting.closing
            ) {
                return interaction.reply({

                    content:
                        '⌛ Głosowanie jest już podliczane lub zakończone.'
                });
            }


            if (
                !voting.eligible.has(
                    interaction.user.id
                )
            ) {
                return interaction.reply({

                    content:
                        '❌ Nie możesz głosować w tej rundzie.'
                });
            }


            if (
                voting.ballots.has(
                    interaction.user.id
                )
            ) {
                return interaction.reply({

                    content:
                        '⚠️ Twój głos został już oddany.'
                });
            }


            let targetId;


            if (
                interaction.customId ===
                'bunker_vote_abstain'
            ) {
                targetId =
                    'abstain';

            } else {
                targetId =
                    interaction.customId.replace(
                        'bunker_vote_',
                        ''
                    );
            }


            if (
                targetId !==
                'abstain'
            ) {
                const target =
                    game.players.find(
                        player =>
                            player.id ===
                            targetId
                    );


                if (
                    !target
                ) {
                    return interaction.reply({

                        content:
                            '❌ Ten gracz nie znajduje się już w bunkrze.'
                    });
                }


                if (
                    targetId ===
                    interaction.user.id
                ) {
                    return interaction.reply({

                        content:
                            '❌ Nie możesz głosować na siebie.'
                    });
                }
            }


            voting.ballots.set(
                interaction.user.id,
                targetId
            );


            await interaction.update({

                content:
                    '✅ **Twój głos został zapisany.**\n\n' +
                    `Oddano głosów: **${voting.ballots.size}/${voting.eligible.size}**`,

                embeds:
                    [],

                components:
                    []
            });


            if (
                voting.ballots.size >=
                    voting.eligible.size &&
                !voting.closing
            ) {
                voting.closing =
                    true;


                const result =
                    await finishVoting(
                        game,
                        voting
                    );


                votes.delete(
                    game.guildId
                );


                await sendVotingResult(
                    result.recipients,
                    result.resultText
                );


                const channel =
                    await client.channels.fetch(
                        game.channelId
                    ).catch(
                        () =>
                            null
                    );


                if (
                    channel
                ) {
                    await channel.send({

                        embeds: [

                            new EmbedBuilder()

                                .setTitle(
                                    '🗳️ GŁOSOWANIE ZAKOŃCZONE'
                                )

                                .setDescription(
                                    result.resultText
                                )
                        ]
                    });
                }


                await continueAfterVoting(
                    game
                );
            }


            return;
        }


        // ==================================================
        // SERVER BUTTONS
        // ==================================================

        const game =
            games.get(
                interaction.guildId
            );


        if (
            !game
        ) {
            return interaction.reply({

                content:
                    '❌ Obecnie nie ma aktywnej gry.',

                ephemeral:
                    true
            });
        }


        // ==================================================
        // JOIN
        // ==================================================

        if (
            interaction.customId ===
            'bunker_join'
        ) {
            if (
                game.started
            ) {
                return interaction.reply({

                    content:
                        '❌ Gra już się rozpoczęła.',

                    ephemeral:
                        true
                });
            }


            if (
                game.players.some(
                    player =>
                        player.id ===
                        interaction.user.id
                )
            ) {
                return interaction.reply({

                    content:
                        '⚠️ Już bierzesz udział w tej grze!',

                    ephemeral:
                        true
                });
            }


            if (
                game.players.length >=
                MAX_PLAYERS
            ) {
                return interaction.reply({

                    content:
                        '❌ Gra jest pełna!',

                    ephemeral:
                        true
                });
            }


            game.players.push({

                id:
                    interaction.user.id,

                username:
                    interaction.user.username
            });


            await interaction.update({

                embeds: [
                    createLobbyEmbed(
                        game
                    )
                ],

                components: [
                    createLobbyButtons()
                ]
            });


            return;
        }


        // ==================================================
        // LEAVE
        // ==================================================

        if (
            interaction.customId ===
            'bunker_leave'
        ) {
            if (
                game.started
            ) {
                return interaction.reply({

                    content:
                        '❌ Gra już się rozpoczęła.',

                    ephemeral:
                        true
                });
            }


            const index =
                game.players.findIndex(
                    player =>
                        player.id ===
                        interaction.user.id
                );


            if (
                index ===
                -1
            ) {
                return interaction.reply({

                    content:
                        '⚠️ Nie bierzesz udziału w tej grze.',

                    ephemeral:
                        true
                });
            }


            game.players.splice(
                index,
                1
            );


            await interaction.update({

                embeds: [
                    createLobbyEmbed(
                        game
                    )
                ],

                components: [
                    createLobbyButtons()
                ]
            });


            return;
        }


        // ==================================================
        // START
        // ==================================================

        if (
            interaction.customId ===
            'bunker_start'
        ) {
            if (
                interaction.user.id !==
                process.env.OWNER_ID
            ) {
                return interaction.reply({

                    content:
                        '❌ Tylko prowadzący może rozpocząć grę.',

                    ephemeral:
                        true
                });
            }


            if (
                game.started
            ) {
                return interaction.reply({

                    content:
                        '⚠️ Gra już została rozpoczęta.',

                    ephemeral:
                        true
                });
            }


            if (
                game.players.length <
                3
            ) {
                return interaction.reply({

                    content:
                        '❌ Przy pojemności bunkra 2 osoby potrzeba co najmniej 3 graczy.',

                    ephemeral:
                        true
                });
            }


            generateCharactersForPlayers(
                game
            );


            game.started =
                true;


            game.currentRound =
                0;


            game.story =
                randomItem(
                    gameStories
                );


            game.bunker =
                generateBunker();


            await interaction.update({

                embeds: [
                    createGameEmbed(
                        game
                    )
                ],

                components: [
                    createGameButtons()
                ]
            });


            const channel =
                await client.channels.fetch(
                    game.channelId
                ).catch(
                    () =>
                        null
                );


            if (
                channel
            ) {
                await channel.send({

                    embeds: [
                        createStoryEmbed(
                            game
                        )
                    ]
                });
            }


            await new Promise(
                resolve =>
                    setTimeout(
                        resolve,
                        5000
                    )
            );


            await startNextRound(
                game
            );


            return;
        }


        // ==================================================
        // FORCE NEXT
        // ==================================================

        if (
            interaction.customId ===
            'bunker_force_next'
        ) {
            if (
                interaction.user.id !==
                process.env.OWNER_ID
            ) {
                return interaction.reply({

                    content:
                        '❌ Tylko prowadzący może sterować grą.',

                    ephemeral:
                        true
                });
            }


            votes.delete(
                game.guildId
            );


            if (
                game.players.length <=
                BUNKER_CAPACITY
            ) {
                await interaction.reply({

                    content:
                        '🏆 Została już finałowa dwójka.',

                    ephemeral:
                        true
                });


                await finishGame(
                    game
                );


                return;
            }


            if (
                game.currentRound >=
                rounds.length -
                1
            ) {
                await interaction.reply({

                    content:
                        '🔥 Wszystkie rundy odkryte — uruchamiam ostateczne głosowanie.',

                    ephemeral:
                        true
                });


                await startFinalEliminationVoting(
                    game
                );


                return;
            }


            game.currentRound++;


            await interaction.reply({

                content:
                    '⏭️ Przechodzę do następnej rundy.',

                ephemeral:
                    true
            });


            await startNextRound(
                game
            );


            return;
        }


        // ==================================================
        // END
        // ==================================================

        if (
            interaction.customId ===
            'bunker_end'
        ) {
            if (
                interaction.user.id !==
                process.env.OWNER_ID
            ) {
                return interaction.reply({

                    content:
                        '❌ Tylko prowadzący może zakończyć grę.',

                    ephemeral:
                        true
                });
            }


            await interaction.reply({

                content:
                    '🏁 Kończę grę i tworzę raport.',

                ephemeral:
                    true
            });


            await finishGame(
                game
            );


            return;
        }
    }
);


// ======================================================
// ERROR
// ======================================================

client.on(
    'error',
    error => {
        console.error(
            '❌ Błąd Discord:',
            error
        );
    }
);


// ======================================================
// LOGIN
// ======================================================

client.login(
    process.env.DISCORD_TOKEN
);