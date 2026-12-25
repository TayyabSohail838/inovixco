// Words for the inner pages. Edit here, then save: the pages are rebuilt from this file and index.html.
export const services = [
  ['forward-deployed-ai', 'We follow forward deployed engineering. Our engineers join your team, on-site when it helps and online the rest of the time. We put AI to work in your industry, or connect it to the systems you already run, so your team keeps the tools they know.', ['fabric-defect-detection', 'parking-counter']],
  ['agentic-ai-chatbots', 'AI agents that carry out multi-step work across your tools, and chatbots that answer your customers around the clock.', ['inoverse', 'mental-health-companion']],
  ['app-development', 'Native and cross-platform apps built for how your customers actually use their phones.', ['wattly']],
  ['web-development', 'Fast, responsive web apps and sites that scale with your business.', ['kidzlab', 'rastaa']],
  ['ai-automation', 'Repeated work that runs by itself. We connect the tools you already use, so orders, invoices, reports and data entry move along without anyone copying and pasting.', []],
  ['custom-products',"From concept to launch: software products built around your workflow, not someone else's.", ['parking-counter', 'fabric-defect-detection']],
  ['ui-ux-design', 'Interfaces your customers understand at a glance, designed and tested before a line of code.', ['kidzlab', 'mental-health-companion']],
  ['maintenance-support', 'Monitoring, updates and fixes that keep your software fast, secure and running.', []],
]

export const values = [
  ['Built around you', 'We start with how your business actually runs, then shape the software to fit. Never the other way round.'],
  ['Straight talk', 'Clear estimates, honest trade-offs and regular demos. You always know where your project stands.'],
  ['Here after launch', "Launch day is a milestone, not the finish line. We stay on to support, fix and improve what we built."],
]

export const team = [
  ['Tayyab Sohail', 'Founder, AI engineering'],
  ['Shiza Fatima', 'Full-stack development'],
  ['Hasnain Ahmad', 'Design and AI development'],
]

// Same order as the cards on the home page
export const projects = [
  {
    slug: 'wattly', img: 'wattly', name: 'Wattly', tags: ['IoT and AI app', 'Energy'], live: 'https://smart-home-energy-monitor-bay.vercel.app',
    summary: 'A smart home energy monitor that tracks electricity use live and warns you before you cross into the next tariff slab.',
    work: ['IoT hardware', 'Companion app', 'AI forecasting'],
    problem: "Most households find out how much electricity they used when the bill arrives. By then it's too late to avoid a higher tariff slab, and there is no easy way to see which habits drive the cost.",
    built: "A compact device, built on an ESP32 and a PZEM-004T sensor, clips onto the home's main wire and streams live readings to a companion app. AI explains the usage, suggests ways to cut the bill, and forecasts what comes next from past patterns and the weather.",
    points: ['Live electricity use, straight from the main wire', 'AI insights that explain consumption and suggest savings', 'Usage forecasts that take the weather into account', 'A warning before the home crosses into the next slab'],
  },
  {
    slug: 'fabric-defect-detection', img: 'fabriq', name: 'Fabriq AI', tags: ['AI web app', 'Textiles'], live: 'https://fabric-ai-7dq4.vercel.app',
    summary: 'A camera-based inspection tool that scans fabric live and flags weaving defects as they pass the lens.',
    work: ['Computer vision', 'Web app', 'Model integration'],
    problem: 'Fabric is still mostly checked by eye, which is slow, tiring and different from one inspector to the next. Defects that slip through turn into returns and wasted material further down the line.',
    built: 'An inspection station that runs in the browser. It reads the camera feed and checks each frame with a neural network for holes, stains, streaks, weft bars and warp lines. Operators scan live or capture single frames, and choose how sure the model must be before it flags a defect.',
    points: ['Runs in the browser, with no special hardware beyond a camera', 'Live count of captures, defects found and defect rate', 'Adjustable confidence level, to balance missed defects against false alarms', 'Every capture can be exported to CSV for quality records'],
  },
  {
    slug: 'parking-counter', img: 'parking', name: 'Parking Counter', tags: ['Computer vision', 'Transport'], live: 'https://parkingcounter.vercel.app',
    summary: 'Turns any camera into an automatic parking desk that counts vehicles, reads plates and prints receipts.',
    work: ['Computer vision', 'Web app', 'AI analyst'],
    problem: 'Many parking lots run on paper slips and trust. Drivers get overcharged and cannot prove it, and owners lose cash that never reaches the books.',
    built: 'A web app that works with a phone or laptop camera. Each vehicle is detected, tracked and counted once. Its number plate opens a ticket on the way in, and closes it on the way out with a receipt for the exact time parked. Owners see it all on a live dashboard.',
    points: ['Counts cars, trucks, buses and bikes with their direction', 'Reads number plates to match every entry with its exit', 'Video is processed on the device and is never uploaded', 'Owners can ask questions about the day in plain English'],
  },
  {
    slug: 'inoverse', img: 'inoverse', name: 'Inoverse', tags: ['Voice AI', 'Startups'], live: 'https://inoverse-ai.vercel.app',
    summary: 'An AI cofounder you talk to out loud, in English or Urdu, with a full leadership team behind one voice.',
    work: ['Voice AI', 'AI agents', 'Web app'],
    problem: 'In a small startup, two or three people do every job at once. Nobody has time to check the pricing, the contract or the security, and good advisors are expensive and hard to reach.',
    built: 'You press Talk and speak. Each question goes to the executive who owns it, from the CFO on pricing to Legal on a contract, and the answer comes back out loud. It reads your company, products and week first, so the advice starts from where you are.',
    points: ['Twelve executives, from CEO and CFO to Legal and Investor', 'Five reviewers test a new idea before you build it', 'Tasks and meetings from Gmail and Google Calendar', 'Hands-free conversation in English or Urdu'],
  },
  {
    slug: 'rastaa', img: 'rastaa', name: 'Rastaa', tags: ['Web app', 'Transport'], live: 'https://rastaa.vercel.app',
    summary: 'Connects people going the same way, so nobody has to travel alone.',
    work: ['Web app', 'Matching', 'Interface design'],
    problem: 'People travel the same road at the same time every day, alone, without knowing that others are going their way.',
    built: "If you need a ride, you post where you're going, when, and who you would ride with. If you have a bike or a car, you share your seats and your route. Rastaa matches the two.",
    points: ['Matches people by route and time', 'For both bikes and cars', "Connect first, then see each other's plan, then chat", 'Found your people? Schedule the next ride together'],
  },
  {
    slug: 'green-signal', img: 'green', name: 'Green Signal', tags: ['Prototype', 'Transport'],
    summary: 'Traffic lights that look at the road before they change, designed for mixed traffic in Pakistan.',
    work: ['Computer vision', 'Simulation', 'Model training'],
    problem: 'A normal signal follows a fixed timer. It gives green to an empty road while a full one waits, and it cannot see an ambulance in the queue.',
    built: 'A camera model finds the vehicles on each road and measures the space they take up. The road with the most need and the longest wait goes next, and gets as much green as its queue calls for. This is a simulation: it has not controlled a real traffic light.',
    points: ['Green time set by the queue, from 7 to 55 seconds', 'An ambulance goes before everyone', 'A road that has waited 90 seconds goes first', 'If the camera stops, it falls back to a normal timer'],
  },
  {
    slug: 'mental-health-companion', img: 'companion', name: 'Mental Health Companion', tags: ['AI chatbot', 'Wellbeing'], live: 'https://mental-health-chatbot-lime.vercel.app',
    summary: 'An AI chat companion that gives people a calm, always-available space to talk through how they feel.',
    work: ['Conversational AI', 'Web app', 'Interface design'],
    problem: "When someone needs to talk, there often isn't anyone available right then, and reaching out for the first time can feel like a big step.",
    built: 'A web chat with a simple, low-pressure start: one tap, then a warm space to write freely and get a thoughtful reply. The interface stays quiet so the focus stays on the conversation. It is a place to talk, not a replacement for professional or emergency care.',
    points: ['Available any time, straight from the browser', 'No sign-up needed to start a conversation', 'A calm chat screen without distractions'],
  },
  {
    slug: 'kidzlab', img: 'kidzlab', name: 'Kidz Lab', tags: ['Learning platform', 'Education'], live: 'https://kidzlab-lime.vercel.app',
    summary: 'A Python learning platform where kids code drawings and games, with an AI tutor and dashboards for teachers and parents.',
    work: ['Web platform', 'Learning design', 'AI tutor'],
    problem: 'Most coding tools are built for adults. Children need short lessons, something to see straight away, and help when they get stuck. Teachers and parents need to see how they are getting on.',
    built: 'Eight units take children aged 6 to 14 from variables to loops and lists through small missions. They write real Python and watch it draw. An AI tutor helps as they code, teachers see where a class is stuck, and parents follow what their child makes.',
    points: ['Eight child-friendly units covering core Python', 'Separate dashboards for students, teachers and parents', "Class codes so students can join their teacher's group", 'One-click demo logins to explore each role'],
  },
]
