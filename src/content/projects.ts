/*
  YOUR PROJECTS
  Everything the site says about your work lives in this one file.
  - The order here is the order of the folders on the home page.
  - `slug` is the web address: "clinic" becomes /work/clinic.
  - `color` and `ink` are the folder color and the text color on top of it.
  - `art` picks a drawing from src/components/ProjectArt.tsx.
*/
// An image or silent video in public/work. A video needs a still with the same name, ending in .webp.
export type Media = { src: string; alt: string; caption?: string; width: number; height: number };

export type Project = {
  slug: string;
  title: string;
  summary: string;
  type: string;
  year: string;
  color: string;
  ink: string;
  art: "quota" | "airspace" | "intake" | "route" | "yarn";
  facts: { label: string; detail: string }[];
  sections: { heading: string; text: string[]; list?: string[]; media?: Media }[];
  results?: { label: string; value: string; note: string }[];
  link?: { label: string; href: string };
};

const INK = "#161412";
const WHITE = "#ffffff";

export const projects: Project[] = [
  {
    // The clinic is not named here on purpose, following the privacy rule in the build plan.
    slug: "clinic",
    title: "Clinic quota tracker",
    summary: "One shared view of who can see another patient today, across four clinics.",
    type: "Healthcare platform",
    year: "2026",
    color: "#ff6a3d",
    ink: INK,
    art: "quota",
    facts: [
      { label: "Role", detail: "Lead Product Designer" },
      { label: "When", detail: "May 2025 to Jun 2026" },
      { label: "Team", detail: "4 designers, 8 engineers" },
      { label: "Status", detail: "Launched in four clinics" },
    ],
    sections: [
      {
        heading: "A patient is on the phone",
        text: [
          "They ask, “Who has room today?” It sounds simple. But provider details lived in spreadsheets and updates lived in group chats, so staff checked several places while the patient waited. Nobody could see who had changed what.",
          "I led design on a new internal platform for a community health nonprofit and owned its quota tracker. I walked through the workflow with five call center staff and five managers, and it came down to four steps: find, verify, book, update. Verifying and updating were where people lost their place.",
        ],
      },
      {
        heading: "Make the common thing one tap",
        text: [
          "Staff almost always add one patient at a time, so I put a plus and minus beside the count, in the same row as the provider’s name and location. Larger changes take more taps. That was a fair trade for the action people repeat all day.",
        ],
      },
      {
        heading: "Let the right people make exceptions",
        text: [
          "One tap also makes overbooking easy, and a warning only works if someone notices it. So the plus button stops at the daily goal for call center staff. Managers can go past it, because that decision was already theirs.",
        ],
      },
      {
        heading: "Review before saving",
        text: [
          "My first instinct was to save every tap instantly. Engineers pointed out that two people editing the same provider could conflict, and staff wouldn’t know if a change had gone through. I chose a short review step. It adds a little friction and protects numbers that four clinics rely on.",
        ],
      },
      {
        heading: "The version that failed",
        text: [
          "I tested a floating, icon-only navigation that hid on scroll. It looked clean, but staff lost track of it and the icons weren’t clear. I replaced it with a labeled bar that stays put. A cleaner interface isn’t always an easier one.",
        ],
      },
      {
        heading: "What I learned",
        text: [
          "Bring engineers in early. They noticed that managers were typing in details the system already had, and that removed most of a form.",
        ],
      },
    ],
    results: [
      { label: "Updating a provider’s count", value: "2:45 to 0:58", note: "About 65% faster" },
      { label: "Setting daily quotas", value: "63% faster", note: "Projected" },
      { label: "Staff time saved each week", value: "10 to 12 hours", note: "Projected" },
    ],
  },
  {
    slug: "raytheon",
    title: "Raytheon EAV",
    summary: "Letting investigators step inside an airspace incident instead of picturing it.",
    type: "3D and VR tool",
    year: "2026",
    color: "#2443e8",
    ink: WHITE,
    art: "airspace",
    facts: [
      { label: "Role", detail: "Product Manager, Lead Product Designer" },
      { label: "When", detail: "Jan to Jun 2026" },
      { label: "Type", detail: "UC Irvine capstone with RTX/Raytheon" },
      { label: "Platforms", detail: "Desktop and Meta Quest 3" },
    ],
    sections: [
      {
        heading: "A 3D emergency on a flat screen",
        text: [
          "Investigators study incidents on flat radar displays, then rebuild the scene in their heads. I interviewed more than 10 investigators and analysts and mapped how they work today.",
          "The data wasn’t missing. Their tools were good at showing data and weak at showing how it relates.",
        ],
        media: {
          src: "/work/eav-flight.mp4",
          alt: "Flying beside an aircraft in the 3D airspace, with colored trails showing each flight path.",
          width: 1280,
          height: 720,
        },
      },
      {
        heading: "Let the airspace do the explaining",
        text: [
          "I didn’t want to hang another dashboard inside a headset. Altitude, path, distance and movement should be clear from the space itself, so the interface never has to repeat them.",
        ],
        list: [
          "Flight trails keep each aircraft’s history visible in the scene.",
          "You fly or teleport to the angle you need, and open an aircraft’s details only when you want them.",
          "Replay lets you scrub to any moment, pause it, or change the speed.",
        ],
        media: {
          src: "/work/eav-replay.mp4",
          alt: "The replay controls and plane search panel inside the headset, above a flight path.",
          caption: "Replay controls and plane search, inside the headset.",
          width: 1280,
          height: 718,
        },
      },
      {
        heading: "Where it went",
        text: [
          "We demoed Enhanced Airspace Visualization live to Raytheon engineers and presented it at the 2026 Capstone Design Conference at Texas A&M.",
        ],
      },
      {
        heading: "What I learned",
        text: [
          "I had never worked in aviation or VR. Asking basic questions early was the fastest way to design something credible. As the lead, my real output was a team that knew what mattered that week.",
        ],
      },
    ],
  },
  {
    slug: "cch",
    title: "Colette’s Children’s Home",
    summary: "Moving a shelter from paper intake to one private, reliable record.",
    type: "Nonprofit platform",
    year: "2025",
    color: "#8fd3f7",
    ink: INK,
    art: "intake",
    facts: [
      { label: "Role", detail: "Product Designer" },
      { label: "When", detail: "Oct 2024 to Jun 2025" },
      { label: "Team", detail: "4 designers, 8 engineers" },
      { label: "Status", detail: "Shipped" },
    ],
    sections: [
      {
        heading: "Everything was on paper",
        text: [
          "This nonprofit shelters women and children experiencing homelessness. Intakes were handwritten, and grant reports were rebuilt by hand in Excel. Through 10 interviews and four journey maps, we heard from confident admins and from people using this kind of technology for the first time.",
          "None of the form tools we compared offered translation, and none carried the data through to a finished grant report.",
        ],
      },
      {
        heading: "Three people, one record",
        text: ["The hardest question was who could see, edit and approve what. Anything outside these three needs waited for a later version."],
        list: [
          "Clients needed intake that forgives mistakes.",
          "Case managers needed accurate information fast.",
          "Admins needed clean data they could export.",
        ],
        media: {
          src: "/work/cch-profile.mp4",
          alt: "A case manager opens a sample client profile, edits the details and saves them.",
          caption: "Editing a client profile, shown with sample data.",
          width: 1280,
          height: 910,
        },
      },
      {
        heading: "Ask before changing the record",
        text: [
          "Case managers request a correction, and an admin approves it before the main record changes. Those requests sit at the top of the admin dashboard so nobody misses them.",
        ],
        media: {
          src: "/work/cch-requests.webp",
          alt: "The admin dashboard, with a highlighted edit request table above the client table.",
          caption: "Edit requests sit above everything else. All records are sample data.",
          width: 2092,
          height: 1517,
        },
      },
      {
        heading: "Forms for a hard day",
        text: [
          "Clients fill out intake on an iPad, often under stress. We grouped related questions, made touch targets large, let people go back, and added a review step and warmer wording.",
        ],
        media: {
          src: "/work/cch-intake.webp",
          alt: "The three intake steps: grouped questions, a review, and a confirmation.",
          caption: "Grouped questions, then a review, then a clear confirmation.",
          width: 2200,
          height: 1535,
        },
      },
      {
        heading: "What I learned",
        text: [
          "This was my first product built from nothing. With no design system to lean on, every decision was ours to make and to explain.",
        ],
      },
    ],
    results: [
      { label: "Task success", value: "Up 30%", note: "In usability testing" },
      { label: "Time on task", value: "Down 45%", note: "In usability testing" },
      { label: "Grant report exports", value: "Days to a few clicks", note: "Replacing copying between spreadsheets" },
    ],
  },
  {
    slug: "zotspot",
    title: "ZotSpot",
    summary: "Helping UCI students go from “that club sounds cool” to actually showing up.",
    type: "Mobile concept",
    year: "2024",
    color: "#ffc629",
    ink: INK,
    art: "route",
    facts: [
      { label: "Role", detail: "Product Designer" },
      { label: "When", detail: "Fall 2024" },
      { label: "Research", detail: "9 interviews, 74 surveys" },
      { label: "Award", detail: "1st Place, Stella Zhang Product Incubator" },
    ],
    sections: [
      {
        heading: "The problem wasn’t awareness",
        text: [
          "The obvious guess was that students don’t know which clubs exist. Before designing anything, I ran 9 interviews and 74 surveys and took apart 4 competing tools.",
          "Students already knew plenty of clubs existed. What stopped them was the effort of showing up the first time.",
        ],
      },
      {
        heading: "Make the first step smaller",
        text: [
          "So the job changed. We didn’t need another directory. I tested interactive prototypes in rounds, fixed the biggest friction points each time, and compared ZotSpot with what students already used.",
        ],
      },
      {
        heading: "What I learned",
        text: ["The most useful research finding is often the one that says you’re solving the wrong problem."],
      },
    ],
    results: [
      { label: "Usability score", value: "8.6 out of 10", note: "In usability testing" },
      { label: "Preference", value: "Up 27%", note: "Over existing options" },
    ],
  },
  {
    slug: "thread",
    title: "Thread",
    summary: "Journaling that meets you where you are.",
    type: "Wellbeing concept",
    year: "2026",
    color: "#f7a6cf",
    ink: INK,
    art: "yarn",
    facts: [
      { label: "Role", detail: "Product Designer" },
      { label: "When", detail: "UCI Designathon 2026" },
      { label: "Team", detail: "With Kylie Nguyen and Midori Dragics" },
      { label: "Award", detail: "1st Place, General Track" },
    ],
    sections: [
      {
        heading: "Help asks for a lot",
        text: [
          "Notes, to-do lists, journals and therapy all ask for clarity, commitment or openness. Those are hard to find when you’re overwhelmed. We surveyed 105 people, and many said they carry things for days before doing anything about them.",
          "People also forget that they’ve gotten through hard things before, so each new one feels like the first.",
        ],
      },
      {
        heading: "A knot, then a stitch",
        text: [
          "In Thread, each worry becomes a tight knot of yarn. When you’re ready to resolve it, it untangles into a colorful stitch. Over time, the thread becomes a record of what you’ve already made it through.",
        ],
        media: {
          src: "/work/thread-flow.mp4",
          alt: "Thread's screens: tying a knot in red yarn, checking in on it, and resolving it into a stitch.",
          width: 1200,
          height: 900,
        },
      },
      {
        heading: "The idea we threw out",
        text: [
          "My first concept gave you a set amount of time to untangle a knot. It was clever, and it worked against the person it was for. Someone who is already overwhelmed doesn’t need a countdown. We rebuilt Thread around going at your own pace.",
        ],
      },
      {
        heading: "No advice, no streaks",
        text: [
          "Thread asks questions and never tells you what to do, and AI never writes an insight for you. The encouragement comes from your past self.",
        ],
      },
      {
        heading: "What I learned",
        text: ["Lock the demo flow first, then design only the screens it needs. And when the interface is made of yarn, design the motion from the start."],
      },
    ],
    link: { label: "See Thread on Devpost", href: "https://devpost.com/software/thread-4uvoqk" },
  },
];
