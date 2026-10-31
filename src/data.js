import eventPoster from "../New folder/Techalfa 1.0  .jpeg";
import aboutImage from "../New folder/about image.jpeg";
import techalfaLogo from "../New folder/Logo.png";
import techalfaCommunityLogo from "../New folder/Techalfa logo.png";
import dataCouncilLogo from "../New folder/Data Council.jpeg";
import pceLogo from "../New folder/PC.jpeg";
import wideSoftechLogo from "../New folder/Wide Softech.png";
import nitLogo from "../New folder/NIT CLG.jpeg";
import codeForSimplesLogo from "../New folder/CFS.png";
import raginiImage from "../New folder/Ragini Mam.jpeg";
import rajeevImage from "../New folder/Rajeev Tiwari.png";
import narayaniImage from "../New folder/Narayani Wadhai.jpeg";
import shivanshImage from "../New folder/Shivansh pandey.jpeg";
import lekhImage from "../New folder/lekh-tembhare.png";
import gallery01 from "../New folder/01.jpeg";
import gallery02 from "../New folder/02.jpeg";
import gallery03 from "../New folder/03.jpeg";
import gallery04 from "../New folder/04.jpeg";
import gallery05 from "../New folder/05.jpeg";
import gallery06 from "../New folder/06.jpeg";
import gallery07 from "../New folder/07.jpeg";
import gallery08 from "../New folder/08.jpeg";
import gallery09 from "../New folder/09.jpeg";
import gallery10 from "../New folder/10.jpeg";
import gallery11 from "../New folder/11.jpeg";
import gallery12 from "../New folder/12.jpeg";

export const brandLogo = techalfaLogo;
export const whyJoinLogo = techalfaCommunityLogo;
export const homeAboutImage = aboutImage;

export const pillars = [
  ["code", "Flagship Hackathons", "Hands-on Hackathons & Tech Fests", "Intensive 36-hour to 48-hour real-world product sprints, hardware hack sessions, project incubation tracks, and guidance from experienced practitioners.", ["High-stakes real problem statements", "Funding opportunities for winning MVPs"]],
  ["cpu", "Expertise Acceleration", "Skill Acceleration & Masterclasses", "Curated masterclasses covering LLMs and AI agents, Web3 protocol development, distributed backend architecture, and cloud-native DevOps.", ["Practical, project-based learning", "Code review from experienced practitioners"]],
  ["rocket", "Career Launchpad", "Career, Internships & Grants", "Explore startup opportunities, campus chapter leadership, and grants for student founders through the TechAlfa community.", ["Career and internship opportunities", "Campus leadership and mentorship"]],
];

export const events = [
  {
    id: "technova-26",
    title: "TECHNOVA '26 — CODE • AI • STARTUP • INNOVATE",
    category: "Tech Fest",
    badge: "₹25,000 Prize Pool",
    mode: "In person",
    date: "1 October",
    status: "past",
    image: eventPoster,
    description: "Are you ready to build, innovate and showcase your skills? Join TECHNOVA '26, a technology and innovation event presented by TechAlfa Technology & Innovation at Priyadarshini College of Engineering, Hingna, Nagpur.",
    registration: "Register now",
    details: {
      venue: "Priyadarshini College of Engineering, Hingna, Nagpur",
      time: "Not provided",
      description: "Are you ready to build, innovate and showcase your skills? Join TECHNOVA '26, a technology and innovation event presented by TechAlfa Technology & Innovation at Priyadarshini College of Engineering, Hingna, Nagpur.",
      challenges: [
        { name: "Chaos Engineering Challenge", description: "Test, build and stabilize systems.", fee: "₹399", teamSize: "1–3 members" },
        { name: "AI Agent Challenges", description: "Build intelligent solutions for real-world problems.", fee: "₹399", teamSize: "1–3 members" },
        { name: "Startup Pitch", description: "Pitch your idea and turn your dream into a venture.", fee: "₹299", teamSize: "1–2 members" },
      ],
      prizePool: "₹25,000/-",
      opportunities: [
        "1 Month Offline Internship for the Winner.",
        "1 Week Online Internship for All.",
        "Exciting Government Certifications.",
        "Startup Support & Industry Expert Guidance.",
      ],
      contacts: [
        ["Rajeev Tiwari", "+91 88300 79798"],
        ["Narayani Wadhai", "77095 27135"],
        ["Shivansh Pandey", "+91 92707 69368"],
        ["Yash Pawar", "8767196809"],
      ],
      sponsors: ["WIDE SOFTECH", "Data Council Nagpur"],
      presenter: "TECHALFA Technology & Innovation",
      registrationUrl: "https://forms.gle/8eDfDuMLbKtxPiuF7",
      instagramUrl: "https://www.instagram.com/techalfa_?stkn=ZmRjMGRuYWx1Ymti",
      closingMessage: "Don't just participate — CODE. BUILD. INNOVATE. Your next big opportunity could start here!",
      qrCodeOnPoster: true,
      photos: [
        gallery01, gallery02, gallery03, gallery04, gallery05, gallery06,
        gallery07, gallery08, gallery09, gallery10, gallery11, gallery12,
      ].map((src, index) => ({ src, alt: `TECHNOVA '26 event gallery photo ${String(index + 1).padStart(2, "0")}` })),
    },
  },
];

export const homeActivities = [
  ["book", "Technical Learning", "Strengthen technical knowledge through guided learning, workshops, and practical exploration."],
  ["lightbulb", "Projects & Innovation", "Build useful projects, experiment with ideas, and work through real-world problems."],
  ["calendar", "Events & Hackathons", "Take part in technical events, collaborative challenges, and hackathons."],
  ["users", "Community & Networking", "Connect with students, developers, mentors, colleges, and technology professionals."],
  ["brief", "Career Development", "Grow your skills, build a portfolio, and prepare for professional opportunities."],
  ["code", "Open Source & Collaboration", "Share knowledge and contribute together to meaningful projects."],
];

export const communityLeaders = [
  { position: "Founder", name: "Ragini Tiwari", image: raginiImage, initials: "RT" },
  { position: "President", name: "Rajeev Tiwari", image: rajeevImage, initials: "RT" },
];

export const communityPartners = [
  { name: "PCE", image: pceLogo },
  { name: "WideSoftech", image: wideSoftechLogo },
  { name: "Data Council", image: dataCouncilLogo },
  { name: "NIT", image: nitLogo },
  { name: "Code For Simples", image: codeForSimplesLogo },
];

export const teamMembers = [
  { position: "Founder", name: "Ragini Tiwari", image: raginiImage },
  { position: "President", name: "Rajeev Tiwari", image: rajeevImage },
  { position: "Vice President", name: "Mrs. Narayani Wadhai", image: narayaniImage },
  { position: "Secretary", name: "Shivansh Pandey", image: shivanshImage },
  { position: "Technical Team Head", name: "Lekh Tembhare", image: lekhImage },
];
