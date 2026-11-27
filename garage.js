import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { VEHICLES, studioEnvironment, studioLights, fitCar, paintCar, loadCar } from './vehicle3d.js?v=6';
import { ENGINES, coldStart, stopEngine, soundOn, setSound, preloadEngines } from './engine.js?v=4';

var EMAIL = 'awp6745@stern.nyu.edu';
var LINKEDIN = 'https://www.linkedin.com/in/adrien-pinilla-24b01630a/';
var RESUME = 'assets/Adrien-Pinilla-Resume.pdf';

/* ---------- Content ----------
   One car per section. hood: which panel lifts and how.
   - region: pull every separate panel of the matching meshes that sits fully inside this box (car is 4.5 units long, nose at +z)
   - nodes: or lift whole meshes whose names match
   - hinge: 'rear' lifts the front edge (a normal hood), 'front' lifts the back edge (the C8's engine hatch)
   - tray: fill the empty front trunk under the hood with a dark tray */
var CARS = [
  {
    id: 'experience', title: 'Experience', kicker: 'Chapter I', roman: 'I',
    year: 2022, make: 'Acura', model: 'NSX Type S', spec: '600 hp · 3.5L twin-turbo V6 hybrid · AWD', file: 'nsx',
    color: '#e0520f', // Thermal Orange Pearl
    hood: { meshes: /paint|carbon/i, region: { x: 0.9, y: 0.5, z: [0.8, 2.2] }, hinge: 'rear', angle: 0.95 },
    plate: 'EY · Fulton · Arête',
    stats: [['80 of 700+', 'EY selection'], ['3', 'Roles'], ['Adopted', 'Arête redesign'], ['On sale', 'Fulton slipper']],
    body:
      '<article class="blk"><div class="blk-head"><h3>EY</h3><span class="when">May – Aug 2026</span></div><p class="role">Future Bridge Program Participant · <em>80 of 700+ selected</em></p><dl class="par">' +
      '<div><dt>Challenge</dt><dd>Solve a strategy case for a coffee company in EY’s 12-week program on consulting and business strategy.</dd></div>' +
      '<div><dt>What I did</dt><dd>Structured the problem with my team and built our recommendation. Took part in workshops, case exercises and networking sessions with EY professionals.</dd></div>' +
      '<div class="res"><dt>Result</dt><dd>Presented our recommendations to EY professionals as one of ~80 participants chosen from 700+ applicants.</dd></div></dl></article>' +
      '<article class="blk"><div class="blk-head"><h3>Fulton</h3><span class="when">Jan – May 2026</span></div><p class="role">Brand Strategy Consultant · <em>NYU Stern client project</em></p><dl class="par">' +
      '<div><dt>Challenge</dt><dd>Fulton, an insole brand expanding into slippers, needed a clearer picture of its core customer and how to stand apart.</dd></div>' +
      '<div><dt>What I did</dt><dd>On a team of 4, ran a few dozen consumer interviews on brand perception and needs, then built an ideal-customer persona and positioning around it.</dd></div>' +
      '<div class="res"><dt>Result</dt><dd>Recommended targeting that persona and launching an outdoor slipper to compete with Birkenstock. Fulton’s outdoor slipper is now on sale.</dd></div></dl></article>' +
      '<article class="blk"><div class="blk-head"><h3>Arête</h3><span class="when">Sept – Nov 2024</span></div><p class="role">User Interface Intern · <em>Design adopted</em></p><dl class="par">' +
      '<div><dt>Challenge</dt><dd>Arête, a marketplace for emerging fashion designers, needed shoppers to find and browse products more easily.</dd></div>' +
      '<div><dt>What I did</dt><dd>On a small team, mapped usability gaps in navigation and product discovery, then designed a new homepage and interface as interactive Figma prototypes.</dd></div>' +
      '<div class="res"><dt>Result</dt><dd>Arête adopted our homepage and UI redesign.</dd></div></dl></article>'
  },
  {
    id: 'education', title: 'Education', kicker: 'Chapter II', roman: 'II',
    year: 2013, make: 'Mercedes-Benz', model: 'SLS AMG GT', spec: '583 hp · 6.2L naturally aspirated V8 · RWD', file: 'sls',
    color: '#a7abb0',
    hood: { nodes: /SK_Hood/, hinge: 'rear', angle: 0.9 },
    plate: 'NYU Stern · Wagner',
    stats: [['3.68', 'GPA / 4.00'], ['#1 of 120+', 'Beta Alpha Psi rush'], ['2', 'Majors'], ['Dec 2027', 'Graduation']],
    body:
      '<article class="blk"><div class="blk-head"><h3>New York University</h3><span class="when">Expected Dec 2027</span></div>' +
      '<ul class="bul"><li><b>B.S. in Business, Technology &amp; Entrepreneurship</b>, Stern School of Business</li><li><b>B.A. in Public Policy</b> (double major), Wagner School of Public Service</li><li>Cumulative GPA <b>3.68 / 4.00</b></li></ul>' +
      '<ul class="chips"><li>Strategic Management</li><li>Finance</li><li>Financial Accounting</li><li>Personal Finance</li><li>Decision Models &amp; Analytics</li><li>Statistics</li><li>Economics</li><li>Management &amp; Organizations</li><li>Computer Programming</li><li>Public Policy</li></ul></article>' +
      '<article class="blk"><div class="blk-head"><h3>Beta Alpha Psi</h3><span class="when">Dec 2025 – Present</span></div><p class="role">Business Honor Society, Mu Chapter · Platinum Member · Community Service Chair</p>' +
      '<ul class="bul"><li><b>Ranked #1 of 120+ candidates</b> in a competitive rush and named Candidate of the Semester</li><li>Organize community service events and partner with outside organizations, opening volunteer opportunities to <b>~115 members</b> this semester</li><li>Weekly professional development: technical training, case prep and industry speakers</li></ul></article>' +
      '<article class="blk"><div class="blk-head"><h3>Chaminade High School</h3><span class="when">Mineola, NY · 2024</span></div><ul class="bul"><li><b>4.0 unweighted GPA</b>, four-year Honor Roll</li><li>Excellence of Character Award</li></ul></article>'
  },
  {
    id: 'projects', title: 'Projects', kicker: 'Chapter III', roman: 'III',
    year: 2020, make: 'Chevrolet', model: 'Corvette C8 Stingray', spec: '495 hp · 6.2L V8 · mid-engine RWD', file: 'c8',
    color: '#0b57c2',
    hood: { meshes: /paint|window|carbon/i, region: { x: 0.85, y: 0.8, z: [-2.25, -0.5] }, hinge: 'front', angle: 0.85 },
    plate: 'Collectibles · Astoria',
    stats: [['$30K+', 'Revenue since 2020'], ['450+', 'Customers'], ['4.8★+', 'Seller rating'], ['2.5–5%', 'Astoria cap rates']],
    body:
      '<article class="blk"><div class="blk-head"><h3>Online Collectibles Business</h3><span class="when">2020 – Present</span></div><p class="role">Founder &amp; Operator</p>' +
      '<ul class="bul"><li>Built an online resale business for Pokémon trading cards and Funko figures, selling on <b>eBay, TCGplayer and Mercari</b></li><li>Handle pricing, inventory, fulfillment and customer service end to end, using demand and pricing trends to decide what to buy</li></ul>' +
      '<div class="figs"><div><b>$30K+</b><span>Revenue</span></div><div><b>450+</b><span>Customers</span></div><div><b>4.8★+</b><span>Rating</span></div></div></article>' +
      '<article class="blk"><div class="blk-head"><h3>Astoria Real Estate Analysis</h3><span class="when">May – Jul 2026</span></div><p class="role">Independent multifamily acquisition &amp; valuation study</p>' +
      '<ul class="bul"><li>Screened a few dozen multifamily and mixed-use properties (under 6 units) in Astoria, Queens</li><li>Modeled NOI, cap rates, leverage, debt service and cash-on-cash returns under different income, expense and financing assumptions</li><li>Finding: a market split between rent-stabilized and free-market units, with tight cap rates</li></ul>' +
      '<div class="figs"><div><b>$1.8M–$4M</b><span>Price range</span></div><div><b>2.5–5%</b><span>Cap rates</span></div></div></article>' +
      '<div class="blk"><h3>Next up</h3><p>Studying short-term rental markets, with plans to launch an Airbnb arbitrage venture.</p></div>'
  },
  {
    id: 'skills', title: 'Skills', kicker: 'Chapter IV', roman: 'IV',
    year: 2016, make: 'Ferrari', model: '488 GTB', spec: '661 hp · 3.9L twin-turbo V8 · RWD', file: '488',
    color: '#b0101a',
    hood: { meshes: /paint|carbon/i, region: { x: 0.85, y: 0.6, z: [0.6, 2.2] }, hinge: 'rear', angle: 0.95 },
    plate: 'Finance · Strategy · Design',
    stats: [['Excel', 'Bloomberg · Minitab'], ['Figma', 'UI prototyping'], ['Interviews', 'Personas · positioning'], ['Python · SQL', 'Basics']],
    body:
      '<div class="blk"><h3>Finance &amp; Analysis</h3><p>Valuing assets and stress-testing assumptions.</p><ul class="chips"><li>Excel</li><li>Bloomberg Terminal</li><li>Minitab</li><li>NOI &amp; cap rates</li><li>Cash-on-cash returns</li><li>Debt service</li><li>Scenario analysis</li></ul></div>' +
      '<div class="blk"><h3>Strategy &amp; Research</h3><p>Turning customer insight into a recommendation.</p><ul class="chips"><li>Consumer interviews</li><li>Customer personas</li><li>Brand positioning</li><li>Case structuring</li><li>Stakeholder presentations</li></ul></div>' +
      '<div class="blk"><h3>Design &amp; Operations</h3><p>Building products and running a business.</p><ul class="chips"><li>Figma</li><li>UI prototyping</li><li>Pricing</li><li>Inventory</li><li>Fulfillment</li><li>Customer relationships</li></ul></div>' +
      '<div class="blk"><p><b style="color:var(--ivory);font-weight:500">Also:</b> Microsoft Office &amp; PowerPoint · Python &amp; SQL (basic) · PC building and GPU maintenance · Spanish (elementary)</p></div>'
  }
];
var ABOUT = {
  id: 'about', title: 'About', kicker: 'Driver profile', sub: 'NYU Stern ’27 · New York', c: '#e0a85e',
  stats: [['2020', 'Started my first business'], ['6', 'Fields I’m targeting']],
  body: '<div class="blk"><div class="about-top"><img src="assets/headshot.jpg" alt="Portrait of Adrien Pinilla"><p style="margin:0">NYU Stern junior studying Business, Technology &amp; Entrepreneurship, with a second major in Public Policy at NYU Wagner.</p></div>' +
    '<p>In 2020 I started an online collectibles business, and I’ve run it ever since. It taught me early how pricing, inventory and customer trust actually work.</p>' +
    '<p>I’ve taken that approach into consulting and strategy work with EY, Fulton and Arête: talk to the customer, test the numbers, and land on a clear recommendation. Outside class, I manage my own investment portfolio and study short-term rental markets.</p>' +
    '<blockquote class="quote">“A jack of all trades is a master of none, but oftentimes better than a master of one.”<cite>The full version of the saying</cite></blockquote></div>' +
    '<div class="blk"><h3>What I’m looking for</h3><p>Internships and opportunities in wealth management, consulting, finance, hospitality, product management and marketing. It’s a wide list on purpose: each one comes down to the same work I already do, which is understanding the customer, testing the numbers and making a clear call.</p><div class="cta"><a class="btn primary" href="mailto:' + EMAIL + '">Email me</a><a class="btn" href="' + RESUME + '" target="_blank" rel="noopener">Résumé (PDF)</a><a class="btn" href="' + LINKEDIN + '" target="_blank" rel="noopener">LinkedIn ↗</a></div></div>'
};
var CONTACT = {
  id: 'contact', title: 'Contact', kicker: 'Pit lane', sub: 'Say hello', c: '#e0a85e', stats: [],
  body: '<div class="blk"><p>I’m open to internships and opportunities in wealth management, consulting, finance, hospitality, product management and marketing, and always happy to connect with people in those fields.</p>' +
    '<div class="cta"><a class="btn primary" href="mailto:' + EMAIL + '">' + EMAIL + '</a><a class="btn" href="' + RESUME + '" target="_blank" rel="noopener">Résumé (PDF)</a><a class="btn" href="' + LINKEDIN + '" target="_blank" rel="noopener">LinkedIn ↗</a></div></div>'
};

// Upstairs, older music lives on cassettes: [song, year, note, Apple Music track ID]
var TAPES = [
  { title: 'Queen', era: '1974–84', tape: '#c8102e', tracks: [
    ['Killer Queen', '1974', '', 6781078353], ['Bohemian Rhapsody', '1975', '', 6781080934], ['You’re My Best Friend', '1975', '', 6781080939],
    ['Somebody to Love', '1976', '', 6781024333], ['Don’t Stop Me Now', '1978', '', 6781080941], ['Crazy Little Thing Called Love', '1979', '', 6781076401],
    ['Another One Bites the Dust', '1980', '', 6781076397], ['Under Pressure', '1981 · with David Bowie', '', 6781024200], ['Radio Ga Ga', '1984', '', 6781081105],
    ['I Want to Break Free', '1984', '', 6781461224]
  ]},
  { title: 'Billy Joel', era: '1973–89', tape: '#2f7bff', tracks: [
    ['Piano Man', '1973', '', 401938493], ['My Life', '1978', '', 1461892745], ['Just the Way You Are', '1977', '', 1461892446],
    ['Vienna', '1977', '', 158618071], ['Movin’ Out (Anthony’s Song)', '1977', '', 158816067], ['Only the Good Die Young', '1977', '', 1461892737],
    ['It’s Still Rock and Roll to Me', '1980', '', 158816095], ['Uptown Girl', '1983', '', 158816148], ['The Longest Time', '1983', '', 158816152],
    ['We Didn’t Start the Fire', '1989', '', 158816462]
  ]},
  { title: 'Synth ’80s', era: '1984–86', tape: '#b84fd0', tracks: [
    ['Forever Young', 'Alphaville · 1984', '', 1447700503], ['You’re My Heart, You’re My Soul', 'Modern Talking · 1984', '', 348891988],
    ['Big in Japan', 'Alphaville · 1984', '', 1447700290], ['Cheri Cheri Lady', 'Modern Talking · 1985', '', 348891989],
    ['Sounds Like a Melody', 'Alphaville · 1984', '', 73254912], ['You Can Win If You Want', 'Modern Talking · 1985', '', 255997918],
    ['Dance With Me', 'Alphaville · 1986', '', 73254975], ['Brother Louie', 'Modern Talking · 1986', '', 348891991],
    ['Atlantis Is Calling (S.O.S. for Love)', 'Modern Talking · 1986', '', 253891751], ['Geronimo’s Cadillac', 'Modern Talking · 1986', '', 348891992]
  ]},
  { title: 'The Strokes', era: '2001–20', tape: '#e0a85e', tracks: [
    ['Is This It', '2001', '', 266376961], ['Someday', '2001', '', 266376993], ['Last Nite', '2001', '', 266377010],
    ['Hard to Explain', '2001', '', 266377055], ['Reptilia', '2003', '', 302987569], ['You Only Live Once', '2006', '', 616297972],
    ['Under Cover of Darkness', '2011', '', 581797965], ['The Adults Are Talking', '2020', '', 1498121711]
  ]}
];
// The shelf, and what I do off the clock: [title, line, icon]
var SHELF = [
  ['LEGO', 'Star Wars, Town and Pirates. Favorite set: the Republic Dropship with AT-OT Walker.', 'brick'],
  ['Coins', 'American coins, and the US history behind each one.', 'coin'],
  ['Vinyl', 'Whatever I’m listening to ends up on a record. The crate’s right up there.', 'record'],
  ['Pokémon', 'Where my collectibles business started, in 2020.', 'cards'],
  ['Comics', 'Venom and Carnage, and the rest of the Spider-Man universe.', 'comic'],
  ['Funko Pops & figures', 'Marvel, Dragon Ball Z, and musicians.', 'figure']
];
var PINS = [
  ['Sports cars', 'Favorite: the Acura NSX, first in the garage downstairs.'],
  ['Hiking', 'Getting out of the city whenever I can.'],
  ['Fashion & hospitality', 'Two industries I follow closely, and part of why Arête and hospitality are on my list.'],
  ['Building PCs', 'Built my own, and built and sold a few to friends.'],
  ['Crypto mining', 'Mined Ethereum on rigs I built, up until 2022.'],
  ['Trading stocks', 'I trade and manage my own investment portfolio.'],
  ['Product management', 'Figuring out what people actually need, and what to build next.'],
  ['Marketing', 'How brands find their people and tell their story.']
];
// Newer music is on vinyl, in the crate upstairs.
// [album, artist, sleeve colour, label text, track the needle drops on, Apple Music album ID, year, cover art, plays downstairs too]
var ART = 'https://is1-ssl.mzstatic.com/image/thumb/Music';
var ALBUMS = [
  ['My Beautiful Dark Twisted Fantasy', 'Kanye West', '#c4161c', 'MBDTF', 1443160563, 1443160553, 2010, ART + '124/v4/d1/74/da/d174dacf-5782-dfe2-19f7-ce037dcd0237/00602527584935.rgb.jpg/300x300bb.jpg', true],
  ['Graduation', 'Kanye West', '#b34fc0', 'Graduation', 1442846328, 1442845779, 2007, ART + '128/v4/39/25/2d/39252d65-2d50-b991-0962-f7a98a761271/00602517483507.rgb.jpg/300x300bb.jpg', true],
  ['GUTS', 'Olivia Rodrigo', '#6b4fa0', 'GUTS', 1694768031, 1694767605, 2023, ART + '116/v4/9e/0d/17/9e0d17e0-c068-fbd9-fd85-610cc87c86aa/23UMGIM71511.rgb.jpg/300x300bb.jpg'],
  ['SOUR', 'Olivia Rodrigo', '#8e5fb8', 'SOUR', 1560735480, 1560734944, 2021, ART + '115/v4/02/ed/8c/02ed8cab-c089-2fdd-7ce6-ab334a9a4e19/21UMGIM26093.rgb.jpg/300x300bb.jpg'],
  ['Short n’ Sweet', 'Sabrina Carpenter', '#8ab6d6', 'Short n’ Sweet', 1752214923, 1752214909, 2024, ART + '221/v4/a1/1c/ca/a11ccab6-7d4c-e041-d028-998bcebeb709/24UMGIM61704.rgb.jpg/300x300bb.jpg'],
  ['So Close to What', 'Tate McRae', '#b5532e', 'So Close to What', 1801831574, 1801831565, 2025, ART + '211/v4/e0/e2/fd/e0e2fdd8-e166-35a9-c23d-d9d1eab36943/196872983029.jpg/300x300bb.jpg'],
  ['Think Later', 'Tate McRae', '#9c9486', 'Think Later', 1719661252, 1719660855, 2023, ART + '116/v4/21/4a/c2/214ac20c-a66c-84a1-e357-f7e60b1932ca/196871542661.jpg/300x300bb.jpg'],
  ['Hit Me Hard and Soft', 'Billie Eilish', '#2b4c6f', 'HMHAS', 1739659142, 1739659134, 2024, ART + '211/v4/92/9f/69/929f69f1-9977-3a44-d674-11f70c852d1b/24UMGIM36186.rgb.jpg/300x300bb.jpg'],
  ['Happier Than Ever', 'Billie Eilish', '#c9b48a', 'Happier Than Ever', 1564530537, 1564530526, 2021, ART + '125/v4/02/b7/6d/02b76dd3-4006-bc65-9f33-33b70a95222a/21UMGIM36684.rgb.jpg/300x300bb.jpg', true],
  ['Born to Die', 'Lana Del Rey', '#3a5a7a', 'Born to Die', 1779781782, 1779781213, 2012, ART + '211/v4/59/10/66/591066ea-3c85-3dfe-ef82-ffdbbcdfc8b9/12UMGIM00033.rgb.jpg/300x300bb.jpg'],
  ['Charm', 'Clairo', '#8f9057', 'Charm', 1742301419, 1742301413, 2024, ART + '211/v4/f7/8c/19/f78c1951-ced5-fea6-251b-50914d96fd62/00196922948305_Cover.jpg/300x300bb.jpg', true],
  ['Bewitched', 'Laufey', '#7d93bd', 'Bewitched', 1690609217, 1690607869, 2023, ART + '126/v4/1f/de/6c/1fde6cb4-9703-c214-cdc6-8ecf7d0f0aa0/197189040030.jpg/300x300bb.jpg', true],
  ['This Is How Tomorrow Moves', 'beabadoobee', '#c7a46b', 'Tomorrow Moves', 1742000316, 1741999882, 2024, ART + '221/v4/78/fa/f7/78faf7a9-97c0-5aa7-df1e-547da9703178/196922946356_Cover.jpg/300x300bb.jpg'],
  ['What Makes a Girl a Girl', 'Esha Tewari', '#b88f9e', 'What Makes a Girl', 6797966902, 6797966776, 2026, ART + '221/v4/cf/19/3f/cf193f04-996a-6109-199c-a360ae9cd1e1/885288152708.jpg/300x300bb.jpg']
];
// Background music downstairs: every song on the records marked above, plus the mix below (Apple Music previews, clean versions),
// shuffled so the same artist never plays twice in a row
var MIX = [
  ['Olivia Rodrigo', [1560735480, 1560735847, 1582277652, 1694768031, 1736995097, 1736995117, 1582277647, 1736995329, 1582277654]],
  ['Sabrina Carpenter', [1752214923, 1752214912, 1750307079, 1677892279, 1677892019, 1819377511, 1752214913, 1795513256, 1862550595]],
  ['Lana Del Rey', [1440810857, 1440857081, 1440811817, 1440818520, 1440810176, 1688315813, 1442879917, 1485263994, 1779781781]],
  ['Billie Eilish', [1739659142, 1739659144, 1739659141, 1450695739, 1498138563, 1689239800, 1487502476, 1450695872, 1369380479, 1533268537, 1440899127]],
  ['Tate McRae', [1779319634, 1801831912, 1719661252, 1719661263, 1625725380, 1801831918, 1810796703, 1719661254, 1801831569, 1853104436]], // Sports car and It's ok I'm ok first
  ['beabadoobee', [1667888656, 1435258133, 1631390129, 1608070086, 1563797411, 1742000316, 1608069945, 1742000587]],
  ['Queen', [6781080941, 6781080934, 6781076397, 6781024200, 6781024333, 6781078353, 6781461224, 6781076401, 6781080939, 6781081105]],
  ['The Strokes', [302987569, 266377010, 266376993, 1498121711, 266377055, 616297972, 266376961, 581797965]],
  ['Esha Tewari', [1794054914, 1799621033, 1794055185, 1886477926, 1798877020, 6797966902, 1886477944, 1799621113]],
  ['Billy Joel', [401938493, 158816148, 158816462, 158618071, 1461892745, 1461892737, 158816067, 158816095, 158816152, 1461892446]],
  ['Alphaville', [1447700503, 1447700290, 73254912, 73254975]],
  ['Modern Talking', [348891988, 348891989, 348891991, 255997918, 253891751, 348891992]]
];

/* ---------- Renderer, studio and turntable ---------- */
var $ = function (id) { return document.getElementById(id); };
var body = document.body, panel = $('panel'), canvas = $('gl');
var phone = matchMedia('(max-width: 760px)');
var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

var renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { location.replace('classic.html'); throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, phone.matches ? 1.5 : 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.3;

var scene = new THREE.Scene();
scene.background = new THREE.Color(0x050506);
scene.fog = new THREE.Fog(0x050506, 13, 30);
var camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
var DISC = 0.08; // turntable surface height

// The light studio, key and fill are shared with Garage Tycoon (vehicle3d.js)
scene.environment = studioEnvironment(renderer);
var key = studioLights(scene);

function radial(inner, outer) {
  var c = document.createElement('canvas'); c.width = c.height = 256;
  var g = c.getContext('2d'), grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, inner); grd.addColorStop(1, outer);
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Floor ring around an open turntable, so the car's reflection can show through the glossy disc
var floor = new THREE.Mesh(new THREE.RingGeometry(3.62, 40, 128), new THREE.MeshStandardMaterial({ color: 0x0d0d0f, roughness: 0.62, metalness: 0.2 }));
floor.rotation.x = -Math.PI / 2;
scene.add(floor);
var pool = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshBasicMaterial({ map: radial('rgba(255,236,210,0.3)', 'rgba(255,236,210,0)'), transparent: true, depthWrite: false }));
pool.rotation.x = -Math.PI / 2; pool.position.y = 0.002;
scene.add(pool);
var rim = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.62, DISC, 128, 1, true), new THREE.MeshStandardMaterial({ color: 0x1a1a1d, roughness: 0.3, metalness: 0.8 }));
rim.position.y = DISC / 2;
scene.add(rim);
var top = new THREE.Mesh(new THREE.CircleGeometry(3.6, 128), new THREE.MeshPhysicalMaterial({ color: 0x0b0b0d, roughness: 0.22, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: 0.88 }));
top.rotation.x = -Math.PI / 2; top.position.y = DISC; top.renderOrder = 2;
scene.add(top);
var halo = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.012, 8, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.7, 0.9) }));
halo.rotation.x = Math.PI / 2; halo.position.y = DISC;
scene.add(halo);

// Back wall: vertical light slats fading into fog, and the ceiling strips you see reflected in the paint
var slatMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.5, 0.45) });
for (var a = -1.1; a <= 1.11; a += 0.2) {
  var s = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.2, 0.05), slatMat);
  s.position.set(Math.sin(a) * 13, 1.9, -Math.cos(a) * 13);
  scene.add(s);
}
var wall = new THREE.Mesh(new THREE.CylinderGeometry(13.4, 13.4, 9, 64, 1, true, Math.PI * 0.62, Math.PI * 0.76), new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.9, side: THREE.BackSide }));
wall.position.y = 4.5;
scene.add(wall);

var turntable = new THREE.Group();
scene.add(turntable);
var shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: radial('rgba(0,0,0,0.92)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; shadow.position.y = DISC + 0.003; shadow.renderOrder = 3;
shadow.scale.set(2.8, 5.6, 1);
turntable.add(shadow);
// Soft pools of light on the floor ahead of the headlights and behind the tail lights, faded in with the lamps
// (painted on, not real lights: a light would leave a glare spot on the glossy turntable)
function lampPool(color) {
  var m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: radial(color, 'rgba(0,0,0,0)'), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.rotation.x = -Math.PI / 2; m.position.y = DISC + 0.004; m.renderOrder = 4; m.visible = false;
  turntable.add(m);
  return m;
}
var headPool = lampPool('rgba(235,240,255,1)'), tailPool = lampPool('rgba(255,40,20,1)');

var composer = null;
if (!phone.matches) {
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), 0.32, 0.55, 0.9));
  composer.addPass(new OutputPass());
}

/* ---------- The driver: a collectible figure on a plinth, linked to the driver profile ---------- */
function makeDriver() {
  var fig = new THREE.Group(), body3 = new THREE.Group();
  var suit = new THREE.MeshPhysicalMaterial({ color: 0x151517, roughness: 0.62, sheen: 1, sheenColor: 0x45454c, sheenRoughness: 0.45 });
  var panel = new THREE.MeshPhysicalMaterial({ color: 0x5a5d63, roughness: 0.55, sheen: 0.8, sheenColor: 0x9a9aa0, sheenRoughness: 0.5 });
  var gold = new THREE.MeshStandardMaterial({ color: 0xd8ae55, metalness: 1, roughness: 0.26 });
  var shell = new THREE.MeshPhysicalMaterial({ color: 0x0d0d0f, roughness: 0.22, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.04 });
  var visor = new THREE.MeshPhysicalMaterial({ color: 0xe0b050, metalness: 1, roughness: 0.08, iridescence: 0.5, iridescenceIOR: 1.6, emissive: 0x4a3008, emissiveIntensity: 0.6 });
  var rubber = new THREE.MeshStandardMaterial({ color: 0x0a0a0b, roughness: 0.8 });
  function part(geo, mat, p, r, sc, parent) {
    var m = new THREE.Mesh(geo, mat);
    m.position.set(p[0], p[1], p[2]);
    if (r) m.rotation.set(r[0], r[1], r[2]);
    if (sc) m.scale.set(sc[0], sc[1], sc[2]);
    (parent || body3).add(m);
    return m;
  }
  [-1, 1].forEach(function (sd) {
    // Boots, legs with a gray side panel and a gold stripe
    part(new THREE.CapsuleGeometry(0.07, 0.12, 6, 16), rubber, [sd * 0.105, 0.075, 0.035], [Math.PI / 2, 0, 0]);
    part(new THREE.CapsuleGeometry(0.082, 0.34, 6, 18), suit, [sd * 0.105, 0.36, 0]);
    part(new THREE.CapsuleGeometry(0.03, 0.34, 4, 10), panel, [sd * 0.168, 0.37, 0], null, [0.6, 1, 1.1]);
    part(new THREE.BoxGeometry(0.012, 0.4, 0.03), gold, [sd * 0.188, 0.37, 0]);
    // Gray side panels down the torso
    part(new THREE.CapsuleGeometry(0.035, 0.3, 4, 10), panel, [sd * 0.178, 0.78, 0], [0, 0, sd * -0.04], [0.7, 1, 1.4]);
    // Shoulders, arms with gold cuffs, gray gloves
    part(new THREE.SphereGeometry(0.078, 18, 14), panel, [sd * 0.215, 0.955, 0]);
    part(new THREE.CapsuleGeometry(0.06, 0.2, 6, 16), suit, [sd * 0.262, 0.83, 0], [0, 0, sd * 0.28]);
    part(new THREE.CapsuleGeometry(0.054, 0.18, 6, 16), suit, [sd * 0.31, 0.63, 0.04], [-0.3, 0, sd * 0.12]);
    part(new THREE.TorusGeometry(0.055, 0.012, 8, 24), gold, [sd * 0.322, 0.535, 0.075], [Math.PI / 2 - 0.3, 0, 0]);
    part(new THREE.SphereGeometry(0.06, 16, 12), panel, [sd * 0.326, 0.49, 0.09], null, [0.9, 1.1, 0.9]);
    part(new THREE.BoxGeometry(0.014, 0.36, 0.05), gold, [sd * 0.205, 0.79, 0], [0, 0, 0]);
  });
  // Torso: a lathe turned profile, flattened front to back
  var prof = [[0, 0.56], [0.17, 0.57], [0.19, 0.64], [0.18, 0.76], [0.2, 0.9], [0.205, 0.97], [0.15, 1.02], [0.06, 1.05], [0, 1.05]]
    .map(function (p) { return new THREE.Vector2(p[0], p[1]); });
  part(new THREE.LatheGeometry(prof, 40), suit, [0, 0, 0], null, [1, 1, 0.72]);
  part(new THREE.TorusGeometry(0.183, 0.022, 10, 48), panel, [0, 0.6, 0], [Math.PI / 2, 0, 0], [1, 0.72, 1]);
  part(new THREE.BoxGeometry(0.07, 0.045, 0.02), gold, [0, 0.6, 0.135]);
  part(new THREE.TorusGeometry(0.075, 0.018, 10, 32), gold, [0, 1.04, 0], [Math.PI / 2, 0, 0]);
  // Gray chest yoke and a gold zip line
  part(new THREE.SphereGeometry(0.19, 32, 16, 0, Math.PI * 2, 0, 0.9), panel, [0, 0.83, 0], null, [1.04, 1, 0.74]);
  part(new THREE.BoxGeometry(0.012, 0.36, 0.012), gold, [0, 0.8, 0.146]);
  // Race number on the chest: AP 27
  var cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
  var g2 = cv.getContext('2d');
  g2.fillStyle = '#d8ae55'; g2.font = '700 96px "Barlow Condensed", "Arial Narrow", sans-serif'; g2.textAlign = 'center';
  g2.fillText('27', 128, 100);
  var num = new THREE.CanvasTexture(cv); num.colorSpace = THREE.SRGBColorSpace;
  part(new THREE.PlaneGeometry(0.11, 0.055), new THREE.MeshStandardMaterial({ map: num, transparent: true, metalness: 0.6, roughness: 0.3 }), [0.085, 0.86, 0.142], [0, 0.25, 0]);
  // Helmet: gloss black shell, smoked gold visor, twin gold stripes over the top
  var head = new THREE.Group();
  head.position.set(0, 1.2, 0);
  body3.add(head);
  part(new THREE.CylinderGeometry(0.06, 0.07, 0.08, 20), panel, [0, -0.13, 0], null, null, head);
  part(new THREE.SphereGeometry(0.17, 40, 28), shell, [0, 0, 0], null, [1, 1.02, 1.1], head);
  part(new THREE.SphereGeometry(0.173, 40, 20, Math.PI / 2 - 0.85, 1.7, 1.25, 0.55), visor, [0, 0, 0], null, [1, 1.02, 1.1], head);
  [-0.035, 0.035].forEach(function (x) {
    part(new THREE.TorusGeometry(0.172, 0.009, 8, 40, Math.PI), gold, [x, 0, 0], [0, Math.PI / 2, 0], [1, 1.02, 1.1], head);
  });
  // Plinth with a gold ring
  var base = new THREE.Group();
  part(new THREE.CylinderGeometry(0.36, 0.4, 0.14, 48), new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.6 }), [0, 0.07, 0], null, null, base);
  part(new THREE.TorusGeometry(0.36, 0.008, 8, 64), gold, [0, 0.14, 0], [Math.PI / 2, 0, 0], null, base);
  var blob = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: radial('rgba(0,0,0,0.85)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.004;
  base.add(blob);
  body3.position.y = 0.14;
  fig.add(base, body3);
  // A small spotlight on the figure so it reads against the dark floor
  var spot = new THREE.SpotLight(0xffe2b8, 9, 6, 0.5, 0.6, 1.5);
  spot.position.set(0.6, 3.2, 1.2);
  spot.target = body3;
  fig.add(spot);
  fig.scale.setScalar(1.15);
  fig.userData = { head: head, body: body3 };
  return fig;
}
var driver = makeDriver();
scene.add(driver);
// Stand the figure behind the turntable, off to the right of the car, facing the viewer
function placeDriver() {
  var v = homeView(), az = Math.atan2(v.pos.x, v.pos.z) + (phone.matches ? 2.85 : 2.62), r = 4.5;
  driver.position.set(Math.sin(az) * r, 0, Math.cos(az) * r);
  driver.rotation.y = Math.atan2(v.pos.x - driver.position.x, v.pos.z - driver.position.z) + 0.25;
  if (body.classList.contains('profile')) { var pv = profileView(); driver.rotation.y = Math.atan2(pv.pos.x - driver.position.x, pv.pos.z - driver.position.z) - 0.12; }
  driver.userData.az = az;
  if (rexy) placeRexy();
}

/* ---------- More of the collection: cars parked around the studio, and the driver's own race car ----------
   Each chapter has its own cars in the dim background, from the same models Garage Tycoon uses (vehicle3d.js).
   A chapter's cars load the first time it opens (so the page only downloads what's shown) and stay for next time.
   ROWS[chapter] = [[model, paint], ...] fills SLOTS in order: [angle around the room (0 = +z), heading tweak]
   Every car in the garage wears its own colour, the four on the turntable included; '|matte' and '|pearl' set the finish (chrome only mirrors the dark studio) */
var ROWS = [
  [['huracan', '#f2c230'], ['c911', '#d6d1c4'], ['m570s', '#5a2d91'], ['gtr', '#1e1f22|matte']],            // NSX: Giallo, Chalk, Ultraviolet, Satin Black
  [['vantage', '#1f4d36'], ['amggt', '#f3efe6|pearl'], ['i8', '#c98f7a'], ['roma', '#5c1424']],     // SLS: Racing Green, Pearl White, Rose Gold, Bordeaux
  [['z06', '#6e7174|matte'], ['mustang', '#1b2a4a'], ['fordgt', '#8ec5e6'], ['viper', '#e0457b']],         // C8: Nardo Grey Matte, Navy, Gulf Blue, Flamingo Pink
  [['revuelto', '#00a6d6'], ['sf90', '#8c6239'], ['artura', '#0f6f74'], ['lfa', '#c9a24a|pearl']] // 488: Miami Blue, Bronze, Petrol Teal, Gold Pearl
];
var SLOTS = phone.matches ? [[4.05, 0.5], [4.5, 0.45]] : [[4.0, 0.55], [4.38, 0.5], [4.76, 0.45], [5.14, 0.4]];
var ROW_R = 10.4;
var parkPool = radial('rgba(255,226,180,0.13)', 'rgba(255,226,180,0)');
function parkCar(file, color) {
  return loadCar(file).then(function (g) {
    var model = new THREE.Group(), fit = g.scene;
    model.add(fit);
    fitCar(fit, model, VEHICLES[file].precise);
    paintCar(fit, VEHICLES[file], color);
    var spot = new THREE.Group();
    var lit = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 7.5), new THREE.MeshBasicMaterial({ map: parkPool, transparent: true, depthWrite: false }));
    lit.rotation.x = -Math.PI / 2; lit.position.y = 0.003;
    var sh = shadow.clone(); sh.position.y = 0.005;
    spot.add(lit, sh, model);
    scene.add(spot);
    return spot;
  });
}
var rows = {}, rowShown = -1;
function parkRow(i) {
  rowShown = i;
  Object.keys(rows).forEach(function (k) { rows[k].forEach(function (spot) { spot.visible = +k === i; }); });
  if (rows[i]) return;
  rows[i] = [];
  // One at a time, so the chapter's own car keeps the bandwidth; a car that arrives after you've moved on stays hidden
  ROWS[i].slice(0, SLOTS.length).reduce(function (chain, r, n) {
    return chain.then(function () {
      return parkCar(r[0], r[1]).then(function (spot) {
        var a = SLOTS[n][0];
        spot.position.set(Math.sin(a) * ROW_R, 0, Math.cos(a) * ROW_R);
        spot.rotation.y = a + Math.PI + SLOTS[n][1]; // nose toward the turntable, turned a little for a three-quarter view
        spot.visible = rowShown === i;
        rows[i].push(spot);
      }).catch(function () {});
    });
  }, Promise.resolve());
}
// Rexy, the driver's race car, parks just behind the figure
var rexy = null, rexyLoading = null;
function placeRexy() {
  var az = driver.userData.az + (phone.matches ? 0.28 : 0.3), r = 7.3;
  rexy.position.set(Math.sin(az) * r, 0, Math.cos(az) * r);
  rexy.rotation.y = az + Math.PI + 0.45; // nose angled out toward the viewer's right, so its tail stays clear of the parked row
}
function loadRexy() {
  if (!rexyLoading) rexyLoading = parkCar('rexy', '#ffffff').then(function (spot) { rexy = spot; placeRexy(); return spot; });
  return rexyLoading;
}

/* ---------- Cars ---------- */
var cache = {};
// Each turntable car's lamp materials: switched off at rest, lit when the engine starts
var LAMPS = { nsx: /LightEmissiveA|RED_Glass/, sls: /^SLSLights$/, c8: /LightEmissiveA/, '488': /^(LBucket|Red_Glass)$/ };
// Lamp lenses textured white front and back on some models, so the tail lights read red even when off
var LENSES = { nsx: /LightA_Material$/, c8: /LightA_Material$/ };
// Red behind the rear axle, both the lens colour and its glow (toCar maps the mesh into the car's own frame, nose toward +z)
function tintTails(m, toCar) {
  m.userData.tailTint = true;
  m.onBeforeCompile = function (sh) {
    sh.uniforms.lampToCar = { value: toCar };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform mat4 lampToCar;\nvarying float vCarZ;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCarZ = (lampToCar * vec4(transformed, 1.0)).z;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vCarZ;')
      .replace('#include <map_fragment>', '#include <map_fragment>\nif (vCarZ < -1.1) diffuseColor.rgb *= vec3(0.85, 0.07, 0.05);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (vCarZ < -1.1) totalEmissiveRadiance *= vec3(1.4, 0.07, 0.03);');
  };
  m.customProgramCacheKey = function () { return 'lamp-tails'; };
}
function findLamps(c, model) {
  var lamps = [], head = [], tail = [], v = new THREE.Vector3(), tails = {};
  model.updateMatrixWorld(true);
  model.traverse(function (o) {
    if (o.isMesh && LENSES[c.file] && LENSES[c.file].test(o.material.name) && !o.material.userData.tailTint) { tintTails(o.material, o.matrixWorld.clone()); o.material.needsUpdate = true; }
    if (!o.isMesh || !LAMPS[c.file] || !LAMPS[c.file].test(o.material.name)) return;
    // A lamp part that sits wholly at the back shares the headlights' material on some models: give it its own, lit red
    if (!/red/i.test(o.material.name) && new THREE.Box3().setFromObject(o).max.z < -0.8) {
      var src = o.material;
      if (!tails[src.uuid]) { tails[src.uuid] = src.clone(); tails[src.uuid].name = src.name + 'Red'; tails[src.uuid].emissiveMap = src.map || src.emissiveMap; }
      o.material = tails[src.uuid];
    }
    var m = o.material, red = /red/i.test(m.name);
    if (lamps.every(function (l) { return l.m !== m; })) {
      if (red) m.emissive.set(0xff1a0a);
      else {
        if (!m.emissiveMap && m.map) m.emissiveMap = m.map;
        if (!m.emissive.getHex()) m.emissive.set(0xffffff);
        // One material for every lamp on the car: its glow is white, so tint whatever sits at the back red
        if (new THREE.Box3().setFromObject(o).max.z > 0) tintTails(m, o.matrixWorld.clone());
      }
      lamps.push({ m: m, on: red ? 2.4 : Math.min(Math.max(1, m.emissiveIntensity), 1.6) * 2.6, off: red ? 0 : m.emissiveIntensity * 0.05 });
      m.needsUpdate = true;
    }
    // Where the lamps are, for the light pools: the lit parts nearest the nose and the tail
    var pos = o.geometry.attributes.position;
    for (var i = 0; i < pos.count; i += 4) {
      v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      if (v.z > 1.4 && Math.abs(v.x) > 0.3) head.push(v.clone()); else if (v.z < -1.4) tail.push(v.clone());
    }
  });
  function spot(pts, fallback) {
    if (!pts.length) return fallback;
    var x = 0, y = 0, z = -Infinity;
    pts.forEach(function (p) { x += Math.abs(p.x); y += p.y; z = p.z > 0 ? Math.max(z, p.z) : z; });
    return new THREE.Vector3(x / pts.length, y / pts.length, z === -Infinity ? pts.reduce(function (a, p) { return Math.min(a, p.z); }, 0) : z);
  }
  lamps.forEach(function (l) { l.m.emissiveIntensity = l.off; });
  return { lamps: lamps, head: spot(head, new THREE.Vector3(0.62, 0.62, 2.0)), tail: spot(tail, new THREE.Vector3(0, 0.8, -2.05)) };
}

// Split a mesh into its separate panels (islands of connected triangles), in car space
function islands(mesh) {
  var g = mesh.geometry, pos = g.attributes.position, n = pos.count;
  var idx = g.index ? g.index.array : Array.from({ length: n }, function (_, i) { return i; });
  var v = new THREE.Vector3(), W = new Array(n), rep = new Int32Array(n), seen = new Map();
  for (var i = 0; i < n; i++) {
    W[i] = v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld).clone();
    var k = Math.round(W[i].x * 1e4) + ',' + Math.round(W[i].y * 1e4) + ',' + Math.round(W[i].z * 1e4);
    if (!seen.has(k)) seen.set(k, i);
    rep[i] = seen.get(k);
  }
  var par = new Int32Array(n).map(function (_, i) { return i; });
  function find(x) { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; }
  for (var t = 0; t < idx.length; t += 3) {
    var a = find(rep[idx[t]]);
    par[find(rep[idx[t + 1]])] = a;
    par[find(rep[idx[t + 2]])] = a;
  }
  var out = new Map();
  for (t = 0; t < idx.length; t += 3) {
    var r = find(rep[idx[t]]);
    if (!out.has(r)) out.set(r, { tris: [], box: new THREE.Box3() });
    var o = out.get(r);
    o.tris.push(t);
    o.box.expandByPoint(W[idx[t]]).expandByPoint(W[idx[t + 1]]).expandByPoint(W[idx[t + 2]]);
  }
  return { idx: idx, list: Array.from(out.values()) };
}

// Move the hood's triangles into their own meshes (sharing the original vertex data) so they can swing open
function liftHood(c, model) {
  var h = c.hood, parts = [], box = new THREE.Box3();
  model.updateMatrixWorld(true);
  if (h.nodes) {
    model.traverse(function (o) { if (o.isMesh && h.nodes.test(o.name)) { parts.push(o); box.expandByObject(o); } });
  } else {
    var R = h.region, src = [];
    model.traverse(function (o) { if (o.isMesh && h.meshes.test(o.name + ' ' + o.material.name)) src.push(o); });
    src.forEach(function (m) {
      var isl = islands(m), take = new Set();
      isl.list.forEach(function (p) {
        var b = p.box;
        if (b.min.z >= R.z[0] && b.max.z <= R.z[1] && b.min.x >= -R.x && b.max.x <= R.x && b.min.y >= R.y) {
          p.tris.forEach(function (t) { take.add(t); });
          box.union(b); // the split mesh still holds every vertex, so measure the panel itself
        }
      });
      if (!take.size) return;
      var keep = [], move = [];
      for (var t = 0; t < isl.idx.length; t += 3) (take.has(t) ? move : keep).push(isl.idx[t], isl.idx[t + 1], isl.idx[t + 2]);
      var g2 = new THREE.BufferGeometry();
      for (var k in m.geometry.attributes) g2.setAttribute(k, m.geometry.attributes[k]);
      g2.setIndex(move);
      m.geometry.setIndex(keep);
      m.geometry.computeBoundingSphere();
      g2.computeBoundingSphere();
      var hm = new THREE.Mesh(g2, m.material);
      hm.position.copy(m.position); hm.quaternion.copy(m.quaternion); hm.scale.copy(m.scale);
      m.parent.add(hm);
      parts.push(hm);
    });
  }
  model.updateMatrixWorld(true);
  var pivot = new THREE.Group();
  pivot.name = 'hood';
  pivot.position.set(0, box.max.y - 0.02, h.hinge === 'rear' ? box.min.z : box.max.z);
  model.add(pivot);
  model.updateMatrixWorld(true);
  parts.forEach(function (p) {
    // The underside of a panel is normally never seen, so draw both faces once it can open
    if (!p.material.userData.both) { p.material = p.material.clone(); p.material.side = THREE.DoubleSide; p.material.userData.both = true; }
    pivot.attach(p);
  });
  return { box: box, pivot: pivot, open: (h.hinge === 'rear' ? -1 : 1) * h.angle };
}

function plateTexture(c) {
  var cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
  var g = cv.getContext('2d');
  var grd = g.createLinearGradient(0, 0, 1024, 512);
  grd.addColorStop(0, '#2b2b2f'); grd.addColorStop(0.5, '#3c3c41'); grd.addColorStop(1, '#232326');
  g.fillStyle = grd; g.fillRect(0, 0, 1024, 512);
  for (var y = 0; y < 512; y += 3) { g.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.035) + ')'; g.fillRect(0, y, 1024, 1); }
  g.strokeStyle = '#e0a85e'; g.lineWidth = 10; g.strokeRect(24, 24, 976, 464);
  [[60, 60], [964, 60], [60, 452], [964, 452]].forEach(function (p) { g.fillStyle = '#8d8d93'; g.beginPath(); g.arc(p[0], p[1], 12, 0, 7); g.fill(); });
  g.fillStyle = '#e0a85e'; g.font = '600 40px "Barlow Condensed", "Arial Narrow", sans-serif';
  g.textAlign = 'center'; g.fillText((c.kicker + ' · ' + c.year + ' ' + c.make).toUpperCase(), 512, 130);
  g.fillStyle = '#f4efe6'; g.font = '700 150px "Barlow Condensed", "Arial Narrow", sans-serif';
  g.fillText(c.title.toUpperCase(), 512, 300);
  g.fillStyle = '#b9b0a2'; g.font = '500 44px "Barlow Condensed", "Arial Narrow", sans-serif';
  g.fillText(c.plate.toUpperCase(), 512, 400);
  var t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function prepare(c, gltf) {
  var model = new THREE.Group(), fit = gltf.scene;
  model.add(fit);
  fitCar(fit, model);
  paintCar(fit, VEHICLES[c.file], c.color);
  var lit = findLamps(c, model);

  var hood = liftHood(c, model);
  var hb = hood.box, hc = hb.getCenter(new THREE.Vector3());
  var bay = new THREE.Vector3(hc.x, hb.min.y + 0.06, hc.z);
  if (c.hood.tray) {
    var w = (hb.max.x - hb.min.x) * 0.84, d = (hb.max.z - hb.min.z) * 0.8, depth = 0.26;
    var shell = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.55, metalness: 0.5, side: THREE.DoubleSide });
    var tray = new THREE.Mesh(new THREE.BoxGeometry(w, depth, d), [shell, shell, new THREE.MeshBasicMaterial({ visible: false }), shell, shell, shell]);
    tray.position.set(hc.x, hb.min.y - 0.02 - depth / 2, hc.z - (hb.max.z - hb.min.z) * 0.04);
    model.add(tray);
    bay.y = hb.min.y - depth + 0.04;
  } else {
    bay.y = hb.min.y + 0.24;
  }
  // A work light in the bay, switched on with the hood
  var lamp = new THREE.PointLight(0xffd2a0, 0, 2.6, 1.6);
  lamp.position.set(hc.x, hb.max.y + 0.25, hc.z);
  model.add(lamp);
  // The section's nameplate floats in the open bay
  var plateMap = plateTexture(c);
  var plate = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.52), new THREE.MeshStandardMaterial({ map: plateMap, emissive: 0xffffff, emissiveMap: plateMap, emissiveIntensity: 0.35, roughness: 0.38, metalness: 0.4, depthTest: false, transparent: true }));
  plate.position.copy(bay);
  plate.renderOrder = 10; // drawn over the engine parts it floats among
  plate.visible = false;
  model.add(plate);

  // Mirror image for the glossy turntable
  var mirror = model.clone();
  mirror.scale.y = -1;
  mirror.position.y = DISC * 2;
  // The reflection skips the bay light and the floating nameplate
  var extras = [];
  mirror.traverse(function (o) { if (o.isMesh) o.renderOrder = 1; if (o.isLight || o.renderOrder === 10) extras.push(o); });
  mirror.children.forEach(function (o) { if (o.isMesh && o.material.depthTest === false) extras.push(o); });
  extras.forEach(function (o) { o.removeFromParent(); });
  var group = new THREE.Group();
  model.position.y = DISC;
  group.add(model, mirror);
  return { c: c, group: group, model: model, lamps: lit.lamps, head: lit.head, tail: lit.tail, hood: hood, lamp: lamp, mirrorHood: mirror.getObjectByName('hood'), plate: plate, bay: bay, rear: c.hood.hinge === 'front' };
}

function fetchCar(i, onProgress) {
  var c = CARS[i];
  if (!cache[c.file]) {
    cache[c.file] = loadCar(c.file, onProgress).then(function (g) { return prepare(c, g); });
  }
  return cache[c.file];
}

/* ---------- Camera, tweens and the main loop ---------- */
var controls = new OrbitControls(camera, canvas);
controls.enablePan = false;
controls.enableDamping = true;
controls.minPolarAngle = 0.95; controls.maxPolarAngle = 1.47;
controls.minDistance = 6; controls.maxDistance = 13;
controls.target.set(0, 0.6, 0);
controls.addEventListener('start', function () { idleSpin = false; });

var tweens = [];
function tween(ms, step, done) {
  if (still) ms = 1;
  return new Promise(function (res) {
    tweens.push({ t0: performance.now(), ms: ms, step: step, done: function () { if (done) done(); res(); } });
  });
}
function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

var idleSpin = !still, current = null, carIdx = 0, hoodOpen = false, busy = false, shift = { x: 0, y: 0 };

function homeView() {
  var r = innerWidth / innerHeight, d = r < 0.75 ? 15.5 : r < 1.4 ? 10.5 : 9;
  return { pos: new THREE.Vector3(d * 0.62, 2.3, d * 0.78), target: new THREE.Vector3(0, 0.6, 0) };
}

// On wide screens the car card sits on the left, so the car is framed a little right of centre
// On phones the car card and picker fill the bottom, so the car is framed higher up
function restShift() { return phone.matches ? { x: 0, y: innerHeight * 0.1 } : { x: -Math.min(180, innerWidth * 0.11), y: 0 }; }
// With the hood open the panel covers the right half (desktop) or the bottom of the screen (phone)
function hoodShift() { return phone.matches ? { x: 0, y: innerHeight * 0.3 } : { x: Math.min(560, innerWidth * 0.5) / 2, y: 0 }; }
function shiftTo(s1, ms) {
  var s0 = { x: shift.x, y: shift.y };
  return tween(ms, function (k) { shift = { x: s0.x + (s1.x - s0.x) * k, y: s0.y + (s1.y - s0.y) * k }; frame(); });
}

function resize() {
  var w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  if (composer) composer.setSize(w, h);
  camera.aspect = w / h;
  camera.fov = w / h < 1 ? 40 : 30;
  shift = hoodOpen ? hoodShift() : restShift();
  frame();
  placeDriver();
}
// Shift the picture left when the panel covers the right side, so the open bay stays in view
function frame() {
  if (shift.x || shift.y) camera.setViewOffset(innerWidth, innerHeight, shift.x, shift.y, innerWidth, innerHeight);
  else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

function moveCamera(to, ms) {
  var p0 = camera.position.clone(), t0 = controls.target.clone();
  return tween(ms, function (k) {
    camera.position.lerpVectors(p0, to.pos, k);
    controls.target.lerpVectors(t0, to.target, k);
  });
}
function spinTo(angle, ms) {
  var a0 = turntable.rotation.y % (Math.PI * 2);
  var d = ((angle - a0) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
  turntable.rotation.y = a0;
  return tween(ms, function (k) { turntable.rotation.y = a0 + d * k; });
}
function swingHood(to, ms) {
  var car = current, h = car.hood, a0 = h.pivot.rotation.x;
  return tween(ms, function (k) {
    h.pivot.rotation.x = car.mirrorHood.rotation.x = a0 + (to - a0) * k;
    var p = h.pivot.rotation.x / h.open, show = Math.min(1, Math.max(0, (p - 0.55) / 0.4));
    car.lamp.intensity = 3.5 * p;
    car.plate.visible = show > 0;
    car.plate.material.opacity = show * show * (3 - 2 * show);
    car.plate.position.y = car.bay.y - 0.14 * (1 - show);
  });
}

var clock = new THREE.Clock();
function loop() {
  requestAnimationFrame(loop);
  var dt = clock.getDelta();
  if (document.hidden || body.classList.contains('room-open')) return;
  var now = performance.now();
  tweens = tweens.filter(function (tw) {
    var k = Math.min(1, (now - tw.t0) / tw.ms);
    tw.step(ease(k));
    if (k >= 1) { tw.done(); return false; }
    return true;
  });
  if (idleSpin && !hoodOpen && !busy) turntable.rotation.y += dt * 0.12;
  // The driver breathes and turns their helmet a little toward the pointer
  var t = now / 1000, d = driver.userData;
  d.body.scale.y = 1 + Math.sin(t * 1.6) * 0.006;
  d.head.rotation.y += ((still ? 0 : look * 0.5) - d.head.rotation.y) * 0.06;
  d.head.rotation.x = Math.sin(t * 0.7) * 0.03;
  tagDriver();
  // The orbit limits only apply while the visitor is driving the camera; scripted moves aim directly
  if (controls.enabled) controls.update(); else camera.lookAt(controls.target);
  if (composer) composer.render(); else renderer.render(scene, camera);
}

/* ---------- Showing cars and opening the hood ---------- */
function fillHud(c) {
  $('c-badge').textContent = c.roman;
  $('c-year').textContent = c.year + ' · ' + c.make;
  $('c-model').textContent = c.model;
  $('c-spec').textContent = c.spec;
  $('c-kicker').textContent = c.kicker;
  $('c-section').textContent = c.title;
  $('c-stats').innerHTML = c.stats.map(function (t) { return '<div><b>' + t[0] + '</b><span>' + t[1] + '</span></div>'; }).join('');
  document.querySelectorAll('#picker .card').forEach(function (b) { b.classList.toggle('on', b.dataset.id === c.id); b.setAttribute('aria-current', b.dataset.id === c.id ? 'true' : 'false'); });
}

var loaderEl = $('loader'), bar = $('bar'), shutter = $('shutter');
function progress(e) {
  if (!e.total) return;
  var pct = Math.round(e.loaded / e.total * 100);
  bar.style.width = pct + '%';
  $('door-led').style.width = pct + '%';
}

// The garage door: closed while the first car loads, then it jolts and rolls up
function openShutter() {
  var again = false;
  try { again = sessionStorage.getItem('garage-door') === '1'; sessionStorage.setItem('garage-door', '1'); } catch (e) {}
  $('door-status').textContent = 'Open';
  $('door-led').style.width = '100%';
  shutter.classList.add('open');
  if (again) shutter.classList.add('quick');
  var ms = still ? 700 : again ? 1100 : 2300;
  setTimeout(function () { shutter.hidden = true; }, ms);
  return ms;
}

/* ---------- Ignition: lamps and a cold start ---------- */
function setLamps(k) {
  if (!current) return;
  current.lamps.forEach(function (l) { l.m.emissiveIntensity = l.off + (l.on - l.off) * k; });
  headPool.material.opacity = 0.32 * k * k; tailPool.material.opacity = 0.22 * k;
  headPool.visible = tailPool.visible = k > 0;
}
function aimLamps(car) {
  var h = car.head, t = car.tail;
  headPool.position.z = h.z + 0.9; headPool.scale.set(h.x * 2 + 1.1, 2.2, 1);
  tailPool.position.z = t.z - 0.35; tailPool.scale.set(t.x * 2 + 0.9, 0.9, 1);
}
var ignition = 0;
// Key on (the lamps wake dimly), dip while the starter cranks, then full on as the engine catches
function lightUp(crank) {
  var id = ++ignition, ms = crank * 1000;
  setLamps(0);
  if (still) return setLamps(1);
  [[120, 0.24], [Math.max(160, ms - 140), 0.12], [ms - 30, 0.22], [ms + 50, 0.65], [ms + 120, 0.4], [ms + 220, 1]].forEach(function (s) {
    setTimeout(function () { if (id === ignition) setLamps(s[1]); }, s[0]);
  });
}
function startCar(car, sound) {
  aimLamps(car);
  var id = ++ignition, at = (ENGINES[car.c.file] || { catch: 0.6 }).catch;
  setLamps(0);
  if (sound && soundOn()) radioDip(4500);
  // Wait for the recording to begin so the lamps come up as its engine fires
  (sound ? coldStart(car.c.file) : Promise.resolve()).then(function () {
    if (id === ignition && current === car) lightUp(at);
  });
}

async function show(i, opts) {
  opts = opts || {};
  if (busy && !opts.force) return;
  busy = true;
  if (hoodOpen) await closeHood(true);
  var first = !current;
  if (!first) { body.classList.add('blink'); await new Promise(function (r) { setTimeout(r, still ? 0 : 280); }); }
  if (!cache[CARS[i].file] && !first) { loaderEl.classList.add('show'); bar.style.width = '4%'; }
  var car;
  try { car = await fetchCar(i, progress); }
  catch (e) {
    if (first) $('door-status').innerHTML = 'Door’s stuck · <a href="classic.html">open the quick view</a>';
    else loaderEl.querySelector('b').textContent = 'Couldn’t open the garage';
    busy = false;
    return;
  }
  loaderEl.classList.remove('show');
  if (current) turntable.remove(current.group);
  current = car; carIdx = i;
  turntable.add(car.group);
  turntable.rotation.y = 0.62;
  fillHud(car.c);
  if (!first) { parkRow(i); startCar(car, true); }
  else { ignition++; aimLamps(car); setLamps(0); } // the first car starts once the garage door is up
  if (!opts.keepHash) history.replaceState(null, '', first && !location.hash ? location.pathname : '#' + car.c.id);
  body.classList.remove('blink', 'boot');
  busy = false;
  // Warm the cache for the next car so switching feels instant
  setTimeout(function () { fetchCar((i + 1) % CARS.length).catch(function () {}); }, 600);
}

async function openHood() {
  if (busy || hoodOpen || !current) return;
  busy = true; hoodOpen = true; idleSpin = false;
  body.classList.add('hood');
  controls.enabled = false;
  var car = current, rear = car.rear;
  // Turn the open end toward the camera, then lean in over the bay
  var angle = (rear ? Math.PI : 0) + 0.38;
  var bayW = car.bay.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
  bayW.y += DISC;
  var view = phone.matches
    ? { pos: bayW.clone().add(new THREE.Vector3(1.6, 4.4, 5.6)), target: bayW.clone().add(new THREE.Vector3(0, -0.2, -0.5)) }
    : { pos: bayW.clone().add(new THREE.Vector3(2.3, 2.6, 4.4)), target: bayW.clone().add(new THREE.Vector3(0, -0.15, -0.35)) };
  // Where the camera will sit, in the car's own frame (the turntable is still turning), so the plate faces it
  var camLocal = view.pos.clone().sub(new THREE.Vector3(0, DISC, 0)).applyAxisAngle(new THREE.Vector3(0, 1, 0), -angle);
  car.plate.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(camLocal, car.plate.position, new THREE.Vector3(0, 1, 0)));
  await Promise.all([
    spinTo(angle, 1100),
    moveCamera(view, 1400),
    shiftTo(hoodShift(), 1400),
    new Promise(function (r) { setTimeout(r, still ? 0 : 500); }).then(function () { return swingHood(car.hood.open, 1000); })
  ]);
  fillPanel(car.c);
  openPanel();
  busy = false;
  history.replaceState(null, '', '#' + car.c.id);
}

async function closeHood(quick) {
  if (!hoodOpen) return;
  var ms = quick ? 450 : 1000;
  closePanel();
  body.classList.remove('hood');
  await Promise.all([
    swingHood(0, ms * 0.7),
    moveCamera(homeView(), ms * 1.2),
    shiftTo(restShift(), ms)
  ]);
  hoodOpen = false;
  controls.enabled = true;
  idleSpin = !still;
}

/* ---------- Panel ---------- */
function fillPanel(s) {
  panel.style.setProperty('--accent', s.color ? '#e0a85e' : s.c);
  $('p-kicker').textContent = s.kicker;
  $('p-title').textContent = s.title;
  $('p-car').textContent = s.make ? 'Under the hood of the ' + s.year + ' ' + s.make + ' ' + s.model : s.sub;
  $('p-stats').innerHTML = s.stats.map(function (t) { return '<div><b>' + t[0] + '</b><span>' + t[1] + '</span></div>'; }).join('');
  $('p-stats').style.display = s.stats.length ? '' : 'none';
  $('p-body').innerHTML = s.body;
  $('p-scroll').scrollTop = 0;
  var car = CARS.indexOf(s) >= 0;
  $('p-prev').style.visibility = $('p-next').style.visibility = car ? 'visible' : 'hidden';
  $('p-back').lastChild.textContent = car ? 'Close hood' : 'Garage';
  if (car) {
    var i = CARS.indexOf(s);
    $('p-prev').textContent = '← ' + CARS[(i + CARS.length - 1) % CARS.length].title;
    $('p-next').textContent = CARS[(i + 1) % CARS.length].title + ' →';
  }
}
var sheet = null; // 'about' | 'contact' when the panel shows something other than a car
function openPanel() {
  body.classList.add('panel-open');
  sync();
  setTimeout(function () { $('p-back').focus({ preventScroll: true }); }, 350);
}
function closePanel() {
  body.classList.remove('panel-open', 'dim');
  sync();
}
function openSheet(s) {
  if (busy) return;
  if (hoodOpen) closeHood(true);
  if (sheet === 'about' && s !== ABOUT) leaveProfile();
  sheet = s.id;
  fillPanel(s);
  body.classList.add('dim');
  if (s === ABOUT) showProfile();
  openPanel();
  history.replaceState(null, '', '#' + s.id);
}
// Frame the driver figure and his race car, from a side angle that keeps the turntable out of the way
function profileView() {
  var d = driver.position, az = driver.userData.az;
  var mid = rexy ? d.clone().lerp(rexy.position, phone.matches ? 0.4 : 0.32) : d.clone();
  mid.y = 0.9;
  var camAz = az - (phone.matches ? 0.8 : 0.62), r = phone.matches ? 11.2 : 12.2; // stay inside the slatted back wall (radius 13)
  return { pos: new THREE.Vector3(Math.sin(camAz) * r, phone.matches ? 3.4 : 2.6, Math.cos(camAz) * r), target: mid };
}
// Turn the figure on the spot to face a camera position (offset turns it a little off-axis)
function faceDriver(pos, ms, offset) {
  var r0 = driver.rotation.y, want = Math.atan2(pos.x - driver.position.x, pos.z - driver.position.z) + (offset || 0);
  var d = ((want - r0) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
  return tween(ms, function (k) { driver.rotation.y = r0 + d * k; });
}
function showProfile() {
  idleSpin = false; controls.enabled = false;
  body.classList.add('profile');
  // Wait briefly for the race car on a slow connection, then go anyway (it rolls in when ready)
  Promise.race([loadRexy().catch(function () {}), new Promise(function (r) { setTimeout(r, 1500); })]).then(function () {
    if (sheet !== 'about') return;
    var view = profileView();
    moveCamera(view, 1500);
    shiftTo(hoodShift(), 1500);
    faceDriver(view.pos, 1300, -0.12);
  });
}
function leaveProfile() {
  body.classList.remove('profile');
  faceDriver(homeView().pos, 1100, 0.25);
  Promise.all([moveCamera(homeView(), 1200), shiftTo(restShift(), 1200)]).then(function () {
    if (sheet === 'about' || hoodOpen) return;
    controls.enabled = true; idleSpin = !still;
  });
}
function back() {
  if (body.classList.contains('room-open')) return leaveRoom();
  if (sheet) {
    var was = sheet; sheet = null;
    if (was === 'about') leaveProfile();
    closePanel();
    history.replaceState(null, '', '#' + current.c.id);
    var btn = was === 'contact' ? $('contact-btn') : document.querySelector('#picker [data-id="' + was + '"]');
    if (btn) btn.focus({ preventScroll: true });
    return;
  }
  if (hoodOpen) closeHood().then(function () { $('hood-btn').focus({ preventScroll: true }); });
}
async function step(d) {
  if (busy) return;
  var i = (carIdx + d + CARS.length) % CARS.length;
  await show(i);
  openHood();
}

$('p-back').addEventListener('click', back);
$('p-prev').addEventListener('click', function () { step(-1); });
$('p-next').addEventListener('click', function () { step(1); });
$('contact-btn').addEventListener('click', function () { openSheet(CONTACT); });
var soundBtn = $('sound-btn');
function soundLabel() {
  soundBtn.textContent = soundOn() ? '🔊' : '🔇';
  soundBtn.setAttribute('aria-pressed', soundOn() ? 'true' : 'false');
  soundBtn.setAttribute('aria-label', soundOn() ? 'Engine sounds on' : 'Engine sounds off');
}
soundLabel();
soundBtn.addEventListener('click', function () {
  setSound(!soundOn()); soundLabel();
  if (soundOn() && current) startCar(current, true); // hear the car that's on the turntable
});
$('hood-btn').addEventListener('click', openHood);
$('prev-car').addEventListener('click', function () { show((carIdx + CARS.length - 1) % CARS.length); });
$('next-car').addEventListener('click', function () { show((carIdx + 1) % CARS.length); });

// Picker along the bottom: the four cars, then the driver profile and the listening room
var picker = $('picker-cards');
CARS.forEach(function (c, i) {
  var b = document.createElement('button');
  b.className = 'card'; b.dataset.id = c.id;
  b.innerHTML = '<small>' + c.roman + ' · ' + c.title + '</small><b>' + c.make + '</b><span>' + c.model + '</span>';
  b.addEventListener('click', function () { if (i === carIdx && current && !hoodOpen) openHood(); else show(i); });
  picker.appendChild(b);
});
[[ABOUT, 'Driver', 'Profile'], [{ id: 'room', title: 'Listening Room' }, 'Upstairs', 'Listening room']].forEach(function (x) {
  var b = document.createElement('button');
  b.className = 'card extra'; b.dataset.id = x[0].id;
  b.innerHTML = '<small>Bonus</small><b>' + x[1] + '</b><span>' + x[2] + '</span>';
  b.addEventListener('click', function () { if (x[0].id === 'room') openRoom(); else openSheet(x[0]); });
  picker.appendChild(b);
});
// The business game lives on its own page
var game = document.createElement('button');
game.className = 'card extra'; game.dataset.id = 'tycoon';
game.innerHTML = '<small>Bonus</small><b>Tycoon</b><span>Play the game</span>';
game.addEventListener('click', function () { location.href = 'tycoon.html'; });
picker.appendChild(game);

// The driver's name tag follows the figure on screen
var tag = $('driver-tag'), look = 0, tagPos = new THREE.Vector3();
function tagDriver() {
  driver.userData.head.getWorldPosition(tagPos);
  tagPos.y += 0.32;
  tagPos.project(camera);
  var off = tagPos.z > 1 || Math.abs(tagPos.x) > 0.96 || Math.abs(tagPos.y) > 0.96;
  tag.classList.toggle('off', off);
  tag.style.transform = 'translate(' + ((tagPos.x + 1) / 2 * innerWidth) + 'px,' + ((1 - tagPos.y) / 2 * innerHeight) + 'px) translate(-50%, -100%)';
}
tag.addEventListener('click', function () { openSheet(ABOUT); });
tag.addEventListener('mouseenter', function () { tag.classList.add('hot'); });
tag.addEventListener('mouseleave', function () { tag.classList.remove('hot'); });

// Click or tap the car itself to pop the hood (a drag to look around doesn't count)
var ray = new THREE.Raycaster(), down = null;
canvas.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
canvas.addEventListener('pointerup', function (e) {
  if (!down || !current || busy) return;
  var moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), quick = performance.now() - down.t < 400;
  down = null;
  if (moved > 6 || !quick) return;
  ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
  var onCar = ray.intersectObject(current.model, true)[0], onDriver = ray.intersectObject(driver, true)[0];
  // Whichever is nearer the camera gets the click
  if (onDriver && !hoodOpen && (!onCar || onDriver.distance < onCar.distance)) { openSheet(ABOUT); return; }
  var hit = !!onCar;
  if (hit && !hoodOpen) openHood();
  else if (!hit && hoodOpen && !phone.matches) back();
});
canvas.addEventListener('pointermove', function (e) {
  look = e.clientX / innerWidth * 2 - 1;
  if (e.buttons || !current || hoodOpen) return;
  ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
  var onCar = ray.intersectObject(current.model, true)[0], onD = ray.intersectObject(driver, true)[0];
  var onDriver = !!onD && (!onCar || onD.distance < onCar.distance);
  tag.classList.toggle('hot', onDriver);
  canvas.style.cursor = onDriver || onCar ? 'pointer' : 'grab';
});

/* ---------- Layers: only the visible one is interactive ---------- */
function layer(el, on) { el.inert = !on; el.setAttribute('aria-hidden', on ? 'false' : 'true'); }
function sync() {
  var c = body.classList, room = c.contains('room-open'), deckOpen = deck.classList.contains('open'), open = c.contains('panel-open');
  layer($('showroom'), !open && !room);
  layer(document.querySelector('.hud.top'), !room && !(open && phone.matches));
  layer(panel, open && !room);
  layer($('room'), room && !deckOpen);
  layer(deck, deckOpen);
}

/* ---------- Music: Apple Music's 30-second previews ---------- */
var SONGS = {}, SIDES = [], songsReady = null, onSongEnd = null; // SIDES[album] = its tracks in order, [{ id, name }]
var audio = new Audio();
audio.volume = 0.85;
audio.addEventListener('ended', function () { if (onSongEnd) onSongEnd(); });
var albumReady = [];
// One request per record: Apple's lookup refuses cross-site requests for several albums at once,
// and this way one record that fails to load doesn't silence the rest. Each record loads once, when it's first needed.
function loadAlbum(i) {
  if (!albumReady[i]) {
    albumReady[i] = fetch('https://itunes.apple.com/lookup?entity=song&limit=200&id=' + ALBUMS[i][5])
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var side = [];
        d.results.forEach(function (r) {
          if (r.wrapperType !== 'track' || !r.previewUrl) return;
          var name = r.trackName.replace(/ \(feat\..*\)$/, '').replace(/ \[Bonus Track\]$/, '');
          SONGS[r.trackId] = { src: r.previewUrl, url: r.trackViewUrl, name: name, artist: ALBUMS[i][1], art: ALBUMS[i][7] };
          side.push({ id: r.trackId, name: name, n: r.discNumber * 100 + r.trackNumber });
        });
        SIDES[i] = side.sort(function (x, y) { return x.n - y.n; });
        return true;
      })
      .catch(function () { albumReady[i] = null; return false; });
  }
  return albumReady[i];
}
// The records that also play downstairs
function loadSongs() {
  if (!songsReady) {
    songsReady = Promise.all(ALBUMS.map(function (a, i) { return a[8] ? loadAlbum(i) : false; })).then(function (ok) {
      if (!ok.some(Boolean)) { songsReady = null; throw new Error('Apple Music is unreachable'); }
    });
  }
  return songsReady;
}
var mixReady = null;
function loadMix() {
  if (!mixReady) {
    mixReady = Promise.all(MIX.map(function (m) {
      return fetch('https://itunes.apple.com/lookup?id=' + m[1].join(','))
        .then(function (r) { return r.json(); })
        .then(function (d) {
          d.results.forEach(function (r) {
            if (r.wrapperType !== 'track' || !r.previewUrl) return;
            SONGS[r.trackId] = SONGS[r.trackId] || { src: r.previewUrl, url: r.trackViewUrl, name: r.trackName.replace(/ \((feat|with)\..*\)$/, '').replace(/ \(Remaster\)$/, ''), artist: m[0], art: r.artworkUrl100 };
          });
        }, function () {});
    }));
  }
  return mixReady;
}
var playingId = 0; // the song in the room's player
// at: start this many seconds in (a song carried up from downstairs picks up where it was)
function playSong(id, done, at) {
  onSongEnd = done || null;
  function go() {
    var s = SONGS[id];
    if (!s) throw new Error('No preview for ' + id);
    if (audio.src !== s.src) audio.src = s.src;
    if (at) audio.currentTime = at;
    playingId = id;
    return audio.play().then(function () { return s; });
  }
  return SONGS[id] ? go() : Promise.all([loadSongs().catch(function () {}), loadMix()]).then(go);
}
function stopSong() { onSongEnd = null; audio.pause(); }
function appleLink(s) { return '<a href="' + s.url + '" target="_blank" rel="noopener">Full song on Apple Music ↗</a>'; }

/* ---------- Radio: the records, quietly, while you look around downstairs ---------- */
// Quiet on purpose: someone opening the site with their volume up should barely notice it.
// The level goes through Web Audio, because iPhones ignore an audio element's own volume setting.
var RADIO_LEVEL = 0.08;
var radio = new Audio(), radioOn = true, radioStarted = false, radioOrder = [], radioAt = -1, radioId = 0, radioQueue = [], radioDuck = 1, radioLevel = 0, radioTimer = null, radioCtx = null, radioGain = null;
radio.crossOrigin = 'anonymous'; // Apple serves previews with open CORS, which Web Audio needs
radio.preload = 'auto';
try { radioOn = localStorage.getItem('garage-music-2') !== 'off'; } catch (e) {}
radio.volume = 0;
radio.addEventListener('ended', function () { radioNext(); });
radio.addEventListener('timeupdate', function () { var b = $('mm-bar'); if (b) b.style.width = Math.min(100, radio.currentTime / (radio.duration || 30) * 100) + '%'; });
radio.addEventListener('error', function () { if (radioWanted()) setTimeout(radioNext, 400); }); // a preview that won't load: skip it
function radioWanted() { return radioOn && radioStarted && !document.hidden && !body.classList.contains('room-open'); }
function radioGraph() {
  if (radioCtx) { if (radioCtx.state === 'suspended') radioCtx.resume(); return; }
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    radioCtx = new AC();
    radioGain = radioCtx.createGain(); radioGain.gain.value = 0;
    radioCtx.createMediaElementSource(radio).connect(radioGain);
    radioGain.connect(radioCtx.destination);
    radio.volume = 1;
  } catch (e) { radioCtx = radioGain = null; }
}
// Every song in one shuffle where each song is equally likely, but the same artist never plays twice in a row
var STATIONS = [
  ['all', 'Everything', null],
  ['pop', 'Pop', ['Olivia Rodrigo', 'Sabrina Carpenter', 'Tate McRae', 'Billie Eilish']],
  ['kanye', 'Kanye', ['Kanye West']],
  ['soft', 'Soft & dreamy', ['Clairo', 'Laufey', 'Lana Del Rey', 'beabadoobee', 'Esha Tewari']],
  ['classics', 'Classics', ['Queen', 'The Strokes', 'Billy Joel', 'Alphaville', 'Modern Talking']]
];
var radioPick = 'all'; // a station id, or 'artist:<name>'
try { radioPick = localStorage.getItem('garage-station') || 'all'; } catch (e) {}
function radioArtists() {
  if (radioPick.indexOf('artist:') === 0) return [radioPick.slice(7)];
  var st = STATIONS.filter(function (s) { return s[0] === radioPick; })[0];
  return st ? st[2] : null;
}
function allArtists() {
  var seen = [];
  STATIONS.forEach(function (s) { (s[2] || []).forEach(function (a) { if (seen.indexOf(a) < 0) seen.push(a); }); });
  return seen;
}
function radioDeal() {
  var piles = {};
  function add(artist, id) { if (SONGS[id]) (piles[artist] = piles[artist] || []).push(id); }
  SIDES.forEach(function (side, i) { if (ALBUMS[i][8]) (side || []).forEach(function (t) { add(ALBUMS[i][1], t.id); }); });
  MIX.forEach(function (m) { m[1].forEach(function (id) { if (!piles[m[0]] || piles[m[0]].indexOf(id) < 0) add(m[0], id); }); });
  var allow = radioArtists(), names = Object.keys(piles).filter(function (n) { return !allow || allow.indexOf(n) >= 0; }), order = [], last = null;
  if (!names.length) names = Object.keys(piles);
  names.forEach(function (n) { piles[n].sort(function () { return Math.random() - 0.5; }); });
  for (;;) {
    var open = names.filter(function (n) { return piles[n].length && n !== last; });
    if (!open.length) open = names.filter(function (n) { return piles[n].length; });
    if (!open.length) break;
    var total = open.reduce(function (t, n) { return t + piles[n].length; }, 0), r = Math.random() * total;
    for (var k = 0; k < open.length - 1 && r >= piles[open[k]].length; k++) r -= piles[open[k]].length;
    last = open[k];
    order.push(piles[last].pop());
  }
  return order;
}
// The next song: first whatever's left of a record or tape carried down from upstairs, then the shuffle
function radioAdvance() {
  while (radioQueue.length) { var q = radioQueue.shift(); if (SONGS[q]) { radioId = q; return SONGS[q]; } }
  if (radioAt + 1 >= radioOrder.length) { var prev = radioOrder[radioAt]; radioOrder = radioDeal(); radioAt = -1; if (radioOrder[0] === prev) radioOrder.push(radioOrder.shift()); }
  var s = null;
  for (var tries = 0; !s && tries < radioOrder.length; tries++) { radioAt = (radioAt + 1) % radioOrder.length; s = SONGS[radioOrder[radioAt]]; }
  if (s) radioId = radioOrder[radioAt];
  return s;
}
function radioShow(s) {
  var now = $('radio-now');
  now.href = s.url; now.textContent = '♫ ' + s.name + ' · ' + s.artist; now.title = s.name + ' by ' + s.artist + ' · 30-sec preview · Full song on Apple Music';
  musicMenu();
}
function radioNext() {
  var s = radioAdvance();
  if (!s) return;
  radio.src = s.src;
  radioShow(s);
  radioUpdate();
}
// Coming downstairs mid-song: the radio picks it up at the same moment, then plays out the rest of that record or tape
function radioCarry(h) {
  var s = SONGS[h.id];
  if (!s || !radioOn) return;
  radioStarted = true; radioGraph();
  radioId = h.id; radioQueue = h.queue.slice();
  radio.src = s.src;
  radio.currentTime = h.t;
  radioLevel = 0;
  radioShow(s);
}
// Fade in and out at the ends of each preview, and dip under the engine when a car starts
function radioFade() {
  var t = radio.currentTime, d = radio.duration || 30;
  var want = radioWanted() && !radio.paused ? RADIO_LEVEL * radioDuck * Math.min(1, t / 1.5, (d - t) / 2) : 0;
  radioLevel += (want - radioLevel) * 0.25;
  var v = Math.max(0, Math.min(1, radioLevel));
  if (radioGain) radioGain.gain.value = v; else radio.volume = v;
}
function radioUpdate() {
  body.classList.toggle('radio-playing', radioWanted() && !!radio.src);
  $('music-btn').setAttribute('aria-label', 'Background music, ' + (radioOn ? 'on' : 'off'));
  $('music-btn').classList.toggle('off', !radioOn);
  if (!radioWanted()) { radio.pause(); clearInterval(radioTimer); radioTimer = null; radioLevel = 0; if (radioGain) radioGain.gain.value = 0; else radio.volume = 0; return; }
  if (!radio.src) return Promise.all([loadSongs().catch(function () {}), loadMix()]).then(radioNext);
  radio.play().catch(function () {});
  if (!radioTimer) radioTimer = setInterval(radioFade, 50);
}
function radioDip(ms) {
  radioDuck = 0.3;
  clearTimeout(radioDip.t);
  radioDip.t = setTimeout(function () { radioDuck = 1; }, ms);
}
// Music is on by default. Browsers only allow sound after the visitor interacts, so it starts on the first tap, click or key press.
function radioStart() {
  if (radioStarted) return;
  radioStarted = true;
  radioGraph();
  radioUpdate();
}
['pointerdown', 'keydown', 'touchend'].forEach(function (ev) { document.addEventListener(ev, radioStart, { once: true, capture: true }); });
document.addEventListener('visibilitychange', radioUpdate);
/* The music menu: turn it on or off, skip a song, or choose a station or a single artist (remembered for next time) */
var menu = $('music-menu');
function escHTML(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function menuOpen() { return !menu.hidden; }
function musicMenu() {
  if (!menuOpen()) return;
  var s = radio.src && SONGS[radioId], allow = radioArtists();
  var chip = function (id, text) { return '<button class="mm-chip" data-pick="' + id + '" aria-pressed="' + (radioPick === id) + '">' + text + '</button>'; };
  menu.innerHTML = '<div class="mm-head"><h2>Background music</h2><button class="mm-switch" data-act="toggle" aria-pressed="' + radioOn + '">' + (radioOn ? 'On' : 'Off') + '</button></div>' +
    '<div class="mm-now">' + (s && radioOn && s.art ? '<img class="mm-art" src="' + escHTML(s.art) + '" alt="" width="44" height="44">' : '<span class="mm-art" aria-hidden="true">♫</span>') + (s && radioOn ? '<a href="' + escHTML(s.url) + '" target="_blank" rel="noopener" title="Full song on Apple Music"><b>' + escHTML(s.name) + '</b><span>' + escHTML(s.artist) + ' · Apple Music ↗</span></a>' : '<a><b>' + (radioOn ? 'Starting…' : 'Music is off') + '</b><span>' + (radioOn ? 'Loading the playlist' : 'Pick something below to play') + '</span></a>') +
    '<button class="mm-skip" data-act="skip" aria-label="Skip to the next song" title="Next song">⏭</button><span class="mm-bar" aria-hidden="true"><i id="mm-bar"></i></span></div>' +
    '<p class="mm-label">Stations</p><div class="mm-chips">' + STATIONS.map(function (st) { return chip(st[0], st[1]); }).join('') + '</div>' +
    '<p class="mm-label">Or one artist</p><div class="mm-chips">' + allArtists().map(function (a) { return chip('artist:' + a, escHTML(a)); }).join('') + '</div>' +
    '<p class="mm-note">30-second previews from Apple Music, played quietly. ' + (allow && allow.length === 1 ? 'Playing only ' + allow[0] + '.' : '') + '</p>';
}
function openMenu() { menu.hidden = false; $('music-btn').setAttribute('aria-expanded', 'true'); musicMenu(); var f = menu.querySelector('[aria-pressed="true"].mm-chip') || menu.querySelector('button'); if (f) f.focus({ preventScroll: true }); }
function closeMenu(refocus) { if (!menuOpen()) return; menu.hidden = true; $('music-btn').setAttribute('aria-expanded', 'false'); if (refocus) $('music-btn').focus({ preventScroll: true }); }
// Start music (it may be the visitor's first click) and jump to a fresh song from what's selected
function radioPlayNow(redeal) {
  radioOn = true; radioStarted = true;
  try { localStorage.setItem('garage-music-2', 'on'); } catch (e) {}
  radioGraph();
  Promise.all([loadSongs().catch(function () {}), loadMix()]).then(function () {
    if (redeal) { radioOrder = []; radioAt = -1; radioQueue = []; }
    radioLevel = 0;
    radioNext();
  });
}
$('music-btn').addEventListener('click', function () { if (menuOpen()) closeMenu(); else openMenu(); });
menu.addEventListener('click', function (e) {
  var b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.act === 'toggle') {
    radioOn = !radioOn;
    try { localStorage.setItem('garage-music-2', radioOn ? 'on' : 'off'); } catch (e) {}
    radioStarted = true; radioGraph(); radioUpdate(); musicMenu();
  } else if (b.dataset.act === 'skip') radioPlayNow(false);
  else if (b.dataset.pick) {
    radioPick = b.dataset.pick;
    try { localStorage.setItem('garage-station', radioPick); } catch (e) {}
    radioPlayNow(true);
  }
  var again = menu.querySelector('[data-pick="' + radioPick + '"]');
  if (again && b.dataset.pick) again.focus({ preventScroll: true });
});
document.addEventListener('pointerdown', function (e) { if (menuOpen() && !menu.contains(e.target) && e.target !== $('music-btn') && !$('music-btn').contains(e.target)) closeMenu(); });

/* ---------- Listening room ---------- */
var tt = $('tt'), deck = $('deck'), label = $('label'), spinning = -1;
function openRoom() {
  closeMenu();
  if (hoodOpen) closeHood(true);
  stopEngine();
  loadSongs().catch(function () {});
  // Whatever the radio is playing comes up with you
  var h = radioWanted() && !radio.paused && SONGS[radioId] ? { id: radioId, t: radio.currentTime } : null;
  body.classList.add('room-open');
  sync(); radioUpdate();
  if (h) roomAdopt(h);
  history.replaceState(null, '', '#room');
  $('room-close').focus({ preventScroll: true });
}
function leaveRoom() {
  var h = roomHandoff();
  stopRecord();
  if (deck.classList.contains('open')) eject(); else stopTape();
  body.classList.remove('room-open');
  if (h) radioCarry(h);
  sync(); radioUpdate();
  history.replaceState(null, '', '#' + current.c.id);
  var b = document.querySelector('#picker [data-id="room"]');
  if (b) b.focus({ preventScroll: true });
}
$('room-close').addEventListener('click', leaveRoom);

/* Carrying music between floors. Up: the radio's song goes on the turntable (its record, if it's in the crate),
   or plays from its tape, or spins as a single. Down: the radio picks up the room's song mid-play. */
function roomHandoff() {
  if (!playingId || audio.paused || !audio.src) return null;
  var h = { id: playingId, t: audio.currentTime, queue: [] };
  if (spinning >= 0) {
    var side = SIDES[spinning] || [], k = side.findIndex(function (t) { return t.id === needle; });
    h.queue = side.slice(k + 1).map(function (t) { return t.id; });
  } else if (tape && playing) {
    h.queue = tape.tracks.slice(track + 1).map(function (tr) { return tr[3]; }).filter(Boolean);
  }
  return h;
}
function songKey(n) { return String(n).toLowerCase().replace(/\s*[([].*$/, '').replace(/[^a-z0-9]/g, ''); }
// The record in the crate this song is on, matched by ID or, for a single's version of an album track, by name
function findRecord(id) {
  var s = SONGS[id];
  if (!s) return Promise.resolve(null);
  var cand = [];
  ALBUMS.forEach(function (a, i) { if (a[1] === s.artist) cand.push(i); });
  return Promise.all(cand.map(loadAlbum)).then(function () {
    var key = songKey(s.name), hit = null;
    cand.some(function (i) {
      return (SIDES[i] || []).some(function (t) { if (t.id === id || songKey(t.name) === key) { hit = { i: i, id: t.id }; return true; } });
    });
    return hit;
  });
}
// Come up gently: the radio was quiet, the room plays out loud
function rampUp() {
  var v = 0.15;
  audio.volume = v;
  clearInterval(rampUp.t);
  rampUp.t = setInterval(function () { v = Math.min(0.85, v + 0.05); audio.volume = v; if (v >= 0.85) clearInterval(rampUp.t); }, 70);
}
function roomFree() { return body.classList.contains('room-open') && spinning === -1 && !playing; }
function roomAdopt(h) {
  var ti = -1, tk = -1;
  TAPES.forEach(function (t, i) { t.tracks.forEach(function (tr, k) { if (ti < 0 && tr[3] === h.id) { ti = i; tk = k; } }); });
  if (ti >= 0) { rampUp(); insert(ti, tk, h.t, true); return; }
  findRecord(h.id).then(function (m) {
    if (!roomFree()) return; // they've already picked something
    rampUp();
    if (m) putOn(m.i, m.id, h.t); else spinSingle(h.id, h.t);
  });
}
// A song that's on no record or tape up here spins on its own; after it, the radio's next song comes up too
function spinSingle(id, at) {
  var s = SONGS[id];
  stopRecord();
  label.style.backgroundImage = 'url("' + (s.art || '') + '")';
  label.classList.toggle('art', !!s.art);
  $('label-text').textContent = s.name;
  toggleLid(true);
  spinning = -2; needle = id;
  playSong(id, function () {
    var n = radioAdvance();
    if (n && body.classList.contains('room-open') && spinning === -2) { radio.src = n.src; radioShow(n); spinning = -1; roomAdopt({ id: radioId, t: 0 }); }
    else stopRecord();
  }, at).then(function () {
    if (spinning !== -2 || needle !== id) return;
    tt.classList.add('playing');
    $('now').innerHTML = '♪ <b>' + escHTML(s.name) + '</b> · ' + escHTML(s.artist) + ' · carried up from downstairs<br>' + appleLink(s);
  }).catch(function () { if (spinning === -2) stopRecord(); });
}

function toggleLid(force) {
  var open = tt.classList.toggle('open', force);
  tt.setAttribute('aria-label', open ? 'Close the record player' : 'Open the record player');
  if (!open) stopRecord();
}
function stopRecord(note) {
  if (spinning === -1) return;
  spinning = -1; needle = 0;
  stopSong();
  tt.classList.remove('playing');
  $('crate').querySelectorAll('.on').forEach(function (o) { o.classList.remove('on'); });
  $('now').textContent = note || 'Pick a record from the crate.';
  sideList();
}
tt.addEventListener('click', function () { toggleLid(); });
tt.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleLid(); } });

var needle = 0; // the track playing on the record that's spinning
// The record's track list under the player: pick any song, and it plays on through the side from there
function sideList() {
  var list = $('side-list'), side = SIDES[spinning];
  if (spinning < 0 || !side) { list.innerHTML = ''; list.hidden = true; return; }
  list.hidden = false;
  list.innerHTML = '<small>' + ALBUMS[spinning][0] + ' · pick a song</small><ol>' + side.map(function (t, n) {
    return '<li><button data-id="' + t.id + '"' + (t.id === needle ? ' aria-current="true"' : '') + '><span>' + (n + 1) + '</span>' + t.name + '</button></li>';
  }).join('') + '</ol>';
  var on = list.querySelector('[aria-current]');
  if (on) on.scrollIntoView({ block: 'nearest' });
}
$('side-list').addEventListener('click', function (e) {
  var b = e.target.closest('button[data-id]');
  if (b && spinning >= 0) putOn(spinning, +b.dataset.id);
});
function putOn(i, id, at) {
  var a = ALBUMS[i], sleeve = $('crate').querySelectorAll('.sleeve')[i];
  stopRecord();
  stopTape();
  sleeve.classList.add('on');
  label.style.setProperty('--lbl', a[2]);
  label.style.backgroundImage = 'url("' + a[7] + '")';
  label.classList.add('art');
  $('label-text').textContent = a[3];
  toggleLid(true);
  spinning = i; needle = id;
  $('now').innerHTML = 'Dropping the needle on <b>' + escHTML(a[0]) + '</b>…';
  loadAlbum(i).then(function () { return playSong(id, function () {
    // Preview over: on to the next song on the record
    var side = SIDES[i] || [], k = side.findIndex(function (t) { return t.id === id; });
    if (k >= 0 && k < side.length - 1) putOn(i, side[k + 1].id); else stopRecord('That’s the end of the record. Pick another.');
  }, at); })
    .then(function (s) {
      if (spinning !== i || needle !== id) return;
      tt.classList.add('playing');
      $('now').innerHTML = '♪ <b>' + escHTML(s.name) + '</b> · ' + escHTML(a[1]) + ' · 30-sec preview<br>' + appleLink(s);
      sideList();
    })
    .catch(function () {
      if (spinning !== i || needle !== id) return;
      spinning = -1;
      sleeve.classList.remove('on');
      $('now').textContent = 'Couldn’t reach Apple Music. Try again in a moment.';
    });
}
// The crate: newer records, cover out
ALBUMS.forEach(function (a, i) {
  var b = document.createElement('button');
  b.className = 'sleeve';
  b.style.setProperty('--s', a[2]);
  b.title = a[0] + ' · ' + a[1] + ' · ' + a[6];
  b.setAttribute('aria-label', 'Put on ' + a[0] + ' by ' + a[1]);
  b.innerHTML = '<img src="' + a[7] + '" alt="" loading="lazy" decoding="async" width="150" height="150">';
  b.querySelector('img').addEventListener('error', function () { this.remove(); }); // the sleeve colour stays if the cover won't load
  b.addEventListener('click', function () {
    // Same record again: lift the needle, or drop it back
    if (spinning === i) {
      if (audio.paused) { audio.play(); tt.classList.add('playing'); } else { audio.pause(); tt.classList.remove('playing'); }
      return;
    }
    putOn(i, a[4]);
  });
  $('crate').appendChild(b);
});
$('crate-count').textContent = ALBUMS.length + ' records';

// The tape tower: older music
var tape = null, track = 0, playing = false, secs = 0, timer, lastSpine = null;
TAPES.forEach(function (t, i) {
  var b = document.createElement('button');
  b.className = 'spine';
  b.style.setProperty('--tape', t.tape);
  b.setAttribute('aria-label', 'Play the ' + t.title + ' tape, ' + t.tracks.length + ' songs');
  b.innerHTML = '<span class="strip"></span><span class="lab"><b>' + t.title + '</b><span>' + t.tracks.length + ' songs · ' + t.era + '</span></span>';
  b.addEventListener('click', function () {
    lastSpine = b;
    if (tape === TAPES[i] && playing) showDeck(); else insert(i);
  });
  $('tapes').appendChild(b);
});

// The shelf and the pinboard
var ICONS = {
  brick: '<rect x="8" y="22" width="48" height="26" rx="2"/><rect x="13" y="14" width="10" height="8" rx="1.5"/><rect x="27" y="14" width="10" height="8" rx="1.5"/><rect x="41" y="14" width="10" height="8" rx="1.5"/>',
  coin: '<circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="16" stroke-dasharray="2 3"/><path d="M32 22l3 6.5 7 .8-5.2 4.8 1.4 7L32 37.6 25.8 41l1.4-7-5.2-4.8 7-.8z"/>',
  record: '<circle cx="32" cy="32" r="23"/><circle cx="32" cy="32" r="17" opacity=".5"/><circle cx="32" cy="32" r="12" opacity=".5"/><circle cx="32" cy="32" r="6"/><circle cx="32" cy="32" r="1.5"/>',
  cards: '<rect x="12" y="14" width="26" height="36" rx="3" transform="rotate(-10 25 32)"/><rect x="24" y="12" width="26" height="36" rx="3"/><circle cx="37" cy="30" r="7"/><path d="M30 30h14"/>',
  comic: '<path d="M10 14h44v28H30l-10 9v-9H10z"/><path d="M26 22l4 6-5 2 7 6"/><path d="M36 22l2 6h5l-4 4 2 5-5-3"/>',
  figure: '<rect x="16" y="8" width="32" height="26" rx="10"/><circle cx="26" cy="22" r="3"/><circle cx="38" cy="22" r="3"/><path d="M24 34v6h16v-6"/><rect x="20" y="40" width="24" height="16" rx="3"/>'
};
$('shelf').innerHTML = SHELF.map(function (s) {
  return '<li><svg viewBox="0 0 64 64" aria-hidden="true">' + ICONS[s[2]] + '</svg><b>' + s[0] + '</b><p>' + s[1] + '</p></li>';
}).join('');
$('pins').innerHTML = PINS.map(function (p) { return '<li><b>' + p[0] + '</b><p>' + p[1] + '</p></li>'; }).join('');
// quiet: play it in the background without opening the deck (a song carried up from downstairs)
function insert(i, k, at, quiet) {
  tape = TAPES[i]; track = k || 0; secs = Math.floor(at || 0);
  deck.style.setProperty('--tape', tape.tape);
  $('c-title').textContent = tape.title;
  $('jcard').innerHTML = '<small>Side A · ' + tape.era + ' · Adrien Pinilla</small><h3>' + tape.title + '</h3><ol class="tracks">' +
    tape.tracks.map(function (tr, n) {
      return '<li><span class="n">A' + (n + 1) + '</span><b>' + tr[0] + (tr[1] ? '<em>' + tr[1] + '</em>' : '') + '</b>' + (tr[2] ? '<p>' + tr[2] + '</p>' : '') + '</li>';
    }).join('') + '</ol>';
  stopRecord();
  audio.removeAttribute('src'); // so the deck can't resume whatever played last
  document.querySelectorAll('.spine').forEach(function (b, n) { b.classList.toggle('on', n === i); });
  setPlaying(true); cue(at);
  if (quiet) {
    var tr = tape.tracks[track];
    $('now').innerHTML = '♪ <b>' + escHTML(tr[0]) + '</b> · from the <b>' + escHTML(tape.title) + '</b> tape · carried up from downstairs. Tap the tape to see it.';
  } else showDeck();
}
function showDeck() { deck.classList.add('open'); sync(); mark(); $('t-eject').focus({ preventScroll: true }); }
function stopTape() {
  if (!tape || !playing) return;
  setPlaying(false); stopSong();
  document.querySelectorAll('.spine.on').forEach(function (b) { b.classList.remove('on'); });
  if (spinning === -1) $('now').textContent = 'Pick a record from the crate.';
}
function mark() { $('jcard').querySelectorAll('.tracks li').forEach(function (li, n) { li.classList.toggle('now-playing', n === track); }); }
// Play the current track if it's a song; the tape rolls on to the next one when the preview ends
function cue(at) {
  mark();
  var id = tape.tracks[track][3], li = $('jcard').querySelectorAll('.tracks li')[track];
  if (!id) return;
  playSong(id, function () {
    if (track < tape.tracks.length - 1) { track++; cue(); } else stopTape();
  }, at).then(function (s) {
    if (!playing) audio.pause();
    if (li && !li.querySelector('.via')) li.insertAdjacentHTML('beforeend', '<p class="via">30-sec preview · ' + appleLink(s) + '</p>');
  }).catch(function () {});
}
function setPlaying(p) {
  playing = p;
  $('cassette').classList.toggle('playing', p);
  $('t-play').textContent = p ? '⏸' : '▶';
  clearInterval(timer);
  if (p) timer = setInterval(function () { secs++; $('counter').textContent = String(secs).padStart(3, '0'); }, 1000);
  if (tape && tape.tracks[track][3]) { if (p) audio.play().catch(function () {}); else audio.pause(); }
}
function eject() { deck.classList.remove('open'); sync(); stopTape(); stopSong(); if (lastSpine) lastSpine.focus({ preventScroll: true }); }
$('t-eject').addEventListener('click', eject);
$('t-play').addEventListener('click', function () { setPlaying(!playing); });
$('t-next').addEventListener('click', function () { if (track < tape.tracks.length - 1) { track++; stopSong(); cue(); } });
$('t-prev').addEventListener('click', function () { if (track > 0) { track--; stopSong(); cue(); } });
deck.addEventListener('click', function (e) { if (e.target === deck) eject(); });

/* ---------- Keyboard ---------- */
document.addEventListener('keydown', function (e) {
  var k = e.key;
  if (menuOpen()) { if (k === 'Escape') closeMenu(true); return; }
  if (deck.classList.contains('open')) { if (k === 'Escape') eject(); return; }
  if (body.classList.contains('room-open')) { if (k === 'Escape') leaveRoom(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (body.classList.contains('panel-open') || hoodOpen) {
    if (k === 'Escape' || k.toLowerCase() === 'b') back();
    else if (hoodOpen && k === 'ArrowRight') step(1);
    else if (hoodOpen && k === 'ArrowLeft') step(-1);
    return;
  }
  var onControl = e.target.closest && e.target.closest('button, a');
  if (k === 'ArrowRight') { e.preventDefault(); show((carIdx + 1) % CARS.length); }
  else if (k === 'ArrowLeft') { e.preventDefault(); show((carIdx + CARS.length - 1) % CARS.length); }
  else if (k === 'Enter' && !onControl) { e.preventDefault(); openHood(); }
});

/* ---------- Start ---------- */
resize();
var start = homeView();
camera.position.copy(start.pos).multiplyScalar(1.35);
controls.target.copy(start.target);
loop();
var deep = location.hash.slice(1), at = CARS.findIndex(function (c) { return c.id === deep; });
show(at >= 0 ? at : 0, { keepHash: true }).then(function () {
  if (!current) return;
  var door = openShutter();
  setTimeout(function () { parkRow(carIdx); if (!phone.matches) loadRexy().catch(function () {}); }, door + 400);
  // Browsers block sound until the visitor interacts, so the first car only lights up
  setTimeout(function () { startCar(current, false); }, door * 0.7);
  setTimeout(preloadEngines, door + 1500);
  // The camera rolls in as the door goes up
  moveCamera(homeView(), Math.max(1800, door)).then(function () {
    if (at >= 0) openHood();
    else if (deep === 'about') openSheet(ABOUT);
    else if (deep === 'contact') openSheet(CONTACT);
    else if (deep === 'room') openRoom();
  });
  var toast = $('toast');
  toast.textContent = phone.matches ? 'Tap the car to pop the hood · swipe to look around' : 'Click the car to pop the hood · drag to look around';
  setTimeout(function () { toast.classList.add('show'); }, door + 300);
  setTimeout(function () { toast.classList.remove('show'); }, door + 5600);
});
window.__garage = { driver: driver, home: homeView, audio: audio, radio: radio, get radioGain() { return radioGain; }, get radioOrder() { return radioOrder; }, songs: SONGS, scene: scene, camera: camera, renderer: renderer, get current() { return current; }, show: show, openHood: openHood, closeHood: closeHood, turntable: turntable, controls: controls };
