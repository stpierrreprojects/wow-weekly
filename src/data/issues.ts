export type SectionId = "bonus" | "weird" | "wacky" | "out-of-this-world";

export interface SectionMeta {
  id: SectionId;
  title: string;
  shortTitle: string;
  tagline: string;
  stamp: string;
  accentBg: string;
  accentText: string;
  badgeBg: string;
}

export interface Story {
  id: string;
  section: SectionId;
  headline: string;
  kicker: string;
  summary: string;
  editorsNote: string;
  location: string;
  date: string;
  sourceName: string;
  sourceUrl: string;
}

export interface FoldInGag {
  title: string;
  setup: string;
  clue: string;
  punchline: string;
  footnote: string;
  illustration?: "new-years-2027";
}

export interface Issue {
  number: number;
  dateLabel: string;
  editionLabel: string;
  priceTag: string;
  motto: string;
  stories: Story[];
  foldIn: FoldInGag;
}

export const SECTIONS: SectionMeta[] = [
  {
    id: "weird",
    title: "THE WEIRD",
    shortTitle: "The Weird",
    tagline: "Oddball blotters, oversized locals & only-in-NC wildlife",
    stamp: "DEPT. OF HUH?!",
    accentBg: "bg-[#c92a2a]",
    accentText: "text-[#fcf8ee]",
    badgeBg: "bg-[#c92a2a] text-[#fcf8ee]",
  },
  {
    id: "wacky",
    title: "THE WACKY",
    shortTitle: "The Wacky",
    tagline: "Viral coastal antics, soggy commutes & questionable decisions",
    stamp: "HOLD MY SWEET TEA",
    accentBg: "bg-[#e6a817]",
    accentText: "text-[#181512]",
    badgeBg: "bg-[#e6a817] text-[#181512]",
  },
  {
    id: "out-of-this-world",
    title: "OUT OF THIS WORLD",
    shortTitle: "Out of This World",
    tagline: "Coastal UFOs, mystery rigs & Carolina cryptid lore",
    stamp: "X-FILES: CAPE FEAR",
    accentBg: "bg-[#0b7285]",
    accentText: "text-[#fcf8ee]",
    badgeBg: "bg-[#0b7285] text-[#fcf8ee]",
  },
];

export const BONUS_SECTION: SectionMeta = {
  id: "bonus",
  title: "SEEN ON WECT / NEIGHBORS TO THE NORTH",
  shortTitle: "Seen on WECT",
  tagline: "Bonus report from our neighbors up the coast",
  stamp: "BONUS!",
  accentBg: "bg-[#181512]",
  accentText: "text-[#e6a817]",
  badgeBg: "bg-[#181512] text-[#e6a817]",
};

export const ISSUES: Issue[] = [
  {
    "number": 2,
    "dateLabel": "JAN 1, 2027",
    "editionLabel": "CAPE FEAR EDITION",
    "priceTag": "PRICE: CHEAP (FREE!)",
    "motto": "Weird · Out of This World · Wacky — Serving Pender, New Hanover, Brunswick & Beyond",
    "stories": [
      {
        "id": "issue-2-bonus-tree",
        "section": "bonus",
        "kicker": "NOR'EASTER NEAR-MISS",
        "headline": "Sleeping Teen's Alarm Clock Arrives in the Form of a Tree, Misses His Face by an Inch or Two.",
        "summary": "A nor'easter dropped a tree through the roof onto West Springfield High senior Neil Wargin's bed in Springfield, VA, around 7 a.m. on Mon., Dec. 28. He got only cuts and scratches and no concussion. His grandparents next door were OK.",
        "editorsNote": "Nature's snooze button does not negotiate. (Yes, it's Virginia. WECT ran it, so it counts.)",
        "location": "Springfield, VA",
        "date": "Dec 29, 2026",
        "sourceName": "WECT",
        "sourceUrl": "http://www.wect.com/2026/12/29/sleeping-teen-wakes-tree-crashing-onto-his-bed-missing-his-face-by-an-inch-or-two/"
      },
      {
        "id": "issue-2-weird-lighthouse",
        "section": "weird",
        "kicker": "SCANDAL ON THE SKYLINE",
        "headline": "Cape Hatteras Lighthouse Goes Topless; Islanders Shrug, Rename Their 5K.",
        "summary": "Crews removed the lantern room from the 156-year-old tower after finding 116 cracks in its cast-iron brackets, adding about $10M and roughly a year to the restoration. The Labor Day race became the \"Topless Labor Day Lighthouse 5K.\"",
        "editorsNote": "Island Free Press says it 'enjoyed using the word topless in our headlines.' So do we.",
        "location": "Cape Hatteras, NC",
        "date": "Dec 30, 2026",
        "sourceName": "Island Free Press",
        "sourceUrl": "https://islandfreepress.org/blog/year-in-review-the-most-unexpected-headlines-of-2026-some-of-them-topless/"
      },
      {
        "id": "issue-2-weird-turtle",
        "section": "weird",
        "kicker": "CANDY-COATED RESCUE",
        "headline": "Sea Turtle Named Peanut Butter Cup Gets Too Cold, Heads to Surf City for a Warm-Up.",
        "summary": "Rangers rescued a juvenile green turtle at Fort Macon, the season's first cold-stunned turtle. She was examined at CMAST, then taken to the Karen Beasley Sea Turtle Center in Surf City to be slowly warmed to about 75°.",
        "editorsNote": "Finally, a Reese's that didn't melt.",
        "location": "Fort Macon / Surf City, NC",
        "date": "Nov 30, 2026",
        "sourceName": "WCTI 12",
        "sourceUrl": "https://wcti12.com/news/local/peanut-butter-cup-the-sea-turtle-begins-recovery-after-fort-macon-cold-stun-rescue"
      },
      {
        "id": "issue-2-weird-yacht-club",
        "section": "weird",
        "kicker": "NO YACHTS WERE HARMED",
        "headline": "NCDOT Bulldozes Wilmington's 'Yacht Club,' a Bar With Zero Yachts, to Widen Carolina Beach Road.",
        "summary": "Greenfield Lake Yacht Club, formerly the Dubliner, is coming down along with a scooter shop and a Han-Dee Hugo's. It was Port City Daily's No. 9 most-read story of 2026.",
        "editorsNote": "Nautical credentials were always a bit of a stretch.",
        "location": "Wilmington, NC",
        "date": "Dec 22, 2026",
        "sourceName": "Port City Daily",
        "sourceUrl": "https://portcitydaily.com/local-news/2026/12/22/no-9-most-read-of-2026-ncdot-to-demolish-popular-yacht-club-along-carolina-beach-road-owners-consider-relocation/"
      },
      {
        "id": "issue-2-wacky-kayaker",
        "section": "wacky",
        "kicker": "LOW TIDE, HIGH DRAMA",
        "headline": "Oak Island Kayaker Out-Paddled by the Tide, Rescued by Drone-Delivered Blanket and an Airboat.",
        "summary": "On Dec. 2, a falling tide stranded a kayaker several hundred yards out in the marsh near the G.V. Barbee Sr. Bridge. Drones dropped warm clothes, lights, and a survival blanket, and crews reached them by airboat and mud boards. No one was hurt.",
        "editorsNote": "Pluff mud: 1. Kayak: 0. The kayak had to be rescued separately the next day.",
        "location": "Oak Island, NC",
        "date": "Dec 3, 2026",
        "sourceName": "WECT",
        "sourceUrl": "https://www.wect.com/2026/12/03/kayaker-rescued-oak-island-marsh-after-receding-tide/"
      },
      {
        "id": "issue-2-wacky-drones",
        "section": "wacky",
        "kicker": "NO BOOM, JUST VROOM",
        "headline": "Carolina Beach Rings In 2027 With a Drone Show; Local Dogs Issue Joint Statement of Thanks.",
        "summary": "Carolina Beach and Elizabeth City swapped fireworks for drone shows this New Year's Eve, and Raleigh went with lasers.",
        "editorsNote": "Somewhere, an uncle with a trunk full of South Carolina fireworks weeps.",
        "location": "Carolina Beach & Elizabeth City, NC",
        "date": "Dec 31, 2026",
        "sourceName": "WRAL",
        "sourceUrl": "https://www.wral.com/news/local/lasers-drones-replace-fireworks-north-carolina-towns-reducing-air-pollution-noise-december-2026/"
      },
      {
        "id": "issue-2-wacky-plunge",
        "section": "wacky",
        "kicker": "RESOLUTION: HYPOTHERMIA",
        "headline": "Thousands Start the Year by Sprinting Into the January Atlantic on Purpose.",
        "summary": "The 12th annual Wrightsville Plunge is set for New Year's Day at noon at Crystal Pier, with a costume contest, raising money for Communities In Schools of Cape Fear.",
        "editorsNote": "It's for charity, which is the only acceptable reason.",
        "location": "Wrightsville Beach, NC",
        "date": "Dec 1, 2026",
        "sourceName": "WWAY",
        "sourceUrl": "https://www.wwaytv3.com/registration-underway-for-12th-annual-wrightsville-plunge-on-new-years-day/"
      },
      {
        "id": "issue-2-ootw-rogue-wave",
        "section": "out-of-this-world",
        "kicker": "WEIRD SCIENCE",
        "headline": "Buoy Off Buxton Rides a 50-Foot Rogue Wave on Thanksgiving, the Biggest Recorded off NC Since Sandy.",
        "summary": "Around 5 a.m. on Nov. 26, the research buoy CDIP 250, 11.4 miles off Buxton, logged a wave over 50 feet. The Coastal Studies Institute says NC hasn't recorded one that big since Hurricane Sandy 14 years ago.",
        "editorsNote": "The buoy is fine. The buoy has seen things.",
        "location": "Off Buxton, NC",
        "date": "Dec 5, 2026",
        "sourceName": "News & Observer",
        "sourceUrl": "https://www.newsobserver.com/news/state/north-carolina/article318393659.html"
      },
      {
        "id": "issue-2-ootw-orbs",
        "section": "out-of-this-world",
        "kicker": "CLOSE ENCOUNTERS OF THE PRAYERFUL KIND",
        "headline": "Fayetteville Man Says He Can Summon Glowing Orbs by Praying, Makes LIFE Magazine.",
        "summary": "Chris Bledsoe says red orbs appeared on a Cape Fear River fishing trip in 2007 and he lost four hours. He says he now calls them with prayer and has appeared on \"Beyond Skinwalker Ranch.\"",
        "editorsNote": "No verified evidence, per the N&O. Still, better than our Wi-Fi.",
        "location": "Fayetteville, NC",
        "date": "Dec 5, 2026",
        "sourceName": "News & Observer",
        "sourceUrl": "https://www.newsobserver.com/news/local/article318393670.html"
      },
      {
        "id": "issue-2-ootw-fireballs",
        "section": "out-of-this-world",
        "kicker": "SPACE JUNK JAMBOREE",
        "headline": "Twin Fireballs Streak From NC to New York; Experts Blame a Rocket Stage, Not Little Green Men.",
        "summary": "At about 9:40 p.m. on Sat., Dec. 19, two fireballs crossed the East Coast. More than 100 people reported them to the American Meteor Society, and experts say they were most likely re-entering rocket debris.",
        "editorsNote": "Someone's upper stage had a worse holiday than we did.",
        "location": "East Coast",
        "date": "Dec 21, 2026",
        "sourceName": "Patch",
        "sourceUrl": "https://patch.com/virginia/across-va/space-junk-lights-skies-over-virginia-east-coast"
      }
    ],
    "foldIn": {
      "title": "THE W.O.W. BACK-PAGE FOLD-IN",
      "setup": "QUESTION: What will Coastal NC's biggest New Year's resolution be in 2027?",
      "clue": "Fold your screen in half (or just tap the big red button so you don't crack your phone).",
      "punchline": "KEEP NC 12 OPEN.",
      "footnote": "Issue #2 Certified Sloppy Humor · Approved by Zero City Councils",
      "illustration": "new-years-2027"
    }
  },
  {
    number: 1,
    dateLabel: "DEC 28, 2026",
    editionLabel: "CAPE FEAR EDITION",
    priceTag: "PRICE: CHEAP (FREE!)",
    motto: "Weird · Out of This World · Wacky — Serving Pender, New Hanover, Brunswick & Beyond",
    stories: [
      // === THE WEIRD ===
      {
        id: "issue-1-weird-magnus",
        section: "weird",
        kicker: "BIGGER BOAT REQUIRED",
        headline: "16-Foot, 2,215-Pound Great White 'Magnus the Great' Cruises Right Past Surf City",
        summary:
          "OCEARCH researchers working just offshore of Topsail Island tagged a record-breaking 15-foot-11-inch mature male great white shark they named 'Magnus the Great' — the largest mature male they have ever tagged in the Western North Atlantic. Even better, scientists say the absolute unit could still grow to 17 feet. Surf City locals suddenly feel very comfortable sticking to the kiddy pool.",
        editorsNote:
          "At 2,215 pounds, Magnus officially outweighs a 1986 Honda Civic and has way better teeth.",
        location: "Surf City / Topsail Island, NC",
        date: "Dec 8, 2026",
        sourceName: "WRAL",
        sourceUrl:
          "https://www.wral.com/news/local/ocearch-record-breaking-shark-surf-city-coast-nc-december-2026/",
      },
      {
        id: "issue-1-weird-bridge-gator",
        section: "weird",
        kicker: "TOLL COLLECTOR?",
        headline: "Wilmington Alligator Casually Emerges From Under a Bridge Like It's Clocking In for the Day Shift",
        summary:
          "A Wilmington resident caught viral video of a hefty alligator strolling right out from underneath a local bridge and hauling itself up the bank without a care in the world. Nobody asked for ID, nobody checked its fishing license, and everybody suddenly remembered why you never drop your keys near Cape Fear creeks.",
        editorsNote:
          "Still moves faster than College Road traffic at 5:15 p.m.",
        location: "Wilmington, NC",
        date: "Sep 1, 2026",
        sourceName: "WNCT 9",
        sourceUrl:
          "https://www.wnct.com/news/wilmington-resident-films-alligator-emerging-from-bridge/",
      },
      {
        id: "issue-1-weird-ocracoke-study",
        section: "weird",
        kicker: "CRIME WAVE OF THE CENTURY",
        headline: "Bizarre 'Study' Names Sleepy Ocracoke America's #1 Most Theft-Prone Beach — Locals Immediately Call Baloney",
        summary:
          "A questionable online report somehow crowned Ocracoke Lifeguarded Beach — one of the quietest, most remote ferry-only barrier islands in the country — as the most theft-prone beach in the entire United States. Outer Banks residents and regulars immediately raised eyebrows, wondering if the researchers accidentally counted seagulls stealing Doritos as grand larceny.",
        editorsNote:
          "Hard to pull off a smooth getaway when the getaway car has to wait in a 45-minute ferry line.",
        location: "Ocracoke Island, NC",
        date: "Jul 17, 2025",
        sourceName: "Island Free Press",
        sourceUrl:
          "https://islandfreepress.org/outer-banks-news/questionable-report-that-says-ocracoke-lifeguarded-beach-is-the-countrys-most-theft-prone-beach-causes-a-stir/",
      },

      // === THE WACKY ===
      {
        id: "issue-1-wacky-traffic-swimmer",
        section: "wacky",
        kicker: "OLYMPIC TRIALS: PORT CITY",
        headline: "Wilmington Man Turns Christmas Flood Into a Free Lap Pool Right Next to Moving Traffic",
        summary:
          "When heavy Christmas rains turned Wilmington streets into rivers, most folks stayed dry indoors. One fearless local instead decided to embrace the season and go for a full-blown 'swim' right alongside passing cars, prompting WWAY to air the viral clip with an official disclaimer politely reminding viewers that street water is both dangerous and deeply unsanitary.",
        editorsNote:
          "Judges gave him a 9.4 for breaststroke form and a 0.0 for tetanus prevention.",
        location: "Wilmington, NC",
        date: "Dec 25, 2026",
        sourceName: "WWAY TV3",
        sourceUrl:
          "https://www.wwaytv3.com/viral-moment-man-swims-next-to-traffic-in-wilmington/",
      },
      {
        id: "issue-1-wacky-obx-ferry",
        section: "wacky",
        kicker: "FREE UNDERCARRIAGE RINSE",
        headline: "Outer Banks Ferry Turns Into an Unplanned Saltwater Car Wash (Windshield Cracking Included)",
        summary:
          "A viral 51-second video captured rough waves crashing right over the deck of an Outer Banks ferry, dumping solid sheets of Atlantic Ocean onto parked cars and even cracking a passenger's windshield. On the bright side, nobody had to pay extra for the deluxe salt-crust finish.",
        editorsNote:
          "If your windshield wipers are set to 'pray,' you might be riding the Hatteras ferry.",
        location: "Hatteras–Ocracoke Ferry, NC",
        date: "Oct 19, 2026",
        sourceName: "The Virginian-Pilot",
        sourceUrl:
          "https://www.pilotonline.com/2026/10/19/viral-video-waves-crashing-outer-banks-ferry/",
      },
      {
        id: "issue-1-wacky-gordon-sinkhole",
        section: "wacky",
        kicker: "POTHOLES ON STEROIDS",
        headline: "Christmas Eve Flash Flood Opens a Sinkhole on Gordon Road, Eating Both Lanes Before Breakfast",
        summary:
          "Early Christmas Eve morning, relentless downpours chewed a sinkhole straight into Gordon Road, forcing officials to shut down the major Wilmington corridor in both directions and beg tri-county drivers to stay off flooded streets. Santa reportedly switched the sleigh to four-wheel drive before entering New Hanover County.",
        editorsNote:
          "Finally, a Wilmington road project that opened ahead of schedule.",
        location: "Wilmington, NC",
        date: "Dec 24, 2026",
        sourceName: "Port City Daily",
        sourceUrl:
          "https://portcitydaily.com/local-news/2026/12/24/sinkhole-closes-gordon-road-officials-ask-drivers-to-stay-off-flooded-roads/",
      },

      // === OUT OF THIS WORLD ===
      {
        id: "issue-1-ootw-tripod-vessel",
        section: "out-of-this-world",
        kicker: "WAR OF THE WORLDS: OBX",
        headline: "Bizarre 137-Foot 'Spidery Tripod Ship' Lurking Off Nags Head Ignites Outer Banks Internet Debate",
        summary:
          "Photos of a strange 137-foot-long contraption that looked like a giant floating spider-tripod lingering in rough surf near Nags Head sent Outer Banks social media into overdrive. Theories ranged from top-secret military hardware to visiting Martians looking for good hushpuppies, proving once again that if it floats weird off NC, Facebook will solve it by lunch.",
        editorsNote:
          "Relax, everybody — if aliens really landed in Nags Head, they'd still get stuck in Saturday check-in traffic.",
        location: "Nags Head / Outer Banks, NC",
        date: "Oct 30, 2026",
        sourceName: "Miami Herald",
        sourceUrl:
          "https://www.miamiherald.com/news/nation-world/national/article317828170.html",
      },
      {
        id: "issue-1-ootw-myrtle-grove-lights",
        section: "out-of-this-world",
        kicker: "EYES ON THE SKY",
        headline: "Strange Glowing Lights Over Myrtle Grove & Carolina Beach Road Spark 'Drone, Plane, or UFO?' Frenzy",
        summary:
          "Multiple Wilmington-area residents from Myrtle Grove to Carolina Beach Road spotted eerie glowing lights cruising through the night sky around 8 p.m., touching off a classic Cape Fear neighborhood debate over mystery drones, low-flying aircraft, and unannounced galactic tourists.",
        editorsNote:
          "Wait until the UFOs find out there's no free parking near the beach after 5 p.m. either.",
        location: "Myrtle Grove / Wilmington, NC",
        date: "Dec 13, 2024",
        sourceName: "WWAY TV3",
        sourceUrl:
          "https://www.wwaytv3.com/mystery-in-the-sky-wilmington-residents-debate-whether-its-a-drone-or-an-airplane/",
      },
      {
        id: "issue-1-ootw-bladenboro-beast",
        section: "out-of-this-world",
        kicker: "CAROLINA CRYPTID CLASSIC",
        headline: "The Beast of Bladenboro Lives On: How a 1953 'Vampire' Panic Became a Coastal NC Festival",
        summary:
          "Back in 1953, a mysterious creature terrorized the small town of Bladenboro and drew hordes of armed hunters trying to bag whatever was prowling the swamps. More than seventy years later, nobody ever solved the mystery — so naturally, North Carolina turned the whole terrifying ordeal into a beloved Halloween-weekend festival.",
        editorsNote:
          "Only in Carolina can a legendary swamp monster earn its own funnel-cake booth.",
        location: "Bladenboro, NC",
        date: "Oct 30, 2026",
        sourceName: "WECT 6",
        sourceUrl:
          "https://www.wect.com/2026/10/30/beast-bladenboro-legend-returns-halloween-weekend/",
      },
    ],
    foldIn: {
      title: "THE W.O.W. BACK-PAGE FOLD-IN",
      setup:
        "QUESTION: What do a 16-foot Topsail great white, a Wilmington bridge gator, and a Gordon Road sinkhole all have in common?",
      clue: "Fold your screen in half (or just tap the big red button so you don't crack your phone).",
      punchline:
        "ALL THREE WILL SWALLOW YOUR KAYAK BEFORE YOU FINISH SAYING 'HOLD MY SWEET TEA!'",
      footnote: "Issue #1 Certified Sloppy Humor · Approved by Zero City Councils",
    },
  },
];

export function getStoriesBySection(issue: Issue, section: SectionId): Story[] {
  return issue.stories.filter((s) => s.section === section);
}

export function filterStories(issue: Issue, filter: SectionId | "all"): Story[] {
  if (filter === "all") return issue.stories;
  return getStoriesBySection(issue, filter);
}

export function getArchive(issues: Issue[] = ISSUES): Issue[] {
  const newest = Math.max(...issues.map((issue) => issue.number));
  return issues
    .filter((issue) => issue.number !== newest)
    .sort((a, b) => b.number - a.number);
}
