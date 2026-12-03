/* Sales Floor capstone: all customer copy lives here so it can be edited without touching the app logic.
   Each customer moves through D.I.S.C.: Discover (questions), Inspire (paint the experience),
   Solve (match the tech), Close (recommend one TV), then 30 days later: kept or returned. */
window.SALES_FLOOR = {
  /* The four screens on the wall. Every customer is closed against the same four. */
  tvs: [
    { key: "A", id: "led", name: "Standard LED TV", short: "Standard LED", desc: "A versatile, reliable display without overspending.", best: "Everyday viewing" },
    { key: "B", id: "qled", name: "QLED TV", short: "QLED", desc: "Strong color volume for bright rooms on a moderate budget.", best: "Bright rooms on a budget" },
    { key: "C", id: "miniled", name: "Premium Mini-LED TV", short: "Premium Mini-LED", desc: "Thousands of dimming zones cut through glare and keep contrast sharp.", best: "Sunlight and glare" },
    { key: "D", id: "oled", name: "Premium OLED TV", short: "Premium OLED", desc: "Self-lit pixels give perfect black levels and contrast.", best: "Dark rooms and cinema" }
  ],

  /* Discover topics, in order. Every customer answers all four. */
  topics: ["Lighting", "Content", "Seating", "Gear"],

  customers: [
    {
      name: "Marcus", initials: "MC", role: "PC builder",
      chips: ["Hardware enthusiast", "Dark room", "Custom rig"],
      opener: "Hi, I need some help deciding what TV I should buy.",
      key: 0,
      discover: [
        { q: "What is the primary lighting like in the room? Lots of windows or mostly dark?",
          a: "It's a total blackout cave. I keep the curtains drawn 24/7 so there's zero glare on my screens.",
          note: "Games in a completely dark room", you: "you game in a completely dark room" },
        { q: "What type of content is playing the majority of the time?",
          a: "I'm hooked up to my custom rig, pushing high frames on an NVIDIA GPU playing massive open-world RPGs.",
          note: "Plays high-end RPGs on a custom PC", you: "you're playing high-end RPGs on a custom PC" },
        { q: "How is the seating arranged? Will anyone be watching from a wide angle?",
          a: "Nope, it's just me. I sit dead center, about six feet back.",
          note: "Sits dead center in front of the screen", you: "you sit dead center in front of the screen" },
        { q: "Are you planning to connect a next-gen gaming console or home theater audio?",
          a: "Just the PC and a soundbar. The rig does all the heavy lifting.",
          note: "PC plus a soundbar, no console", you: "it's just your PC and a soundbar" }
      ],
      inspireCorrect: 1,
      inspire: [
        { line: "doesn't force you to pull the curtains closed just to see the screen.", react: "My curtains are already closed. Glare isn't my problem, it's the black levels." },
        { line: "delivers a true cinematic feel with perfectly rich colors and infinite shadows.", react: "Exactly. When I'm in a dungeon, I want the shadows to be pitch black, not glowing grey." },
        { line: "provides a highly reliable, clear picture without over-complicating your daily routine.", react: "I mean, sure, but I built a custom rig. I'm not after basic." },
        { line: "easily cuts through the harsh overhead glare to give your patrons a perfect view.", react: "Patrons? It's my game room. There's no glare in there at all." }
      ],
      solveCorrect: 0,
      solve: [
        { line: "Since you want a cinema experience, an OLED turns off its own pixels to give you absolute perfect black levels without any glowing.", react: "That sounds like exactly what my rig needs to push those graphics." },
        { line: "A Mini-LED packs thousands of tiny LEDs into dimming zones, so it gets incredibly bright.", react: "Bright for what, though? My room is pitch black. I've seen halos around crosshairs on those." },
        { line: "A QLED adds a quantum-dot layer for vivid color, and it's fully immune to burn-in.", react: "Vivid is nice, but backlit blacks always look a little grey to me." },
        { line: "A Standard LED keeps it simple and affordable with a dependable backlight.", react: "I didn't spend this much on a GPU to plug it into a basic panel." }
      ],
      answer: "oled",
      kept: "Marcus is mind-blown by the absolute black levels and instant response time. Perfect recommendation.",
      why: [[0, "No glare to fight, so OLED's perfect blacks pay off."], [1, "He needs instant response time, and OLED delivers it."]],
      returned: {
        miniled: "Returned. The blooming around his crosshairs in the dark room drove him crazy.",
        qled: "Returned. The colors were great, but the grey blacks ruined his immersion.",
        led: "Returned. It bottlenecked his expensive graphics card, and he lost trust in your advice."
      }
    },
    {
      name: "Elena", initials: "EL", role: "Night-shift nurse",
      chips: ["Day sleeper", "Sunlit bedroom", "Daytime viewing"],
      opener: "Hey, I just moved and my bedroom TV is basically a mirror. Can you help?",
      key: 0,
      discover: [
        { q: "What is the primary lighting like in the room? Lots of windows or mostly dark?",
          a: "Floor-to-ceiling windows. I work nights, so I watch around 2 p.m. with the sun blasting right in.",
          note: "Watches midday in a sun-filled room", you: "you watch in the middle of the day with sun pouring in" },
        { q: "What type of content is playing the majority of the time?",
          a: "Cooking competitions and comfort shows to wind down after a 12-hour shift.",
          note: "Streams comfort shows after shifts", you: "you unwind with comfort shows after long shifts" },
        { q: "How is the seating arranged? Will anyone be watching from a wide angle?",
          a: "Just me, from bed, a little off to the side of the TV.",
          note: "Watches from bed, slightly off-angle", you: "you watch from bed, a little off to the side" },
        { q: "Are you planning to connect a next-gen gaming console or home theater audio?",
          a: "Nope. Just the built-in streaming apps.",
          note: "Built-in apps only, no extra gear", you: "you only use the built-in apps" }
      ],
      inspireCorrect: 2,
      inspire: [
        { line: "delivers a true cinematic feel with perfectly rich colors and infinite shadows.", react: "Infinite shadows sound great at midnight. I'm watching at 2 in the afternoon." },
        { line: "provides a highly reliable, clear picture without over-complicating your daily routine.", react: "Simple is nice, but my real problem is I can't see anything with the sun out." },
        { line: "stays bright and clear even with the afternoon sun pouring through your windows.", react: "Yes! That's the whole problem. I just want to actually see my show." },
        { line: "keeps vivid color with the news running in the background all day.", react: "I don't leave it on all day. I watch for an hour, then I sleep." }
      ],
      solveCorrect: 1,
      solve: [
        { line: "An OLED turns off its own pixels for perfect blacks in a dark room.", react: "But my room is the opposite of dark. Won't that reflect like crazy?" },
        { line: "Since the sun hits your screen, a Mini-LED uses thousands of tiny LEDs to get bright enough to beat the glare.", react: "Bright enough to beat the sun? Okay, now we're talking." },
        { line: "A QLED adds a quantum-dot layer for vivid color, and it's fully immune to burn-in.", react: "Burn-in isn't really my worry. Brightness is." },
        { line: "A Standard LED keeps it simple and affordable with a dependable backlight.", react: "My last TV was basic, and that's the one that looks like a mirror." }
      ],
      answer: "miniled",
      kept: "Elena can finally see her shows at 2 p.m. with the blinds wide open. She says it's the brightest screen she's ever owned.",
      why: [[0, "Heavy daytime glare needs the highest peak brightness, and that's Mini-LED."], [1, "Bright, punchy HDR keeps her shows easy to watch after a long shift."]],
      returned: {
        oled: "Returned. In the afternoon sun, she saw her own reflection more than the show.",
        qled: "Returned. It looked fine at dusk, but washed out when the sun peaked.",
        led: "Returned. Too dim to see with the blinds open. Same problem as her old TV."
      }
    },
    {
      name: "Walter", initials: "WA", role: "Works from home",
      chips: ["Home office", "On 8 hrs a day", "Value minded"],
      opener: "I need a TV for my office. Nothing crazy, but I want it to look good.",
      key: 1,
      discover: [
        { q: "What is the primary lighting like in the room? Lots of windows or mostly dark?",
          a: "Normal daylight. One window, nothing crazy.",
          note: "Normal daylight, one window", you: "your office has normal daylight" },
        { q: "What type of content is playing the majority of the time?",
          a: "Financial news with the tickers running six to eight hours a day while I work.",
          note: "News tickers on 6 to 8 hours a day", you: "news tickers run six to eight hours a day" },
        { q: "How is the seating arranged? Will anyone be watching from a wide angle?",
          a: "I glance at it from my desk across the room. It doubles as a guest room, too.",
          note: "Glances from a desk; doubles as a guest room", you: "you glance at it from your desk, and guests use the room too" },
        { q: "Are you planning to connect a next-gen gaming console or home theater audio?",
          a: "Just a streaming stick. And I don't want to spend OLED money.",
          note: "Streaming stick; won't spend OLED money", you: "you don't want to spend OLED money" }
      ],
      inspireCorrect: 3,
      inspire: [
        { line: "delivers a true cinematic feel with perfectly rich colors and infinite shadows.", react: "It's for the news, not movie night. I don't need a cinema." },
        { line: "stays bright and clear even with sun pouring through your windows.", react: "There's one normal window. Glare really isn't an issue." },
        { line: "provides a basic, clear picture at the lowest possible price.", react: "Basic, though? I want it to look colorful and punchy, not flat." },
        { line: "stays colorful and punchy all day without you worrying about the ticker burning in.", react: "That's it. Good color, on all day, and no worries." }
      ],
      solveCorrect: 2,
      solve: [
        { line: "An OLED turns off its own pixels for perfect blacks and contrast.", react: "Isn't that the one where a ticker can burn into the screen? And it's pricey." },
        { line: "A Mini-LED packs thousands of tiny LEDs into dimming zones for extreme brightness.", react: "That sounds like more TV than my office needs." },
        { line: "Since the ticker runs all day, a QLED gives you vivid quantum-dot color and is fully immune to burn-in, for a lot less than OLED.", react: "Vivid, safe to leave on, and easier on the wallet. Perfect." },
        { line: "A Standard LED keeps it simple and affordable with a dependable backlight.", react: "I asked for colorful and punchy. That sounds a little plain." }
      ],
      answer: "qled",
      kept: "Walter loves the color on his market charts, leaves it on all day without a second thought, and came in under budget.",
      why: [[1, "Static tickers for hours a day call for a burn-in-proof screen: QLED."], [3, "Vivid color without paying OLED prices."]],
      returned: {
        oled: "Returned. He read about ticker burn-in, and the price tag already stung.",
        miniled: "Returned. He paid for brightness his normal room never needed.",
        led: "Returned. It looked flat and dull next to the colorful picture he asked for."
      }
    },
    {
      name: "Sofia", initials: "SO", role: "Parent of a college freshman",
      chips: ["Dorm room", "Strict budget", "Casual shows"],
      opener: "My daughter leaves for college next week. We just need a TV for her dorm.",
      key: 3,
      discover: [
        { q: "What is the primary lighting like in the room? Lots of windows or mostly dark?",
          a: "One small window and overhead lights. It's a dorm.",
          note: "Small window, overhead lights", you: "it's a dorm with a small window and overhead lights" },
        { q: "What type of content is playing the majority of the time?",
          a: "Casual shows and the news. We don't care about cinematic anything.",
          note: "Casual shows and the news", you: "it's for casual shows and the news" },
        { q: "How is the seating arranged? Will anyone be watching from a wide angle?",
          a: "Her bed and a desk chair. Maybe her roommate.",
          note: "Bed and desk chair, maybe a roommate", you: "she'll watch from her bed or desk" },
        { q: "What kind of budget are you working with for this one?",
          a: "Honestly, as low as possible. Tuition already wiped us out.",
          note: "As affordable as possible", you: "you want it as affordable as possible", topic: "Budget" }
      ],
      inspireCorrect: 2,
      inspire: [
        { line: "delivers a true cinematic feel with perfectly rich colors and infinite shadows.", react: "Cinematic? It's going on a dresser in a dorm." },
        { line: "stays bright and clear even with sun pouring through the windows.", react: "There's one tiny window. I don't think glare is the issue." },
        { line: "gives her a clear, reliable picture without breaking the budget.", react: "Yes, that's all we need. Reliable and cheap." },
        { line: "keeps vivid, punchy color for her favorite shows.", react: "That's nice, but vivid usually means more expensive, right?" }
      ],
      solveCorrect: 3,
      solve: [
        { line: "An OLED turns off its own pixels for perfect blacks and contrast.", react: "That sounds wonderful, and way too expensive for a dorm." },
        { line: "A Mini-LED packs thousands of tiny LEDs into dimming zones for extreme brightness.", react: "We don't need extreme anything. We need affordable." },
        { line: "A QLED adds a quantum-dot layer for vivid color, and it's fully immune to burn-in.", react: "It's probably great, but I don't want to pay for features she won't use." },
        { line: "Since it's for casual shows on a tight budget, a Standard LED gives a clear, dependable picture at the best price.", react: "Clear, dependable, and the best price. Sold." }
      ],
      answer: "led",
      kept: "Sofia's daughter has it on her dresser watching shows with her roommate, and Sofia came in well under budget.",
      why: [[1, "Casual shows don't need premium contrast or brightness."], [3, "A Standard LED keeps the budget where she needs it."]],
      returned: {
        oled: "Returned. Way over budget for a dorm, and Sofia felt pushed.",
        miniled: "Returned. Far more TV than a dorm needs; the price cost you her trust.",
        qled: "Returned. Nice picture, but she exchanged it for something cheaper."
      }
    },
    {
      name: "Coach Carter", initials: "CC", role: "Gym owner",
      chips: ["5 screens", "High impact", "Business buyer"],
      opener: "I'm opening a small strength gym and need a bunch of TVs on the walls.",
      key: 3,
      discover: [
        { q: "What is the primary lighting like in the room? Lots of windows or mostly dark?",
          a: "Bright overhead shop lights, and the garage door is open all summer.",
          note: "Overhead lights; garage door open", you: "it's bright with the garage door open" },
        { q: "What type of content is playing the majority of the time?",
          a: "Class timers, music videos, and the game on weekends.",
          note: "Class timers, music videos, sports", you: "you're running timers, music videos and the game" },
        { q: "How is the seating arranged? Will anyone be watching from a wide angle?",
          a: "Nobody sits. Members are moving all over the floor.",
          note: "Members moving all over the floor", you: "members are moving all over the floor" },
        { q: "Is there anything in the space that could put the screens at risk?",
          a: "Medicine balls and kettlebells fly around. Honestly, a screen or two is going to get hit. I need five of them.",
          note: "Screens may get hit; needs five", you: "a screen might get hit, and you need five of them", topic: "Risk" }
      ],
      inspireCorrect: 1,
      inspire: [
        { line: "delivers a true cinematic feel with perfectly rich colors and infinite shadows.", react: "It's a gym. My members are lifting, not watching movies." },
        { line: "stays reliable and affordable enough that replacing one won't hurt.", react: "That's exactly how I think about it. Five screens, and one will take a hit." },
        { line: "keeps vivid, premium color on every wall.", react: "Premium on five walls, with kettlebells flying? That's a lot of money to risk." },
        { line: "easily cuts through the harsh overhead glare to give your members a perfect view.", react: "They glance at a timer. They don't need a perfect view." }
      ],
      solveCorrect: 3,
      solve: [
        { line: "An OLED turns off its own pixels for perfect blacks and contrast.", react: "Five premium screens in a room where they get hit? And timers on all day? No way." },
        { line: "A Mini-LED packs thousands of tiny LEDs into dimming zones for extreme brightness.", react: "Bright is nice, but I can't justify that price times five." },
        { line: "A QLED adds a quantum-dot layer for vivid color, and it's fully immune to burn-in.", react: "Good to know, but cost per screen is what matters to me." },
        { line: "Since a screen might take a hit, a Standard LED is clear and dependable at a price you can replace, and we'll pair it with locking mounts up high.", react: "Affordable, replaceable, and mounted safely. That's a business decision I can make." }
      ],
      answer: "led",
      kept: "Coach Carter's five screens are up on locking mounts. One took a medicine ball in week three, and replacing it barely dented the budget.",
      why: [[3, "Screens that may get hit should be easy to replace."], [1, "Timers and music videos don't need premium contrast."]],
      returned: {
        oled: "Returned. A kettlebell cracked one in week two, and the static timers risked burn-in.",
        miniled: "Returned. Bright, but at five times the price he couldn't justify the risk.",
        qled: "Returned. Good picture, but the cost per screen blew his budget."
      }
    }
  ]
};
