// Quiz content.
// q types: mc {q, opts, ans}, open {q, a, pts}, quote {q, a}, swede {q, a: "IKEA"|"Footballer", detail}, photo {img, a}
const mc = (q, opts, ans) => ({ t: "mc", q, opts, ans });
const open = (q, a, pts) => ({ t: "open", q, a, pts });
const quote = (q, a) => ({ t: "quote", q, a });
const swede = (q, a, detail) => ({ t: "swede", q, a, detail });
const photo = (n, a) => ({ t: "photo", img: `photo_${n}.jpg`, a });

module.exports = [
  {
    title: "2026: A Year in Review",
    blurb: "How closely were you paying attention this year? Mostly multiple choice — pick A, B, C or D",
    hint: null,
    qs: [
      mc("Which country won the Eurovision Song Contest with the song ‘Bangaranga’?", ["Romania", "Croatia", "Bulgaria", "Serbia"], 2),
      mc("Harry Styles broke the record for the longest single residency at Wembley Stadium. How many nights did he perform?", ["8 nights", "10 nights", "15 nights", "12 nights"], 3),
      mc("Who became UK Prime Minister in July?", ["Andy Burnham", "Wes Streeting", "Angela Rayner", "Shabana Mahmood"], 0),
      mc("Who won the men’s football World Cup?", ["France", "Spain", "Argentina", "England"], 1),
      mc("What barrier did Sabastian Sawe break at the London Marathon?", ["2 hours 10 minutes", "2 hours 5 minutes", "Two hours", "1 hour 55 minutes"], 2),
      mc("Which former footballer won I’m A Celebrity?", ["Wayne Rooney", "Peter Crouch", "Jamie Vardy", "Gary Neville"], 0),
      mc("Which slang word, meaning to outshine someone, was Collins’ Word of the Year?", ["Rizzing", "Glazing", "Aura-farming", "Mogging"], 3),
      open("Three railway stations opened on Birmingham’s Camp Hill Line in April, restoring passenger connections lost in 1941. Can you name them?", "Moseley Village, Kings Heath & Pineapple Road", 3),
      mc("Which traditional British dessert did Sainsbury’s turn into a Christmas sandwich in November?", ["Sticky toffee pudding", "Apple crumble", "Bread & butter pudding", "Spotted dick"], 1),
      mc("Which Elton John song reached number one in December, 53 years after its release?", ["Cold as Christmas", "Rocket Man", "Step Into Christmas", "Crocodile Rock"], 2),
      mc("What was the full title of the Peaky Blinders film released in March?", ["Peaky Blinders: The Immortal Man", "Peaky Blinders: The Last Ride", "Peaky Blinders: By Order Of", "Peaky Blinders: Small Heath Rising"], 0),
      mc("For the first time in history, the BRIT Awards were held outside London. Which city hosted them?", ["Birmingham", "Glasgow", "Liverpool", "Manchester"], 3),
      mc("The UK recorded its hottest June day in history. What temperature was reached?", ["35°C", "38°C", "36°C", "40°C"], 1),
      mc("Which South American country’s president, Nicolás Maduro, was captured by US forces in January?", ["Colombia", "Bolivia", "Venezuela", "Ecuador"], 2),
      mc("Which famous Barcelona landmark reached its final planned height of 172.5 metres in February, more than 140 years after construction began?", ["La Sagrada Família", "Casa Batlló", "Torre Glòries", "Casa Milà"], 0),
      open("Which three countries jointly hosted the FIFA World Cup for the first time in history?", "Canada, Mexico & the United States", 3),
      mc("Which novelty candidate came second to Nigel Farage in the Clacton by-election?", ["Lord Buckethead", "Count Binface", "Mr Fishfinger", "Elmo"], 1),
      mc("Thieves stole 12 tonnes of which chocolate bar between Italy and Poland?", ["Toblerone", "Twix", "Kinder Bueno", "KitKat"], 3),
      mc("Why was a French hospital evacuated in January?", ["A swarm of bees in the vents", "A First World War shell was found inside a patient", "A runaway escaped zoo animal", "A gas leak in the canteen"], 1),
      mc("Police stopped a 64-year-old driver near Coventry. How long had he been driving without passing a test?", ["About 18 years", "About 32 years", "About 48 years", "About 61 years"], 2),
    ],
  },
  {
    title: "Shit TripAdvisor Reviews",
    blurb: "Genuine one-star reviews. All you have to do is name the landmark",
    hint: "Name the landmark",
    qs: [
      quote("Big pile of rocks in a field. No roof. Builders clearly walked off the job. You can see it for free from the A303.", "Stonehenge"),
      quote("Went all that way and it’s wonky. Reported it to staff, who said they knew.", "Leaning Tower of Pisa"),
      quote("Paid a fortune to go round in a circle very slowly. Ended up exactly where I started.", "The London Eye"),
      quote("Went to see the monster. No monster. Just a wet lake and a man selling hats.", "Loch Ness"),
      quote("Domes full of plants. Sweated through my shirt. My own greenhouse is free.", "The Eden Project"),
      quote("Giant pylon. Not connected to anything. Didn’t even get phone signal.", "Eiffel Tower"),
      quote("Imagine getting lost in IKEA on a Saturday afternoon, but everything is gold and you’re in France. We preferred the tractor museum.", "Palace of Versailles"),
      quote("Huge hole. No attempt to fill it in.", "Grand Canyon"),
      quote("Threw good money into it. Nothing happened. Went back for my pound and got shouted at.", "Trevi Fountain"),
      quote("Could have gone to my nan’s house and seen a clock. Admittedly this one’s about ten times bigger, but still.", "Big Ben"),
    ],
  },
  {
    title: "IKEA or Swedish Footballer?",
    blurb: "Flat-pack furniture or a Swedish international? Just tell us which",
    hint: null,
    qs: [
      swede("STRANDMON", "IKEA", "Wingback armchair"),
      swede("ELMANDER", "Footballer", "Johan Elmander, striker"),
      swede("GRANQVIST", "Footballer", "Andreas Granqvist, defender"),
      swede("BRIMNES", "IKEA", "Bed frame with storage"),
      swede("VIMLE", "IKEA", "Sofa"),
      swede("LUSTIG", "Footballer", "Mikael Lustig, defender"),
      swede("EKET", "IKEA", "Storage cabinet"),
      swede("KÄLLSTRÖM", "Footballer", "Kim Källström, midfielder"),
      swede("MELLBERG", "Footballer", "Olof Mellberg, defender"),
      swede("KALLAX", "IKEA", "Shelving unit"),
    ],
  },
  {
    title: "Badly Explained Movies",
    blurb: "Technically accurate. Deeply unhelpful. Name the film",
    hint: "Name the film",
    qs: [
      quote("Parents forget a child at Christmas. He commits several counts of GBH.", "Home Alone"),
      quote("Dad loses his son, then asks a woman with no memory for directions.", "Finding Nemo"),
      quote("A woman cheats on her fiancé during a cruise and spends the next 84 years banging on about it.", "Titanic"),
      quote("A divorced man decides that dressing up as an elderly Scottish woman is considerably cheaper than a decent solicitor.", "Mrs Doubtfire"),
      quote("Boy brings home a stranger who drinks all the beer and runs up the phone bill.", "E.T."),
      quote("A man wins a competition to visit a factory where four children suffer horrific workplace accidents and nobody contacts Health and Safety.", "Charlie and the Chocolate Factory"),
      quote("A bloke goes to extraordinary lengths to avoid paying the £2.50 delivery charge on a piece of jewellery.", "The Lord of the Rings"),
      quote("Zombies take over London. Plan is to go to the pub.", "Shaun of the Dead"),
      quote("An Austrian bodybuilder travels back in time to murder a waitress who hasn’t even done anything yet.", "The Terminator"),
      quote("A Scottish pensioner opens a safari park with extremely questionable fencing and invites his grandchildren to the trial run.", "Jurassic Park"),
    ],
  },
  {
    title: "Picture This",
    blurb: "Some very familiar faces in some very famous films. Name the film",
    hint: "Name the film",
    qs: [
      photo(1, "The Santa Clause"),
      photo(2, "Home Alone"),
      photo(3, "A Christmas Carol"),
      photo(4, "Elf"),
      photo(5, "Die Hard"),
      photo(6, "Love Actually"),
      photo(7, "The Snowman"),
      photo(8, "The Grinch"),
      photo(9, "The Polar Express"),
    ],
  },
];
