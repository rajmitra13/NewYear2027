/**
 * ============================================================================
 *  CUSTOMIZE YOUR NEW YEAR KEEPSAKE HERE (LONG-DISTANCE EDITION)
 * ============================================================================
 *  Edit names, optional dates, cards, quiz, wheel, and both letters below.
 *  You don't need any build tools — just save this file and refresh index.html!
 */

window.NewYearKeepsake = window.NewYearKeepsake || {};

window.NewYearKeepsake.SITE_DATA = {
  // Personalize her name and yours (used in the entrance seal, hero, and letters)
  girlfriendName: "My Love",
  yourName: "Yours Always",

  // Optional: Set your anniversary / day you met ("YYYY-MM-DD") to show "Days in Our Orbit".
  relationshipStartDate: "",

  // Optional: Set your next planned reunion date ("YYYY-MM-DD") to show "Days Until Our Next Hug".
  nextReunionDate: "",

  // Target New Year midnight (local time of whoever opens the page).
  targetMidnight: "auto",

  // Hero text (before & after midnight)
  hero: {
    eyebrow: "Act I • Same Sky, 2026 → 2027",
    headlineBefore: "Miles Apart Tonight, Counting Every Second With You",
    headlineMidnight: "Happy 2027 Across Every Mile, {name}",
    subtitle:
      "Even with distance between our cities right now, we're looking up at the exact same night sky — I built this quiet corner of the stars to hold our 2026 moments and carry us into 2027.",
    sealTitle: "For {name}",
    sealSubtitle: "A Long-Distance Midnight Keepsake • Same Sky, 2026 → 2027",
    sealButton: "Break the Wax Seal",
  },

  // Flip cards: "Little Things I Adore About You"
  // Count: 9 Cards (based on our Twin Life Path 9 numerology — 3x3 keepsake deck!)
  reasonsMeta: {
    badge: "9 Cards • Inspired by Our Twin Life Path 9",
  },
  reasons: [
    {
      tag: "01 • Your Laugh",
      frontTitle: "My Favorite Sound",
      backText:
        "The way even a phone call feels like a warm room the second you start laughing — no amount of distance can dull my favorite sound.",
    },
    {
      tag: "02 • Across the Miles",
      frontTitle: "How You Notice",
      backText:
        "You remember the smallest details from our calls and texts, and somehow turn ordinary days miles apart into something I look forward to.",
    },
    {
      tag: "03 • Late-Night Calls",
      frontTitle: "Home on the Line",
      backText:
        "Even falling asleep on a quiet call feels warm and effortless. Just hearing you breathe on the other end feels like home.",
    },
    {
      tag: "04 • Through the Screen",
      frontTitle: "The Way You Shine",
      backText:
        "Watching your eyes light up on video call when you tell me about your day is still my favorite view in the world.",
    },
    {
      tag: "05 • Distance Proof",
      frontTitle: "My First Thought",
      backText:
        "Miles between us never changed a thing — you're still my first thought when I wake up and the last message I hope to see at night.",
    },
    {
      tag: "06 • Your Kindness",
      frontTitle: "Soft & Strong",
      backText:
        "You carry so much grace even when things get stressful, and yet you still check in on my heart before your own.",
    },
    {
      tag: "07 • Our Inside Jokes",
      frontTitle: "Our Own Language",
      backText:
        "One random emoji or three-word text from you can set me off laughing out loud in the middle of an ordinary afternoon.",
    },
    {
      tag: "08 • Holding On",
      frontTitle: "Your Patience",
      backText:
        "Thank you for choosing us on the hard days too, when all we wanted was a real hug and had to settle for a screen.",
    },
    {
      tag: "09 • Closing the Gap",
      frontTitle: "My 2027 Wish",
      backText:
        "Counting down until screens turn back into real hugs, scooty rides together, and never having to say goodbye after a visit.",
    },
  ],

  // The Wax-Sealed Midnight Letter (Act VII)
  letter: {
    dateLabel: "December 31, 2026 • 11:59 PM",
    salutation: "Dearest {name},",
    paragraphs: [
      "As 2026 winds down to its final hours, we might be miles apart right now — so I wanted to give you a corner of the night sky where there is zero distance between us.",
      "Looking back at this past year, my favorite moments weren't only the ones we got to share in person. They were every late-night call, every sleepy goodnight text, and every time your face popped up on my screen and made a long day feel light again.",
      "Every star in this sky and every film frame above already holds our real photos and videos — both our unforgettable days together and all the quiet moments we bridged across the miles. Every single one lives rent-free in my head.",
      "Thank you for loving me patiently across every kilometer and making 2026 feel so deeply mine. Every day in 2027 brings us closer to the day we finally close this distance for good.",
    ],
    closing: "Happy New Year, always yours across any distance,",
    signature: "{yourName}",
  },

  // Champagne Clink Toasts (cycles each time she clinks the glasses!)
  toasts: [
    "To looking up at the exact same midnight sky tonight, no matter the miles between us.",
    "To every late-night video call, sleepy voice note, and inside joke in 2027.",
    "To our next reunion — and every countdown that brings us closer to a hug.",
    "To surprise food deliveries, synced movie nights, and choosing you across every mile.",
  ],

  // Playful Couple Vibe Check Quiz — 12-question bank (deals 4 fresh unseen questions on Play Again!)
  quiz: {
    questionsPerRound: 4,
    questions: [
      {
        prompt: "What was the undisputed best part of our 2026?",
        options: [
          { label: "Our endless late-night calls", reaction: "Nothing beats staying up way too late just listening to your voice." },
          { label: "Our uncontrollable laughing fits", reaction: "My cheeks still hurt just thinking about half of them." },
          { label: "Every precious moment we met in person", reaction: "Those days felt like time slowed down — worth every mile." },
          { label: "Literally every minute with you", reaction: "Okay smooth talker, you just earned extra hugs at our next reunion." },
        ],
      },
      {
        prompt: "How do our late-night video calls almost always end?",
        options: [
          { label: "Saying '5 more minutes' for an hour", reaction: "One last story always turns into 2 AM — and I'd do it every night." },
          { label: "Someone falling asleep mid-sentence", reaction: "Honestly still one of the cutest things in the world." },
          { label: "'No, you hang up first!'", reaction: "A timeless long-distance classic that I still refuse to lose." },
        ],
      },
      {
        prompt: "What's our #1 superpower across the distance?",
        options: [
          { label: "Making miles disappear in one call", reaction: "One voice note or video call from you resets my whole day." },
          { label: "Texting the exact same thing at once", reaction: "Our telepathy across cities never stops being magic." },
          { label: "Always having each other's backs", reaction: "No matter how far apart we are, we're on the exact same team." },
        ],
      },
      {
        prompt: "Pick our biggest midnight wish for 2027:",
        options: [
          { label: "More visits & closing the distance", reaction: "Counting down every single day until the miles shrink to zero." },
          { label: "Peace, health & endless laughter", reaction: "Nothing shines brighter than watching you happy and thriving." },
          { label: "Filling this entire site with our pics & clips", reaction: "Challenge accepted — next year's archive is going to overflow." },
        ],
      },
      {
        prompt: "When we finally get on a scooty ride again, what's the rule?",
        options: [
          { label: "Take the longest scenic route possible", reaction: "Zero shortcuts allowed when you're holding on behind me." },
          { label: "Stop randomly for street snacks & tea", reaction: "Mandatory pit stop — best part of the ride." },
          { label: "Play our playlist and sing at full volume", reaction: "Off-key duet in the evening breeze, every single time." },
        ],
      },
      {
        prompt: "At an amusement park together, where are we heading first?",
        options: [
          { label: "The biggest roller coaster right away", reaction: "Hands up, screaming our lungs out, pure chaos!" },
          { label: "The Ferris wheel right at sunset", reaction: "Just us at the top watching the lights turn on." },
          { label: "Arcade games to win you a giant plushie", reaction: "I'm not leaving that booth until I win you one." },
        ],
      },
      {
        prompt: "What happens the very second we reunite after months apart?",
        options: [
          { label: "A 5-minute hug where nobody lets go", reaction: "Making up for every single day we only had screens." },
          { label: "Instant non-stop talking over each other", reaction: "Saving up a million tiny stories just to tell them face to face." },
          { label: "Just holding hands in complete relief", reaction: "Realizing you're finally right there next to me." },
        ],
      },
      {
        prompt: "Which kind of surprise makes you smile the fastest?",
        options: [
          { label: "A surprise food or coffee delivery to my door", reaction: "Consider it noted — random cravings stand no chance in 2027." },
          { label: "A long paragraph waiting when I wake up", reaction: "My favorite way to remind you how loved you are first thing." },
          { label: "A spontaneous video call just to see my face", reaction: "Even two minutes looking at you fixes my whole mood." },
        ],
      },
      {
        prompt: "Pick our official 2027 virtual watch-party snack:",
        options: [
          { label: "Extra buttery popcorn & cold drinks", reaction: "Classic theater setup on both ends of the call." },
          { label: "Ice cream straight from the tub", reaction: "Zero bowls needed — certified elite cozy energy." },
          { label: "Spicy noodles & midnight snacks", reaction: "Half eating, half pausing the movie to talk." },
        ],
      },
      {
        prompt: "Who usually sends the more chaotic voice notes?",
        options: [
          { label: "Definitely me — zero edits, pure rambling", reaction: "And I still listen to every second like it's my favorite podcast." },
          { label: "Definitely you!", reaction: "Hey! At least mine come with dramatic sound effects." },
          { label: "Both of us sending 4-minute updates", reaction: "Basically recording mini daily episodes for each other." },
        ],
      },
      {
        prompt: "If tonight's midnight sky granted us one instant superpower:",
        options: [
          { label: "Teleportation whenever we miss each other", reaction: "Weekend visits would turn into 10-minute coffee stops!" },
          { label: "Freezing time whenever we're together", reaction: "A two-day visit turned into two whole weeks." },
          { label: "Fast-forwarding straight to our next hug", reaction: "Let's keep making every day count until then too." },
        ],
      },
      {
        prompt: "Finish the sentence: In 2027, we are going to...",
        options: [
          { label: "Love softer, argue less, and grow stronger", reaction: "That's my exact promise to you going into midnight." },
          { label: "Take way too many photos and laugh daily", reaction: "Our 2027 Memory Reel won't even fit on one screen." },
          { label: "Make distance wish it never messed with us", reaction: "Miles don't stand a chance against what we have." },
        ],
      },
    ],
    finalTitle: "Certified Unbreakable Across Any Distance • 2027",
    finalMessage: "Score: ∞ / 10. Official forecast says miles don't stand a chance against us in 2027.",
  },

  // 2027 Date Night Spinner Wheel — 12 activities!
  wheelOptions: [
    "Watch Party Sync",
    "Dinner Delivery Swap",
    "Video-Call Cook Off",
    "PowerPoint Night",
    "Online Trivia Night",
    "GeoGuessr Roadtrip",
    "Voice-Note Swap",
    "Plan Next Reunion",
    "Digital Photo Album",
    "Play 20 Questions",
    "Virtual Museum Tour",
    "Midnight Playlist Swap",
  ],

  // Hidden Secret Easter Egg
  secretEasterEgg: {
    title: "You Found the Secret Starlight Shower",
    message: "No matter how many miles are between our doors tonight, you are deeply loved, ridiculously appreciated, and worth every single countdown.",
  },
};
