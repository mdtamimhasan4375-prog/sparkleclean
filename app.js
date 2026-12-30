"use strict";
/* SparkleClean — cleaning service booking for Dhaka (original fictional brand).
   All state lives in the browser via localStorage (sc_ prefix). Passwords are
   kept only as per-user salted iterated hashes, never in plain text, and are
   never sent anywhere. Payment methods are selected by name only; no card
   numbers, PINs or wallet credentials are ever asked for or stored. */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const taka=n=>"৳"+Math.round(n).toLocaleString("en-IN");
const store={get(k,d){try{const v=localStorage.getItem("sc_"+k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{localStorage.setItem("sc_"+k,JSON.stringify(v))}catch(e){}}};
const img=f=>"images/"+f+".jpg";
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const qs=new URLSearchParams(location.search);
function hashPw(pw,salt){let h1=0xdeadbeef^salt.length,h2=0x41c6ce57^salt.length;const s=salt+"::"+pw;
 for(let r=0;r<400;r++){for(let i=0;i<s.length;i++){const ch=s.charCodeAt(i);
  h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
  h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909)}
 return (h2>>>0).toString(16).padStart(8,"0")+(h1>>>0).toString(16).padStart(8,"0")}
const initials=n=>String(n).trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase();
const stars=r=>"★★★★★".slice(0,Math.round(r))+"☆☆☆☆☆".slice(0,5-Math.round(r));
const fmtDate=d=>new Date(d+"T00:00:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"});
const todayStr=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const SLOTS=["08:00 AM","09:30 AM","11:00 AM","12:30 PM","02:00 PM","03:30 PM","05:00 PM","06:30 PM"];
function slotFull(date,slot){let h=0;const s=date+slot;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h%5===0}

/* ---------------- catalogue data (all fictional) ---------------- */
const AREAS=[
 {name:"Dhanmondi",fee:0,eta:"Same day"},{name:"Lalmatia",fee:0,eta:"Same day"},
 {name:"Mohammadpur",fee:50,eta:"Same day"},{name:"Shyamoli",fee:50,eta:"Same day"},
 {name:"Tejgaon",fee:50,eta:"Same day"},{name:"Eskaton",fee:50,eta:"Same day"},
 {name:"Gulshan",fee:100,eta:"Same day"},{name:"Banani",fee:100,eta:"Same day"},
 {name:"Baridhara",fee:100,eta:"Next day"},{name:"Bashundhara R/A",fee:100,eta:"Same day"},
 {name:"Badda",fee:100,eta:"Same day"},{name:"Rampura",fee:100,eta:"Same day"},
 {name:"Aftabnagar",fee:100,eta:"Next day"},{name:"Khilgaon",fee:100,eta:"Same day"},
 {name:"Motijheel",fee:100,eta:"Next day"},{name:"Wari",fee:150,eta:"Next day"},
 {name:"Old Dhaka",fee:150,eta:"Next day"},{name:"Mirpur",fee:150,eta:"Same day"},
 {name:"Uttara",fee:200,eta:"Next day"},{name:"Jatrabari",fee:200,eta:"Next day"}];
const areaFee=n=>{const a=AREAS.find(x=>x.name===n);return a?a.fee:0};

const CATS=["Home Cleaning","Kitchen & Bath","Specialist","Commercial","Laundry & Care"];
const SERVICES=[
 {id:"regular-home",name:"Regular Home Cleaning",cat:"Home Cleaning",img:"svc-regular",price:1499,hrs:2.5,rating:4.9,reviews:3214,bookings:18420,pop:1,
  blurb:"Our signature weekly reset: dusting, floors, kitchen surfaces and bathrooms brought back to bright, with beds made and cushions fluffed.",
  inc:["Dusting of all reachable surfaces","Vacuuming carpets and rugs","Mopping all hard floors","Kitchen counters, hob and sink wiped","Bathroom basin, mirror and toilet cleaned","Beds made and cushions arranged","Mirrors and glass spot-cleaned","Bins emptied and relined"]},
 {id:"deep-clean",name:"Deep Cleaning",cat:"Home Cleaning",img:"svc-deep",price:3499,hrs:5,rating:4.9,reviews:2876,bookings:12980,pop:1,
  blurb:"A top-to-bottom detail clean for homes that need more than a weekly once-over: skirting, vents, grout, behind appliances and inside cupboards.",
  inc:["Everything in Regular Home Cleaning","Skirting boards and door frames washed","Ceiling fans and light fittings dusted","Inside kitchen cupboards wiped","Grout scrubbed in bathrooms","Behind and under movable appliances","Window tracks and sills detailed","Switch plates and handles sanitised"]},
 {id:"move-in-out",name:"Move-In / Move-Out Cleaning",cat:"Home Cleaning",img:"svc-move",price:3999,hrs:6,rating:4.8,reviews:1932,bookings:8640,pop:1,
  blurb:"Start fresh or hand back the keys with confidence. Empty-home deep clean that landlords and new tenants both love, photo report included.",
  inc:["Full empty-home deep clean","Inside all cupboards and wardrobes","Kitchen degreased, oven exterior polished","Bathrooms descaled and sanitised","Walls spot-cleaned for marks","Balcony swept and washed","Before-and-after photo report","48-hour re-clean guarantee"]},
 {id:"spring-clean",name:"Full Flat Spring Clean",cat:"Home Cleaning",img:"svc-spring",price:4499,hrs:6.5,rating:4.9,reviews:1418,bookings:6920,
  blurb:"The seasonal overhaul: curtains steamed, mattresses vacuumed, every corner of the flat detailed by a two-person SparkleClean team.",
  inc:["Two-person team for the full visit","Curtains vacuumed and steamed","Mattresses vacuumed both sides","Inside fridge and microwave cleaned","All fans, vents and AC filters dusted","Furniture moved and cleaned beneath","Full kitchen and bathroom detail","Fragrance finish of your choice"]},
 {id:"luxury-apartment",name:"Luxury Apartment & Duplex Care",cat:"Home Cleaning",img:"svc-luxury",price:5999,hrs:7,rating:5.0,reviews:864,bookings:3180,
  blurb:"White-glove care for large apartments and duplexes: marble, hardwood and delicate finishes handled by our most experienced senior cleaners.",
  inc:["Senior two-person team","Marble and hardwood specialist care","Chandeliers and statement lighting dusted","Walk-in wardrobe organisation","Home theatre and study detailing","Terrace and balcony wash","Silver, brass and glass polishing","Dedicated account manager"]},
 {id:"express-clean",name:"Same-Day Express Clean",cat:"Home Cleaning",img:"svc-express",price:1999,hrs:2,rating:4.8,reviews:2210,bookings:10450,pop:1,
  blurb:"Guests arriving tonight? Book before 2 PM and a SparkleClean pro is at your door within hours for a fast, focused refresh.",
  inc:["Arrival within 3 hours in core areas","Living room and guest areas prioritised","Kitchen and guest bathroom refreshed","Floors vacuumed and mopped","Surfaces dusted and polished","Bins emptied, fresh liners fitted","Final walkthrough with you","Priority rebooking line"]},
 {id:"eco-clean",name:"Eco Green Cleaning",cat:"Home Cleaning",img:"svc-eco",price:1799,hrs:3,rating:4.9,reviews:1105,bookings:5230,
  blurb:"Plant-based, fragrance-light products that are gentle on children, pets and allergies, with the same SparkleClean shine.",
  inc:["Certified plant-based products only","No harsh bleach or ammonia","Microfibre-only dusting system","HEPA-filter vacuuming","Allergy-aware bedroom routine","Pet-safe floor finish","Refillable bottles, zero single-use plastic","Product list shared before arrival"]},
 {id:"kitchen-deep",name:"Kitchen Deep Clean",cat:"Kitchen & Bath",img:"svc-kitchen",price:1299,hrs:2,rating:4.9,reviews:2644,bookings:11230,
  blurb:"Grease, grime and burnt-on splashes gone: hob, chimney hood, tiles, sink and counters degreased and polished to a food-safe shine.",
  inc:["Hob and burner degreasing","Chimney hood exterior and filters","Backsplash tiles scrubbed","Sink descaled and polished","Countertops sanitised","Cabinet fronts wiped","Fridge exterior and handles","Floor scrubbed and mopped"]},
 {id:"bathroom-deep",name:"Bathroom Deep Clean",cat:"Kitchen & Bath",img:"svc-bathroom",price:999,hrs:1.5,rating:4.9,reviews:3102,bookings:14870,pop:1,
  blurb:"Limescale, soap scum and grout stains tackled head-on. Tiles, fittings and glass restored, with a hospital-grade disinfection finish.",
  inc:["Tile and grout scrubbing","Shower glass descaled","Toilet deep-sanitised inside and out","Basin and taps polished","Mirror streak-free finish","Exhaust fan dusted","Drain covers cleaned","Disinfection fogging finish"]},
 {id:"chimney-cabinet",name:"Kitchen Cabinet & Chimney Care",cat:"Kitchen & Bath",img:"svc-chimney",price:1599,hrs:2.5,rating:4.8,reviews:977,bookings:4410,
  blurb:"Inside-out cabinet detailing plus a full chimney service: filters soaked, grease traps emptied and every shelf relined and organised.",
  inc:["All cabinets emptied and wiped inside","Shelf liners replaced","Chimney filters soaked and degreased","Grease trap emptied and washed","Items returned in organised order","Expiry check on stored foods","Handles and hinges polished","Pantry labelling on request"]},
 {id:"fridge-appliance",name:"Fridge & Appliance Cleaning",cat:"Kitchen & Bath",img:"svc-fridge",price:799,hrs:1,rating:4.8,reviews:1533,bookings:7280,
  blurb:"Fridge, microwave, oven and washing machine cleaned inside and out, seals sanitised and odours neutralised.",
  inc:["Fridge emptied, shelves washed","Door seals sanitised","Microwave steam-cleaned","Oven interior degreased","Washing machine drum cycle","Gasket mould treatment","Exteriors polished","Odour neutralising finish"]},
 {id:"sofa-carpet",name:"Sofa & Carpet Shampoo",cat:"Specialist",img:"svc-sofa",price:1799,hrs:2.5,rating:4.9,reviews:1876,bookings:7960,pop:1,
  blurb:"Hot-water extraction lifts deep dirt, dust mites and stains from sofas, carpets and rugs, leaving them fresh and fast-drying.",
  inc:["Hot-water extraction machine wash","Stain pre-treatment included","Dust-mite treatment","Cushions cleaned both sides","Carpet edges and under furniture","Fabric-safe shampoo, pH balanced","Fast-dry finish, usable in 3-4 hours","Pet odour neutraliser on request"]},
 {id:"window-glass",name:"Window & Glass Cleaning",cat:"Specialist",img:"svc-window",price:899,hrs:1.5,rating:4.8,reviews:1240,bookings:5640,
  blurb:"Streak-free panes inside and out where safely reachable, plus tracks, frames, mirrors and glass partitions polished clear.",
  inc:["Interior panes streak-free","Exterior panes where safely reachable","Tracks vacuumed and wiped","Frames and sills washed","Mirrors and glass partitions","Shower screens descaled","Balcony glass railings","Rain-spot treatment"]},
 {id:"floor-polish",name:"Floor Scrub & Polish",cat:"Specialist",img:"svc-floor",price:2199,hrs:3.5,rating:4.8,reviews:893,bookings:3870,
  blurb:"Machine scrubbing for tile, marble and mosaic floors: ingrained dirt lifted, grout brightened and a protective polish applied.",
  inc:["Rotary machine scrubbing","Grout lines brightened","Marble-safe pH neutral products","Corner and edge hand detailing","Protective polish coat","Skirting wiped down","Furniture moved and replaced","Slip-safe matte or gloss finish"]},
 {id:"disinfection",name:"Disinfection & Sanitising",cat:"Specialist",img:"svc-disinfect",price:2499,hrs:2,rating:4.9,reviews:1345,bookings:6120,
  blurb:"Full-home fogging and high-touch sanitising with food-safe disinfectant, ideal after illness, travel or a house full of guests.",
  inc:["Whole-home ULV fogging","High-touch points hand-sanitised","Kitchen and bathroom focus pass","Food-safe, child-safe formula","No residue, no rinsing needed","Ventilation guidance after service","Certificate of disinfection","Same-day slots available"]},
 {id:"bedroom-linen",name:"Bedroom & Bed Linen Refresh",cat:"Specialist",img:"svc-bedroom",price:1099,hrs:1.5,rating:4.9,reviews:1018,bookings:4760,
  blurb:"Hotel-crisp beds and a calm, dust-free bedroom: mattress vacuumed, linen changed and ironed, wardrobe fronts polished.",
  inc:["Mattress vacuumed both sides","Fresh linen fitted and ironed","Pillows fluffed and cases changed","Wardrobe fronts and mirrors polished","Bedside surfaces sanitised","Under-bed vacuumed","Curtains shaken and steamed","Lavender pillow mist finish"]},
 {id:"office-cleaning",name:"Office Cleaning",cat:"Commercial",img:"svc-office",price:2999,hrs:4,rating:4.9,reviews:764,bookings:3420,
  blurb:"Desks, meeting rooms, washrooms and pantry kept client-ready, with after-hours slots so your team never works around us.",
  inc:["Workstations dusted and sanitised","Meeting rooms reset and polished","Washrooms deep-cleaned","Pantry and kitchenette care","Glass partitions streak-free","Floors vacuumed and mopped","Waste segregated and removed","After-hours and weekend slots"]},
 {id:"post-construction",name:"Post-Construction Clean",cat:"Commercial",img:"svc-construction",price:5499,hrs:8,rating:4.8,reviews:612,bookings:2640,
  blurb:"Cement dust, paint splashes and debris cleared after renovation, with a three-stage clean that makes a new space move-in ready.",
  inc:["Debris and dust removal stage","Paint and adhesive spot removal","Tile and floor machine scrub","Window and frame detailing","Kitchen and bathroom fit-out clean","Vent and AC grille dusting","Final polish and inspection walkthrough","Waste bagging included"]},
 {id:"laundry",name:"Laundry Wash & Fold",cat:"Laundry & Care",img:"svc-laundry",price:649,hrs:2,rating:4.8,reviews:2087,bookings:9870,
  blurb:"Up to 8 kg washed, dried and crisply folded at your home with colour sorting and fabric-appropriate cycles.",
  inc:["Up to 8 kg per visit","Colour and fabric sorting","Stain pre-treatment","Gentle cycle for delicates","Dried and crisply folded","Bed linen and towels included","Your detergent or ours","Wardrobe-ready stacking"]},
 {id:"ironing",name:"Ironing & Pressing",cat:"Laundry & Care",img:"svc-ironing",price:499,hrs:1.5,rating:4.9,reviews:1674,bookings:8140,
  blurb:"Up to 20 garments steam-ironed and hung or folded, from office shirts to delicate sarees and panjabis.",
  inc:["Up to 20 garments per visit","Steam iron for a crisp finish","Saree and panjabi specialists","Delicate fabric settings","Hung or folded, your choice","Minor button tightening free","Same-day return in core areas","Weekly plan discounts available"]}
];
const svcById=id=>SERVICES.find(s=>s.id===id);

const ADDONS=[
 {id:"fridge-inside",name:"Inside fridge clean",desc:"Shelves, drawers and seals sanitised",price:499},
 {id:"oven-inside",name:"Inside oven degrease",desc:"Racks soaked, interior degreased",price:399},
 {id:"balcony",name:"Balcony wash",desc:"Floor scrubbed, railing and drain cleared",price:599},
 {id:"laundry-load",name:"Extra laundry load",desc:"One more wash, dry and fold cycle",price:349},
 {id:"ironing-10",name:"Ironing 10 pieces",desc:"Steam-ironed and hung",price:299},
 {id:"pet-hair",name:"Pet hair treatment",desc:"Sofas, carpets and bedding de-haired",price:449},
 {id:"eco-products",name:"Eco product upgrade",desc:"Plant-based range for the whole visit",price:199},
 {id:"extra-bathroom",name:"Extra bathroom",desc:"One additional bathroom deep-cleaned",price:699},
 {id:"window-tracks",name:"Window tracks detail",desc:"Tracks vacuumed and hand-wiped",price:399},
 {id:"fogging",name:"Disinfection fogging",desc:"Whole-home sanitising fog finish",price:999}];

const CLEANERS=[
 {id:"sharmin",name:"Sharmin Akter",img:"cleaner-1",role:"Senior Home Specialist",rating:4.98,jobs:1240,years:6,rate:450,
  areas:["Dhanmondi","Lalmatia","Mohammadpur"],specs:["Deep Cleaning","Kitchen","Eco Green"],langs:"Bangla, English",badge:"Top Rated",
  bio:"Sharmin leads our Dhanmondi team and is famous for kitchens that look brand new. Families request her by name for Eid and pre-guest cleans."},
 {id:"farhana",name:"Farhana Islam",img:"cleaner-2",role:"Home Care Specialist",rating:4.96,jobs:1085,years:5,rate:420,
  areas:["Gulshan","Banani","Baridhara"],specs:["Regular Home","Bedroom & Linen","Laundry"],langs:"Bangla, English",badge:"Customer Favourite",
  bio:"Farhana's hotel-crisp beds and calm, methodical routine have made her the most rebooked cleaner in Gulshan and Banani."},
 {id:"arif",name:"Arif Hossain",img:"cleaner-3",role:"Floor & Carpet Technician",rating:4.94,jobs:960,years:7,rate:480,
  areas:["Mirpur","Uttara","Tejgaon"],specs:["Sofa & Carpet","Floor Polish","Post-Construction"],langs:"Bangla",badge:"Machine Expert",
  bio:"Arif runs our extraction and rotary machines. If a carpet stain can come out, Arif is the person who will get it out."},
 {id:"tanvir",name:"Tanvir Ahmed",img:"cleaner-4",role:"Commercial Cleaning Lead",rating:4.95,jobs:890,years:6,rate:460,
  areas:["Motijheel","Tejgaon","Eskaton"],specs:["Office Cleaning","Disinfection","Window & Glass"],langs:"Bangla, English",badge:"Team Lead",
  bio:"Tanvir leads after-hours office teams across Motijheel and Tejgaon, with a checklist discipline clients describe as military."},
 {id:"rumana",name:"Rumana Khatun",img:"cleaner-5",role:"Housekeeping Specialist",rating:4.97,jobs:1310,years:8,rate:440,
  areas:["Bashundhara R/A","Badda","Aftabnagar"],specs:["Regular Home","Move-In / Out","Deep Cleaning"],langs:"Bangla",badge:"Top Rated",
  bio:"Eight years with SparkleClean and over 1,300 homes cleaned. Rumana trains every new recruit in the Bashundhara zone."},
 {id:"nasrin",name:"Nasrin Sultana",img:"cleaner-6",role:"Detail Cleaning Specialist",rating:4.93,jobs:845,years:4,rate:400,
  areas:["Khilgaon","Rampura","Badda"],specs:["Bathroom","Kitchen","Ironing"],langs:"Bangla",badge:"",
  bio:"Nasrin is our grout-and-glass perfectionist. Bathrooms she finishes regularly earn five-star reviews mentioning the shine."},
 {id:"priya",name:"Priya Das",img:"cleaner-7",role:"Eco Cleaning Specialist",rating:4.96,jobs:720,years:4,rate:430,
  areas:["Dhanmondi","Eskaton","Wari"],specs:["Eco Green","Disinfection","Regular Home"],langs:"Bangla, English",badge:"Eco Certified",
  bio:"Priya heads our eco range and knows exactly which plant-based product handles which surface, safe for babies and pets."},
 {id:"rahima",name:"Rahima Begum",img:"cleaner-8",role:"Senior Housekeeper",rating:4.99,jobs:1520,years:10,rate:470,
  areas:["Old Dhaka","Wari","Jatrabari"],specs:["Deep Cleaning","Move-In / Out","Laundry"],langs:"Bangla",badge:"Most Experienced",
  bio:"A decade of spotless homes across Old Dhaka. Rahima's move-out cleans have a perfect record with landlord inspections."},
 {id:"sohel",name:"Sohel Rana",img:"cleaner-9",role:"Specialist Technician",rating:4.92,jobs:680,years:5,rate:450,
  areas:["Uttara","Mirpur","Bashundhara R/A"],specs:["Post-Construction","Floor Polish","Window & Glass"],langs:"Bangla, English",badge:"",
  bio:"Sohel handles our toughest jobs: post-renovation dust, marble floors and high glass, always with safety gear and a smile."},
 {id:"shathi",name:"Shathi Akter",img:"cleaner-10",role:"Home Care Specialist",rating:4.95,jobs:790,years:5,rate:410,
  areas:["Mohammadpur","Shyamoli","Lalmatia"],specs:["Regular Home","Bedroom & Linen","Ironing"],langs:"Bangla",badge:"Rising Star",
  bio:"Shathi's folding and ironing are legendary among Mohammadpur clients, and her weekly-plan families never miss a visit."}];
const cleanerById=id=>CLEANERS.find(c=>c.id===id);

const REVIEWS=[
 {name:"Nusrat Jahan",area:"Dhanmondi",service:"Deep Cleaning",rating:5,text:"Booked a deep clean before Eid and the flat genuinely sparkled. Sharmin's team even cleaned inside the kitchen cupboards. Worth every taka."},
 {name:"Tanmoy Barua",area:"Uttara",service:"Sofa & Carpet Shampoo",rating:5,text:"Our sofa had two years of toddler stains. Arif's extraction machine brought the colour back. It dried by evening, exactly as promised."},
 {name:"Farzana Rahman",area:"Gulshan",service:"Weekly Plan",rating:5,text:"Farhana comes every Thursday and I no longer think about cleaning at all. Beds like a hotel, kitchen spotless, same trusted face."},
 {name:"Imran Chowdhury",area:"Banani",service:"Move-Out Cleaning",rating:5,text:"Landlord returned my full deposit and asked who cleaned the place. The photo report they sent me was a brilliant touch."},
 {name:"Sabrina Akter",area:"Mirpur",service:"Bathroom Deep Clean",rating:5,text:"The grout in our bathroom was black. Now it is white again. I did not know that was even possible without re-tiling."},
 {name:"Rafid Hasan",area:"Bashundhara R/A",service:"Office Cleaning",rating:5,text:"After-hours office cleaning three times a week. Clients keep complimenting how fresh the office smells in the morning."},
 {name:"Mitu Chakraborty",area:"Lalmatia",service:"Eco Green Cleaning",rating:5,text:"With a newborn at home I wanted zero harsh chemicals. Priya explained every product and the flat still came out gleaming."},
 {name:"Arman Siddique",area:"Mohammadpur",service:"Same-Day Express",rating:4,text:"Booked at noon, cleaner arrived by 3, guests at 7 thought we had renovated. Fast, polite and thorough."}];

const PLANS=[
 {id:"weekly",name:"Weekly",freq:"Every week",visits:4.33,save:25,desc:"For busy families and pet homes that want a permanently fresh flat.",
  perks:["Same trusted cleaner every visit","Free eco product upgrade","Priority same-day rescheduling","Free fridge clean every month","Pause anytime, no lock-in"]},
 {id:"biweekly",name:"Every 2 Weeks",freq:"Fortnightly",visits:2.17,save:15,desc:"Our most popular rhythm: deep enough to stay ahead of dust and grime.",
  perks:["Same trusted cleaner every visit","Free window tracks detail monthly","Flexible rescheduling up to 12h before","Seasonal deep-clean discount 20%","Pause anytime, no lock-in"],pop:1},
 {id:"monthly",name:"Monthly",freq:"Once a month",visits:1,save:10,desc:"A monthly detail clean to reset the home, perfect alongside your own routine.",
  perks:["Detail-focused monthly visit","Free balcony wash quarterly","Flexible rescheduling up to 12h before","Add extra visits at plan price","Pause anytime, no lock-in"]}];

const PROMOS={
 SPARKLE20:{type:"pct",value:20,cap:800,label:"20% off, up to ৳800"},
 FIRSTCLEAN:{type:"pct",value:15,cap:500,label:"15% off your first clean, up to ৳500"},
 EIDREADY:{type:"flat",value:300,min:3000,label:"৳300 off orders of ৳3,000 or more"}};

const POSTS=[
 {id:"monsoon-cleaning",title:"Monsoon-Proof Your Dhaka Flat: A Room-by-Room Guide",img:"blog-room",cat:"Home Care",mins:6,date:"2026-12-18",
  excerpt:"Humidity, muddy footprints and musty cupboards: how our senior cleaners keep Dhaka homes fresh through the rainy months.",
  body:["Dhaka's monsoon is beautiful outside and brutal inside. Humidity climbs past 90 percent, shoes track in grit from flooded lanes, and closed cupboards start to smell like a forgotten gym bag. The good news: a few habits keep a flat fresh all season.",
  "Start at the door. A washable mat inside and outside the entrance, plus a small shoe rack, stops most grit before it reaches your floors. Shake mats out twice a week and mop the entry tiles with a vinegar solution to cut the slippery film humidity leaves behind.",
  "In the kitchen, monsoon grease mixes with moisture and clings to chimney filters. Soak filters in hot soapy water fortnightly, and wipe cabinet fronts weekly before the film sets. A small bowl of baking soda in the fridge absorbs the musty smell that creeps in during long power cuts.",
  "Bathrooms need airflow more than products. Run the exhaust fan for twenty minutes after every shower, squeegee glass and tiles, and treat grout with a baking soda paste monthly. If black spots appear in corners, that is mould taking hold: scrub, disinfect and keep the door ajar.",
  "Bedrooms and wardrobes are where monsoon quietly wins. Air mattresses on a sunny morning, rotate stored clothes, and place silica gel packs in drawers. Our Eco Green team uses plant-based anti-mould sprays that are safe around children and leave no harsh smell.",
  "Finally, schedule one proper deep clean mid-monsoon. Fans, vents and AC filters collect a paste of dust and moisture that spreads through the flat every time they run. A two-hour visit in July saves weeks of sneezing in August."]},
 {id:"deep-vs-regular",title:"Deep Clean vs Regular Clean: Which Does Your Home Need?",img:"svc-deep",cat:"Guides",mins:5,date:"2026-12-10",
  excerpt:"They sound similar but solve different problems. Here is the honest breakdown our booking team gives every caller.",
  body:["It is the question we hear most: what actually happens in a deep clean that a regular clean does not cover? The short answer is time and reach. A regular clean maintains a home that is already in good shape; a deep clean resets one that has slipped.",
  "A regular visit covers the visible layer: dusting reachable surfaces, vacuuming, mopping, kitchen counters, bathroom basics, beds and bins. It is designed to be repeated weekly or fortnightly, so nothing ever gets ahead of you.",
  "A deep clean goes where routine cleaning cannot: skirting boards, door frames, ceiling fans, inside cupboards, grout lines, behind appliances and window tracks. Our deep teams carry ladders, grout brushes and degreasers that a regular visit simply does not need.",
  "Choose a deep clean if you are moving in, hosting a big event, returning from a long trip, or if it has been more than three months since the home was detailed. Choose regular if the home is already maintained and you want it to stay that way.",
  "Many SparkleClean families do both: one deep clean to reset, then a weekly or fortnightly plan at up to 25 percent off to hold the standard. The first deep clean makes every regular visit faster and more effective."]},
 {id:"bathroom-grout",title:"White Grout Again: Bathroom Restoration Without Re-Tiling",img:"svc-bathroom",cat:"Home Care",mins:4,date:"2026-11-28",
  excerpt:"Black grout is not permanent. Our bathroom specialists share the exact process behind 14,000 restored bathrooms.",
  body:["Grout is porous, which is why it darkens: it drinks soap, hard-water minerals and mildew deep into its surface. Surface wiping never reaches the stain, which is why most bathrooms look tired even when they are cleaned weekly.",
  "Our bathroom teams start with a dwell treatment: an alkaline cleaner sits on grout lines for fifteen minutes to break down soap scum, followed by a stiff brush worked along every line. Stubborn sections get a second pass with a steam head.",
  "Limescale on taps and shower glass needs the opposite chemistry: a mild acid descaler, applied carefully and rinsed fast so chrome stays bright. The difference between a good and bad bathroom clean is usually this step done patiently.",
  "Once grout is white again, sealing matters. A grout sealer coat, reapplied yearly, stops stains soaking back in and makes weekly cleaning dramatically easier. Ask for it during any Bathroom Deep Clean booking.",
  "Between visits, keep a squeegee in the shower and run the exhaust fan after bathing. Five minutes of dryness a day is worth more than an hour of scrubbing a month."]},
 {id:"ironing-guide",title:"Crisp Shirts, Happy Mornings: The SparkleClean Ironing Method",img:"blog-iron",cat:"Laundry & Care",mins:4,date:"2026-11-15",
  excerpt:"Steam, sequence and temperature: how our laundry specialists press everything from office shirts to delicate sarees.",
  body:["A well-ironed shirt is mostly sequence. Our specialists press collar first, then cuffs, sleeves, shoulders and finally the body, so finished sections never get creased again while you work.",
  "Temperature is fabric-specific. Cotton shirts take high steam happily; panjabis with embroidery and sarees with zari work need a pressing cloth and medium heat. Polyester blends scorch at cotton settings, which is why we sort before the iron even warms up.",
  "Steam does the real work. A burst of steam relaxes fibres so the iron glides instead of dragging, and hanging garments immediately after pressing lets them set wrinkle-free as they cool.",
  "For weekly-plan families, ironing pairs perfectly with laundry: one visit washes, folds and presses up to twenty garments, and the wardrobe is simply ready every morning.",
  "One home tip: iron shirts slightly damp from the line rather than bone dry. You will use less steam, less time and get a sharper finish."]}];

const FAQS=[
 {q:"How do I book a cleaning?",a:"Choose a service, pick a date and time slot, add any extras and confirm. Booking takes under two minutes online, and you receive a booking reference instantly. You can also call us at +880 1700-000000 between 8 AM and 10 PM."},
 {q:"Are your cleaners background-checked?",a:"Yes. Every SparkleClean professional passes identity verification, reference checks and our in-house training programme before their first visit. They arrive in uniform with a photo ID card you can verify against your booking."},
 {q:"Do I need to provide cleaning supplies?",a:"No. Our teams bring professional-grade products and equipment, including vacuums and steam machines where needed. If you prefer your own products or our eco range, just note it during booking."},
 {q:"What is the re-clean guarantee?",a:"If any part of your clean does not meet the standard, tell us within 48 hours and we return to re-clean those areas free of charge. It is that simple."},
 {q:"How do I pay?",a:"Pay by bKash, Nagad or card when you book, or choose cash after the service. For prepaid bookings only a 20 percent advance is charged at booking; the balance is due after your clean."},
 {q:"Can I reschedule or cancel?",a:"Yes, free of charge up to 12 hours before your slot, directly from your dashboard. Inside 12 hours a ৳200 rescheduling fee applies so we can reassign your cleaner fairly."},
 {q:"Can I request the same cleaner every time?",a:"Absolutely. Favourite any cleaner on their profile and choose them during booking. Weekly and fortnightly plans keep the same trusted cleaner by default."},
 {q:"Which areas do you cover?",a:"We currently serve 20 Dhaka neighbourhoods including Dhanmondi, Gulshan, Banani, Uttara, Mirpur and Bashundhara R/A. Use the area checker on our Areas page to confirm your neighbourhood and travel fee."},
 {q:"What if something is damaged during cleaning?",a:"Every visit is covered by our care guarantee. Report any damage within 48 hours with a photo and we repair, replace or reimburse fairly after a quick review."},
 {q:"Do you clean on Fridays and holidays?",a:"Yes, we operate seven days a week including Fridays. Eid and public holiday slots are limited and book out early, so we recommend reserving ahead."}];

/* ---------------- auth + favourites ---------------- */
const users=()=>store.get("users",[]);
const session=()=>store.get("session",null);
const currentUser=()=>users().find(u=>u.email===session())||null;
const favServices=()=>store.get("favServices",[]);
const favCleaners=()=>store.get("favCleaners",[]);
function toggleFav(kind,id){
 const key=kind==="service"?"favServices":"favCleaners";
 let list=store.get(key,[]);
 const on=list.includes(id);
 list=on?list.filter(x=>x!==id):[...list,id];
 store.set(key,list);
 toast(on?"Removed from favourites.":"Saved to favourites.");
 return !on;
}
function requireAuth(next){
 if(currentUser())return true;
 toast("Please log in to continue.");
 setTimeout(()=>location.href="login.html?next="+encodeURIComponent(next||location.pathname.split("/").pop()),700);
 return false;
}

/* ---------------- chrome ---------------- */
function toast(msg){
 let box=$("#toasts"); if(!box){box=document.createElement("div");box.id="toasts";document.body.appendChild(box)}
 const t=document.createElement("div");t.className="toast";t.innerHTML="<span>✦</span><span>"+esc(msg)+"</span>";
 box.appendChild(t);setTimeout(()=>t.remove(),3400);
}
function openModal(html){
 let bg=$("#modalBg");
 if(!bg){bg=document.createElement("div");bg.id="modalBg";bg.className="modal-bg";
  bg.innerHTML='<div class="modal" id="modalBox"></div>';document.body.appendChild(bg);
  bg.addEventListener("click",e=>{if(e.target===bg)closeModal()})}
 $("#modalBox").innerHTML=html;bg.classList.add("open");
}
function closeModal(){const bg=$("#modalBg");if(bg)bg.classList.remove("open")}
const logoSvg='<span class="mark"><svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2z" fill="#ffb020"/><circle cx="19" cy="18" r="2.4" fill="#b8e6da"/><circle cx="5" cy="19" r="1.6" fill="#ffffff"/></svg></span>';
function header(active){
 const u=currentUser();
 const links=[["services.html","Services"],["plans.html","Plans"],["cleaners.html","Cleaners"],["areas.html","Areas"],["blog.html","Blog"],["about.html","About"]];
 return `<header class="site"><div class="wrap nav">
  <a class="logo" href="index.html">${logoSvg}<span>Sparkle<em>Clean</em></span></a>
  <nav id="mainNav">${links.map(([h,l])=>`<a href="${h}" class="${active===h?"on":""}">${l}</a>`).join("")}</nav>
  <div class="spacer"></div>
  <button class="iconbtn" id="themeBtn" title="Toggle dark / light" aria-label="Toggle theme">◐</button>
  ${u?`<a class="btn ghost small hide-m" href="dashboard.html">Hi, ${esc(u.name.split(" ")[0])}</a>`
     :`<a class="btn ghost small hide-m" href="login.html">Log in</a>`}
  <a class="btn small" href="booking.html">Book now</a>
  <button class="iconbtn burger" id="burgerBtn" aria-label="Menu">☰</button>
 </div></header>`;
}
function footer(){
 return `<footer class="site"><div class="wrap">
  <div class="cols">
   <div><a class="logo" href="index.html">${logoSvg}<span>Sparkle<em>Clean</em></span></a>
    <p style="margin-top:14px;max-width:320px">Dhaka's trusted home and office cleaning service. Background-checked professionals, transparent ৳ pricing and a 48-hour re-clean guarantee on every visit.</p>
    <p style="margin-top:14px">House 12, Road 5, Dhanmondi<br>Dhaka 1205, Bangladesh</p></div>
   <div><h4>Services</h4>${SERVICES.slice(0,6).map(s=>`<a href="service.html?id=${s.id}">${esc(s.name)}</a>`).join("")}<a href="services.html">All services →</a></div>
   <div><h4>Company</h4><a href="about.html">About us</a><a href="cleaners.html">Our cleaners</a><a href="plans.html">Recurring plans</a><a href="areas.html">Service areas</a><a href="blog.html">Blog</a><a href="faq.html">FAQ</a><a href="contact.html">Contact</a></div>
   <div><h4>Get in touch</h4>
    <a href="tel:+8801700000000">+880 1700-000000</a>
    <a href="mailto:hello@sparkleclean.example">hello@sparkleclean.example</a>
    <p style="margin-top:10px">Open 7 days, 8 AM – 10 PM</p>
    <p style="margin-top:10px">We accept bKash, Nagad, card and cash after service.</p>
    <a class="btn small" style="margin-top:16px" href="booking.html">Book a clean</a></div>
  </div>
  <div class="base"><span>© 2026 SparkleClean. All rights reserved.</span>
  <span>48-hour re-clean guarantee · Background-checked team</span></div>
 </div></footer>`;
}
function render(active,html){$("#app").innerHTML=header(active)+html+footer();bindChrome()}
function bindChrome(){
 const tb=$("#themeBtn");
 if(tb)tb.onclick=()=>{const cur=document.documentElement.dataset.theme==="dark"?"light":"dark";
  document.documentElement.dataset.theme=cur;store.set("theme",cur);toast(cur==="dark"?"Dark theme on.":"Light theme on.")};
 const bb=$("#burgerBtn");if(bb)bb.onclick=()=>$("#mainNav").classList.toggle("open");
}
function bubbles(n){
 let s='<div class="bubbles" aria-hidden="true">';
 const pos=[[4,18,54],[10,64,30],[88,14,66],[94,58,36],[70,84,24],[26,86,20],[55,8,26],[38,30,16]];
 for(let i=0;i<(n||8);i++){const p=pos[i%pos.length];
  s+=`<i style="left:${p[0]}%;top:${p[1]}%;width:${p[2]}px;height:${p[2]}px;animation-delay:${i*.7}s"></i>`}
 return s+"</div>";
}
function svcCard(s){
 const fav=favServices().includes(s.id);
 return `<article class="card svc">
  <div class="ph"><a href="service.html?id=${s.id}"><img src="${img(s.img)}" alt="${esc(s.name)}" loading="lazy"></a>
   ${s.pop?'<span class="tag">Popular</span>':""}
   <button class="fav ${fav?"on":""}" data-fav-service="${s.id}" title="Save to favourites" aria-label="Save ${esc(s.name)}">${fav?"♥":"♡"}</button></div>
  <div class="bd"><span class="cat">${esc(s.cat)}</span>
   <h3><a href="service.html?id=${s.id}" style="color:inherit">${esc(s.name)}</a></h3>
   <p>${esc(s.blurb)}</p>
   <div class="meta"><span><span class="stars">${stars(s.rating)}</span> <b>${s.rating.toFixed(1)}</b> (${s.reviews.toLocaleString()})</span>
   <span>◷ <b>${s.hrs} hrs</b></span><span>✓ <b>${s.bookings.toLocaleString()}</b> bookings</span></div>
   <div class="ft"><div class="price"><small>from</small>${taka(s.price)}</div>
   <a class="btn teal small" href="booking.html?service=${s.id}">Book</a></div>
  </div></article>`;
}
function bindFavButtons(root){
 (root||document).querySelectorAll("[data-fav-service]").forEach(b=>b.onclick=()=>{
  const on=toggleFav("service",b.dataset.favService);
  b.classList.toggle("on",on);b.textContent=on?"♥":"♡"});
 (root||document).querySelectorAll("[data-fav-cleaner]").forEach(b=>b.onclick=()=>{
  const on=toggleFav("cleaner",b.dataset.favCleaner);
  b.classList.toggle("on",on);
  if(b.dataset.label)b.textContent=on?"♥ Following":"♡ Follow"});
}
function reviewCard(r){
 return `<article class="card review"><span class="stars">${stars(r.rating)}</span>
  <p>“${esc(r.text)}”</p>
  <div class="who"><span class="avatar">${initials(r.name)}</span>
  <div><b>${esc(r.name)}</b><small>${esc(r.area)} · ${esc(r.service)}</small></div></div></article>`;
}
function ctaBand(){
 return `<section><div class="wrap"><div class="cta-band">${bubbles(6)}
  <h2>Ready for a home that sparkles?</h2>
  <p>Book in under two minutes. Background-checked cleaners, transparent pricing and our 48-hour re-clean guarantee on every single visit. First clean? Use code <b>FIRSTCLEAN</b> for 15% off.</p>
  <div class="flex"><a class="btn" href="booking.html">Book your clean</a>
  <a class="btn ghost" style="color:#fff;border-color:rgba(255,255,255,.6)" href="plans.html">See recurring plans</a></div>
 </div></div></section>`;
}

/* ---------------- home ---------------- */
function viewHome(){
 const popular=SERVICES.filter(s=>s.pop).slice(0,6);
 const topCleaners=[...CLEANERS].sort((a,b)=>b.rating-a.rating).slice(0,4);
 render("index.html",`
 <div class="hero">${bubbles(8)}<div class="wrap hero-in">
  <div><span class="eyebrow">✦ Dhaka's trusted cleaning service</span>
   <h1>A home that <span class="hl">sparkles</span>, without lifting a finger.</h1>
   <p class="sub">Background-checked professional cleaners, transparent ৳ pricing and a 48-hour re-clean guarantee. Book a one-time deep clean or a weekly plan in under two minutes.</p>
   <div class="flex"><a class="btn" href="booking.html">Book a clean</a>
   <a class="btn ghost" href="services.html">Browse 20 services</a></div>
   <div class="trustrow">
    <div><b>52,000+</b><span>homes cleaned</span></div>
    <div><b>4.9 / 5</b><span>from 18,400 reviews</span></div>
    <div><b>20 areas</b><span>across Dhaka</span></div>
    <div><b>48 hrs</b><span>re-clean guarantee</span></div>
   </div></div>
  <div class="hero-img"><img src="${img("hero")}" alt="SparkleClean team cleaning a bright modern home">
   <div class="float-card fc1"><span style="font-size:1.5rem">🛡️</span><div><b>Background-checked</b>Every cleaner, every visit</div></div>
   <div class="float-card fc2"><div><span class="stars">★★★★★</span><b>4.9 average rating</b>18,400+ verified reviews</div></div>
  </div>
 </div></div>
 <div class="wrap bookbar"><form class="card" id="quickBook">
   <div class="field"><label for="qbService">What needs cleaning?</label>
    <select id="qbService">${SERVICES.map(s=>`<option value="${s.id}">${esc(s.name)} — from ${taka(s.price)}</option>`).join("")}</select></div>
   <div class="field"><label for="qbArea">Your area</label>
    <select id="qbArea">${AREAS.map(a=>`<option>${a.name}</option>`).join("")}</select></div>
   <div class="field"><label for="qbDate">Preferred date</label>
    <input type="date" id="qbDate" min="${todayStr()}" value="${todayStr()}"></div>
   <button class="btn" type="submit">Check price & book →</button>
 </form></div>
 <section><div class="wrap">
  <span class="eyebrow">Most booked</span><h2>Popular services this month</h2>
  <p class="lead mb">Flat, honest pricing with no surprises. Every service includes professional products, equipment and our re-clean guarantee.</p>
  <div class="grid g3 mt">${popular.map(svcCard).join("")}</div>
  <div class="center mt"><a class="btn ghost" href="services.html">View all 20 services</a></div>
 </div></section>
 <section style="background:var(--surface2)"><div class="wrap">
  <span class="eyebrow">How it works</span><h2>Spotless in four simple steps</h2>
  <div class="grid steps mt">
   ${[["1","Pick your service","Choose from 20 services or a recurring plan, with flat pricing shown upfront."],
      ["2","Choose date & time","Same-day slots in core areas, seven days a week including Fridays."],
      ["3","We clean, you relax","A background-checked professional arrives in uniform with all products and equipment."],
      ["4","Rate & rebook","Pay by bKash, Nagad, card or cash. Not thrilled? We re-clean free within 48 hours."]]
     .map(([n,t,d])=>`<div class="card step"><div class="n">${n}</div><h3>${t}</h3><p>${d}</p></div>`).join("")}
  </div>
  <div class="grid g3 mt">
   ${[["🛡️","Background-checked team","Identity verification, reference checks and in-house training before any cleaner's first visit."],
      ["✦","48-hour re-clean guarantee","Anything missed? We return and re-clean those areas completely free of charge."],
      ["💳","Transparent ৳ pricing","The price you see is the price you pay. No hidden charges, ever, and pay after service if you prefer."]]
     .map(([i,t,d])=>`<div class="card guarantee"><div class="ic">${i}</div><div><h3>${t}</h3><p>${d}</p></div></div>`).join("")}
  </div>
 </div></section>
 <section><div class="wrap">
  <span class="eyebrow">Meet the team</span><h2>Cleaners Dhaka families ask for by name</h2>
  <p class="lead mb">Favourite a cleaner and request them on every booking. Weekly plans keep the same trusted face.</p>
  <div class="grid g4 mt">${topCleaners.map(cleanerCard).join("")}</div>
  <div class="center mt"><a class="btn ghost" href="cleaners.html">Meet all 10 cleaners</a></div>
 </div></section>
 <section style="background:var(--surface2)"><div class="wrap">
  <span class="eyebrow">Recurring plans</span><h2>Never think about cleaning again</h2>
  <p class="lead mb">Weekly plans save 25%, fortnightly 15% and monthly 10% — same trusted cleaner, pause anytime, no lock-in.</p>
  <div class="grid g3 mt">${PLANS.map(planCard).join("")}</div>
 </div></section>
 <section><div class="wrap">
  <span class="eyebrow">Reviews</span><h2>Loved across Dhaka</h2>
  <div class="grid g4 mt">${REVIEWS.slice(0,4).map(reviewCard).join("")}</div>
 </div></section>
 <section style="background:var(--surface2)"><div class="wrap">
  <span class="eyebrow">From the blog</span><h2>Cleaning wisdom from our team</h2>
  <div class="grid g3 mt">${POSTS.slice(0,3).map(postCard).join("")}</div>
 </div></section>
 ${ctaBand()}`);
 bindFavButtons();
 $("#quickBook").onsubmit=e=>{e.preventDefault();
  const s=$("#qbService").value,a=$("#qbArea").value,d=$("#qbDate").value;
  location.href=`booking.html?service=${s}&area=${encodeURIComponent(a)}&date=${d}`};
}
function cleanerCard(c){
 const fav=favCleaners().includes(c.id);
 return `<article class="card cleaner">
  <div class="ph"><img src="${img(c.img)}" alt="${esc(c.name)}, SparkleClean professional" loading="lazy"></div>
  <div class="bd">${c.badge?`<span class="badge">${esc(c.badge)}</span>`:""}
   <h3 style="margin-top:6px">${esc(c.name)}</h3><div class="role">${esc(c.role)}</div>
   <div class="stats"><div><b>${c.rating.toFixed(2)} ★</b>rating</div>
   <div><b>${c.jobs.toLocaleString()}</b>jobs done</div><div><b>${c.years} yrs</b>experience</div></div>
   <div class="pills">${c.specs.map(s=>`<span>${esc(s)}</span>`).join("")}</div>
   <div class="flex" style="justify-content:center">
    <a class="btn teal small" href="booking.html?cleaner=${c.id}">Book with ${esc(c.name.split(" ")[0])}</a>
    <button class="chip ${fav?"on":""}" data-fav-cleaner="${c.id}" data-label="1">${fav?"♥ Following":"♡ Follow"}</button>
   </div></div></article>`;
}
function planCard(p){
 return `<article class="card plan ${p.pop?"pop":""}">
  ${p.pop?'<span class="save">Most popular</span>':`<span class="save">Save ${p.save}%</span>`}
  <h3>${esc(p.name)}</h3><p style="color:var(--muted);margin-top:6px">${esc(p.desc)}</p>
  <div style="margin:16px 0 4px"><span class="big-price">−${p.save}%</span> <span style="color:var(--muted)">on every visit</span></div>
  <ul>${p.perks.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
  <a class="btn ${p.pop?"":"teal"}" href="plans.html?plan=${p.id}">Calculate my price</a></article>`;
}
function postCard(p){
 return `<article class="card post"><a href="article.html?id=${p.id}"><img src="${img(p.img)}" alt="${esc(p.title)}" loading="lazy"></a>
  <div class="bd"><span class="cat" style="color:var(--teal2);font-weight:700;font-size:.8rem;text-transform:uppercase">${esc(p.cat)} · ${p.mins} min read</span>
  <h3><a href="article.html?id=${p.id}" style="color:inherit">${esc(p.title)}</a></h3><p>${esc(p.excerpt)}</p>
  <a href="article.html?id=${p.id}"><b>Read article →</b></a></div></article>`;
}

/* ---------------- services ---------------- */
function viewServices(){
 render("services.html",`<div class="wrap pagehead">
  <span class="eyebrow">All services</span><h1>Cleaning services & prices</h1>
  <p class="lead">20 professional services with flat, transparent pricing. Search, filter and sort to find exactly what your home needs.</p>
  <div class="toolbar">
   <div class="grow"><input type="search" id="svcSearch" aria-label="Search services"></div>
   <select id="svcSort" aria-label="Sort services">
    <option value="popular">Most popular</option><option value="price-low">Price: low to high</option>
    <option value="price-high">Price: high to low</option><option value="rating">Highest rated</option>
    <option value="duration">Quickest first</option></select>
   <div class="seg" role="group" aria-label="View mode">
    <button id="viewGrid" class="on">▦ Grid</button><button id="viewList">☰ List</button></div>
  </div>
  <div class="chiprow" id="svcCats">
   <button class="chip on" data-cat="All">All services</button>
   ${CATS.map(c=>`<button class="chip" data-cat="${c}">${c}</button>`).join("")}
   <button class="chip" data-cat="__fav">♥ My favourites</button>
  </div>
  <p id="svcCount" style="color:var(--muted);margin:14px 0"></p>
  <div class="grid g3" id="svcGrid" style="padding-bottom:56px"></div>
 </div>${ctaBand()}`);
 let cat="All";
 const draw=()=>{
  const q=$("#svcSearch").value.trim().toLowerCase(), sort=$("#svcSort").value;
  let list=SERVICES.filter(s=>(cat==="All"||(cat==="__fav"?favServices().includes(s.id):s.cat===cat))&&
   (!q||(s.name+" "+s.cat+" "+s.blurb).toLowerCase().includes(q)));
  if(sort==="price-low")list.sort((a,b)=>a.price-b.price);
  else if(sort==="price-high")list.sort((a,b)=>b.price-a.price);
  else if(sort==="rating")list.sort((a,b)=>b.rating-a.rating||b.reviews-a.reviews);
  else if(sort==="duration")list.sort((a,b)=>a.hrs-b.hrs);
  else list.sort((a,b)=>b.bookings-a.bookings);
  $("#svcCount").textContent=list.length+" service"+(list.length===1?"":"s")+" found";
  $("#svcGrid").innerHTML=list.length?list.map(svcCard).join(""):
   `<div class="empty" style="grid-column:1/-1"><div class="big">🧹</div>
    <h3>No services match that search</h3><p>Try a different keyword or category.</p></div>`;
  bindFavButtons($("#svcGrid"));
 };
 $("#svcSearch").oninput=draw; $("#svcSort").onchange=draw;
 $$("#svcCats .chip").forEach(ch=>ch.onclick=()=>{
  $$("#svcCats .chip").forEach(x=>x.classList.remove("on"));ch.classList.add("on");cat=ch.dataset.cat;draw()});
 $("#viewGrid").onclick=()=>{$("#svcGrid").classList.remove("listview");
  $("#viewGrid").classList.add("on");$("#viewList").classList.remove("on")};
 $("#viewList").onclick=()=>{$("#svcGrid").classList.add("listview");
  $("#viewList").classList.add("on");$("#viewGrid").classList.remove("on")};
 draw();
}
function priceFor(s,sqft,bed,bath){
 let p=s.price+Math.max(0,sqft-1000)*0.9+Math.max(0,bed-2)*300+Math.max(0,bath-1)*400;
 return Math.round(p/10)*10;
}
function viewService(){
 const s=svcById(qs.get("id"))||SERVICES[0];
 const related=SERVICES.filter(x=>x.cat===s.cat&&x.id!==s.id).slice(0,3);
 const fav=favServices().includes(s.id);
 const sizes=[[700,1,1,"Studio / 1 bed"],[1000,2,1,"2 bed flat"],[1400,3,2,"3 bed flat"],[2000,4,3,"4 bed / duplex"]];
 render("services.html",`<div class="wrap pagehead">
  <p style="color:var(--muted)"><a href="services.html">Services</a> › ${esc(s.cat)} › <b>${esc(s.name)}</b></p>
  <div class="detail mt"><div>
   <img class="heroimg" src="${img(s.img)}" alt="${esc(s.name)}">
   <span class="eyebrow mt">${esc(s.cat)}</span>
   <h1 style="font-size:clamp(1.8rem,3.6vw,2.6rem)">${esc(s.name)}</h1>
   <div class="meta mt" style="font-size:1rem">
    <span><span class="stars">${stars(s.rating)}</span> <b>${s.rating.toFixed(1)}</b> · ${s.reviews.toLocaleString()} reviews</span>
    <span>◷ <b>~${s.hrs} hours</b></span><span>✓ <b>${s.bookings.toLocaleString()}</b> bookings completed</span></div>
   <p class="lead mt">${esc(s.blurb)}</p>
   <h2 class="mt">What's included</h2>
   <ul class="checklist">${s.inc.map(i=>`<li>${esc(i)}</li>`).join("")}</ul>
   <h2 class="mt">Price by home size</h2>
   <div class="card" style="padding:8px 20px"><table>
    <tr><th>Home</th><th>Size</th><th>Price</th></tr>
    ${sizes.map(([sq,b,ba,l])=>`<tr><td><b>${l}</b></td><td>${sq.toLocaleString()} sq ft · ${b} bed · ${ba} bath</td><td><b>${taka(priceFor(s,sq,b,ba))}</b></td></tr>`).join("")}
   </table></div>
   <p style="color:var(--muted);margin-top:10px">Exact price is confirmed in the booking flow based on your home. Travel is free in Dhanmondi and Lalmatia.</p>
   <h2 class="mt">Recent reviews</h2>
   <div class="grid g2 mt">${REVIEWS.filter(r=>r.service.toLowerCase().includes(s.name.split(" ")[0].toLowerCase())).concat(REVIEWS).slice(0,2).map(reviewCard).join("")}</div>
  </div>
  <aside class="card summary">
   <div class="price" style="font-size:1.6rem"><small>from</small>${taka(s.price)}</div>
   <div class="srow"><span>Duration</span><b>~${s.hrs} hours</b></div>
   <div class="srow"><span>Products & equipment</span><b>Included</b></div>
   <div class="srow"><span>Re-clean guarantee</span><b>48 hours</b></div>
   <div class="srow"><span>Payment</span><b>bKash · Nagad · Card · Cash</b></div>
   <div class="field mt"><label for="sdDate">Pick a date</label>
    <input type="date" id="sdDate" min="${todayStr()}" value="${todayStr()}"></div>
   <a class="btn" id="sdBook" style="width:100%;margin-top:16px" href="booking.html?service=${s.id}">Book this service</a>
   <button class="btn ghost" style="width:100%;margin-top:10px" data-fav-service="${s.id}">${fav?"♥ Saved to favourites":"♡ Save to favourites"}</button>
   <p class="note mt">First clean? Use code <b>FIRSTCLEAN</b> at checkout for 15% off up to ৳500.</p>
  </aside></div>
  ${related.length?`<section><h2>You may also need</h2><div class="grid g3 mt">${related.map(svcCard).join("")}</div></section>`:""}
 </div>${ctaBand()}`);
 bindFavButtons();
 $("#sdDate").onchange=e=>{$("#sdBook").href=`booking.html?service=${s.id}&date=${e.target.value}`};
 const favBtn=$("[data-fav-service]");
 if(favBtn)favBtn.addEventListener("click",()=>setTimeout(()=>{
  favBtn.textContent=favServices().includes(s.id)?"♥ Saved to favourites":"♡ Save to favourites"},0));
}

/* ---------------- cleaners ---------------- */
function viewCleaners(){
 render("cleaners.html",`<div class="wrap pagehead">
  <span class="eyebrow">Our team</span><h1>Meet your SparkleClean professionals</h1>
  <p class="lead">Every cleaner is background-checked, trained in-house and rated after every visit. Follow your favourites and request them by name.</p>
  <div class="toolbar">
   <div class="grow"><input type="search" id="clSearch" aria-label="Search cleaners"></div>
   <select id="clArea" aria-label="Filter by area"><option value="">All areas</option>
    ${AREAS.map(a=>`<option>${a.name}</option>`).join("")}</select>
   <select id="clSort" aria-label="Sort cleaners">
    <option value="rating">Highest rated</option><option value="jobs">Most jobs done</option>
    <option value="experience">Most experienced</option><option value="rate">Lowest hourly rate</option></select>
  </div>
  <p id="clCount" style="color:var(--muted);margin-bottom:16px"></p>
  <div class="grid g3" id="clGrid"></div>
  <section><h2>How we vet every cleaner</h2>
   <div class="grid g3 mt">
    ${[["🪪","Identity & background check","National ID verification, address confirmation and two reference checks before training begins."],
       ["🎓","Two-week training","Product safety, surface care, customer etiquette and our 60-point SparkleClean checklist, assessed on real homes."],
       ["⭐","Rated after every visit","Cleaners below 4.7 average get coaching and re-assessment. Our team average is 4.95 across 52,000 cleans."]]
      .map(([i,t,d])=>`<div class="card guarantee"><div class="ic">${i}</div><div><h3>${t}</h3><p>${d}</p></div></div>`).join("")}
   </div></section>
 </div>${ctaBand()}`);
 const draw=()=>{
  const q=$("#clSearch").value.trim().toLowerCase(), area=$("#clArea").value, sort=$("#clSort").value;
  let list=CLEANERS.filter(c=>(!area||c.areas.includes(area))&&
   (!q||(c.name+" "+c.role+" "+c.specs.join(" ")).toLowerCase().includes(q)));
  if(sort==="jobs")list.sort((a,b)=>b.jobs-a.jobs);
  else if(sort==="experience")list.sort((a,b)=>b.years-a.years);
  else if(sort==="rate")list.sort((a,b)=>a.rate-b.rate);
  else list.sort((a,b)=>b.rating-a.rating);
  $("#clCount").textContent=list.length+" cleaner"+(list.length===1?"":"s")+" available";
  $("#clGrid").innerHTML=list.length?list.map(c=>cleanerCard(c)+
   `<div class="card" style="padding:18px 20px;margin-top:-8px">
     <p style="color:var(--muted);font-size:.94rem">${esc(c.bio)}</p>
     <div class="meta mt"><span>📍 <b>${c.areas.join(", ")}</b></span><span>🗣 <b>${esc(c.langs)}</b></span>
     <span>💰 <b>${taka(c.rate)}/hr</b> plan rate</span></div></div>`).join(""):
   `<div class="empty" style="grid-column:1/-1"><div class="big">🧹</div><h3>No cleaners match</h3>
    <p>Try another area — our team covers 20 Dhaka neighbourhoods.</p></div>`;
  bindFavButtons($("#clGrid"));
 };
 $("#clSearch").oninput=draw;$("#clArea").onchange=draw;$("#clSort").onchange=draw;draw();
}

/* ---------------- plans + calculator ---------------- */
function planPrice(sqft,bed,bath,plan){
 const base=900+sqft*1.1+bed*250+bath*350;
 const perVisit=Math.round(base*(1-plan.save/100)/10)*10;
 return {base:Math.round(base/10)*10,perVisit,monthly:Math.round(perVisit*plan.visits/10)*10};
}
function viewPlans(){
 const startPlan=PLANS.find(p=>p.id===qs.get("plan"))||PLANS[1];
 render("plans.html",`<div class="wrap pagehead">
  <span class="eyebrow">Recurring plans</span><h1>A permanently clean home, for less</h1>
  <p class="lead">Same trusted cleaner, priority scheduling and up to 25% off every visit. Pause or cancel anytime — no lock-in, ever.</p>
  <div class="grid g3 mt">${PLANS.map(planCard).join("")}</div>
  <section><h2>Calculate your plan price</h2>
   <p class="lead mb">Slide to your home size and rooms. Prices update instantly and include products, equipment and travel in core areas.</p>
   <div class="calc">
    <div class="card panel">
     <div class="field"><label for="calcSqft">Home size: <b id="sqftOut">1,200</b> sq ft</label>
      <input type="range" id="calcSqft" min="500" max="3500" step="50" value="1200"></div>
     <div class="formgrid mt">
      <div class="field"><label>Bedrooms</label><div class="stepper">
       <button type="button" data-step="bed,-1" aria-label="Fewer bedrooms">−</button><b id="bedOut">3</b>
       <button type="button" data-step="bed,1" aria-label="More bedrooms">+</button></div></div>
      <div class="field"><label>Bathrooms</label><div class="stepper">
       <button type="button" data-step="bath,-1" aria-label="Fewer bathrooms">−</button><b id="bathOut">2</b>
       <button type="button" data-step="bath,1" aria-label="More bathrooms">+</button></div></div>
     </div>
     <div class="field mt"><label>How often?</label>
      <div class="chiprow" id="calcFreq">
       ${PLANS.map(p=>`<button type="button" class="chip ${p.id===startPlan.id?"on":""}" data-plan="${p.id}">${p.name} · save ${p.save}%</button>`).join("")}
      </div></div>
     <p class="note mt">Plan visits cover regular home cleaning. Deep cleans, sofa shampoo and other specialist services can be added to any visit at plan discount.</p>
    </div>
    <div class="calc-out">
     <h3 style="color:#fff" id="calcTitle"></h3>
     <div class="row"><span>One-time visit price</span><b id="calcBase"></b></div>
     <div class="row"><span>Your plan price per visit</span><b id="calcPer"></b></div>
     <div class="row"><span>Visits per month</span><b id="calcVisits"></b></div>
     <div class="row"><span>Monthly total</span><span class="total" id="calcMonthly"></span></div>
     <div class="row"><span>You save every month</span><b id="calcSave"></b></div>
     <button class="btn" id="calcBook" style="width:100%;margin-top:18px">Start this plan</button>
     <p style="color:#d7efec;font-size:.88rem;margin-top:12px">First visit is a deep-detail clean at the same plan price. Pause or cancel anytime from your dashboard.</p>
    </div>
   </div></section>
  <section><h2>Plan questions, answered</h2>
   <div class="mt">${[
    ["Can I pause my plan while travelling?","Yes. Pause from your dashboard for up to 60 days and your cleaner and discount are held for your return."],
    ["What if my regular cleaner is unavailable?","We send a vetted substitute at the same standard and notify you in advance. Your regular cleaner resumes next visit."],
    ["Can I add extras to a plan visit?","Any add-on — fridge, balcony, ironing, fogging — can be added during booking or by message up to the evening before, at your plan discount."]]
    .map(([q,a])=>`<div class="acc"><button type="button">${q}<span class="chev">▾</span></button><div class="body">${a}</div></div>`).join("")}
   </div></section>
 </div>${ctaBand()}`);
 let bed=3,bath=2,plan=startPlan;
 const draw=()=>{
  const sqft=+$("#calcSqft").value;
  $("#sqftOut").textContent=sqft.toLocaleString();$("#bedOut").textContent=bed;$("#bathOut").textContent=bath;
  const p=planPrice(sqft,bed,bath,plan);
  $("#calcTitle").textContent=plan.name+" plan · "+sqft.toLocaleString()+" sq ft · "+bed+" bed · "+bath+" bath";
  $("#calcBase").textContent=taka(p.base);
  $("#calcPer").textContent=taka(p.perVisit);
  $("#calcVisits").textContent=plan.visits.toFixed(plan.visits%1?2:0);
  $("#calcMonthly").textContent=taka(p.monthly);
  $("#calcSave").textContent=taka(Math.round((p.base-p.perVisit)*plan.visits/10)*10);
 };
 $("#calcSqft").oninput=draw;
 $$("[data-step]").forEach(b=>b.onclick=()=>{
  const [k,d]=b.dataset.step.split(",");const delta=+d;
  if(k==="bed")bed=Math.min(8,Math.max(1,bed+delta));else bath=Math.min(6,Math.max(1,bath+delta));
  draw()});
 $$("#calcFreq .chip").forEach(ch=>ch.onclick=()=>{
  $$("#calcFreq .chip").forEach(x=>x.classList.remove("on"));ch.classList.add("on");
  plan=PLANS.find(p=>p.id===ch.dataset.plan);draw()});
 $("#calcBook").onclick=()=>{
  const sqft=+$("#calcSqft").value;
  store.set("planDraft",{plan:plan.id,sqft,bed,bath});
  toast(plan.name+" plan selected — let's book your first visit.");
  setTimeout(()=>location.href=`booking.html?service=regular-home&plan=${plan.id}&sqft=${sqft}&bed=${bed}&bath=${bath}`,600)};
 $$(".acc button").forEach(b=>b.onclick=()=>b.parentElement.classList.toggle("open"));
 draw();
}

/* ---------------- areas ---------------- */
function viewAreas(){
 render("areas.html",`<div class="wrap pagehead">
  <span class="eyebrow">Coverage</span><h1>Where SparkleClean works</h1>
  <p class="lead">20 Dhaka neighbourhoods and growing. Check your area for travel fees and earliest availability.</p>
  <div class="card panel mt" style="max-width:760px">
   <h3>Check your area</h3>
   <div class="formgrid mt">
    <div class="field"><label for="areaInput">Neighbourhood</label>
     <input id="areaInput" list="areaList" aria-label="Your neighbourhood">
     <datalist id="areaList">${AREAS.map(a=>`<option value="${a.name}">`).join("")}</datalist></div>
    <div class="field"><label>&nbsp;</label><button class="btn teal" id="areaCheck" style="width:100%">Check coverage</button></div>
   </div>
   <div id="areaResult" class="mt"></div>
  </div>
  <section><h2>All covered areas</h2>
   <div class="area-grid mt">${AREAS.map(a=>`<div class="card area"><b>📍 ${a.name}</b>
    <small>${a.eta} availability</small>
    <span class="fee">${a.fee===0?"Free travel":"Travel "+taka(a.fee)}</span></div>`).join("")}
   </div></section>
  <section><div class="card panel" style="max-width:760px">
   <h2>Outside our coverage?</h2>
   <p class="lead mb">We expand where demand is highest. Join the waitlist and we will message you the week we launch in your neighbourhood.</p>
   <form id="waitForm" class="formgrid">
    <div class="field"><label for="waitArea">Your neighbourhood</label><input id="waitArea" required>
     <div class="ferr" id="waitAreaErr">Please enter your neighbourhood.</div></div>
    <div class="field"><label for="waitPhone">Mobile number</label><input id="waitPhone" inputmode="tel">
     <div class="ferr" id="waitPhoneErr">Enter a valid Bangladeshi mobile number (01XXXXXXXXX).</div></div>
    <button class="btn" type="submit">Join the waitlist</button>
   </form></div></section>
 </div>${ctaBand()}`);
 const check=()=>{
  const v=$("#areaInput").value.trim();
  const a=AREAS.find(x=>x.name.toLowerCase()===v.toLowerCase());
  $("#areaResult").innerHTML=!v?"":
   a?`<div class="note">✅ <b>Great news — we cover ${esc(a.name)}.</b> ${a.eta} availability,
      ${a.fee===0?"with free travel":"travel fee "+taka(a.fee)}.
      <a href="booking.html?area=${encodeURIComponent(a.name)}"><b>Book a clean in ${esc(a.name)} →</b></a></div>`
    :`<div class="note">🧹 We do not cover <b>${esc(v)}</b> yet. Join the waitlist below and we will
      message you as soon as we launch there. Nearest covered areas: Dhanmondi, Mirpur, Uttara.</div>`;
 };
 $("#areaCheck").onclick=check;
 $("#areaInput").addEventListener("keydown",e=>{if(e.key==="Enter")check()});
 $("#waitForm").onsubmit=e=>{e.preventDefault();
  const area=$("#waitArea").value.trim(),phone=$("#waitPhone").value.trim();
  const okArea=area.length>1, okPhone=/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,""));
  $("#waitAreaErr").classList.toggle("show",!okArea);
  $("#waitPhoneErr").classList.toggle("show",!okPhone);
  if(!okArea||!okPhone)return;
  const list=store.get("waitlist",[]);list.push({area,phone,at:Date.now()});store.set("waitlist",list);
  e.target.reset();toast("You're on the waitlist for "+area+". We'll message you at launch.")};
}

/* ---------------- booking wizard ---------------- */
function bookingTotals(d){
 const s=svcById(d.service)||SERVICES[0];
 const base=priceFor(s,d.sqft,d.bed,d.bath);
 const addons=d.addons.reduce((sum,id)=>{const a=ADDONS.find(x=>x.id===id);return sum+(a?a.price:0)},0);
 const travel=areaFee(d.area);
 const weekend=d.date&&[5,6].includes(new Date(d.date+"T00:00:00").getDay())?200:0;
 const plan=PLANS.find(p=>p.id===d.plan);
 const planSave=plan?Math.round((base+addons)*plan.save/100/10)*10:0;
 const total=base+addons+travel+weekend-planSave;
 return {s,base,addons,travel,weekend,plan,planSave,total};
}
function viewBooking(){
 const planDraft=store.get("planDraft",null);
 const d={
  service:svcById(qs.get("service"))?qs.get("service"):"regular-home",
  cleaner:cleanerById(qs.get("cleaner"))?qs.get("cleaner"):"",
  plan:PLANS.find(p=>p.id===qs.get("plan"))?qs.get("plan"):"",
  sqft:+(qs.get("sqft")||(planDraft?planDraft.sqft:1200)),
  bed:+(qs.get("bed")||(planDraft?planDraft.bed:3)),
  bath:+(qs.get("bath")||(planDraft?planDraft.bath:2)),
  homeType:"Apartment",
  date:qs.get("date")||todayStr(), slot:"",
  addons:[], area:AREAS.find(a=>a.name===qs.get("area"))?qs.get("area"):"Dhanmondi",
  name:"",phone:"",address:"",notes:""};
 const u=currentUser();
 if(u){d.name=u.name;d.phone=u.phone||"";if(u.area)d.area=u.area}
 let step=1;
 render("booking.html",`<div class="wrap pagehead">
  <span class="eyebrow">Book a clean</span><h1>Book your SparkleClean visit</h1>
  <p class="lead mb">Four quick steps. Your price updates live, and you only pay after the clean unless you choose otherwise.</p>
  <div class="wizard"><div>
   <div class="progress" id="bkProgress"></div>
   <div class="card panel" id="bkStep"></div>
  </div>
  <aside class="card summary" id="bkSummary"></aside></div>
 </div>`);
 const stepNames=["Service & home","Date & time","Extras & cleaner","Your details"];
 function drawSummary(){
  const t=bookingTotals(d);
  $("#bkSummary").innerHTML=`<h3>Your booking</h3>
   <div style="display:flex;gap:12px;align-items:center;margin-bottom:12px">
    <img src="${img(t.s.img)}" alt="" style="width:74px;height:58px;object-fit:cover;border-radius:12px">
    <div><b>${esc(t.s.name)}</b><br><small style="color:var(--muted)">${d.sqft.toLocaleString()} sq ft · ${d.bed} bed · ${d.bath} bath</small></div></div>
   ${d.plan?`<div class="srow"><span>Plan</span><b>${esc(t.plan.name)} (−${t.plan.save}%)</b></div>`:""}
   <div class="srow"><span>Service price</span><b>${taka(t.base)}</b></div>
   ${t.addons?`<div class="srow"><span>Add-ons (${d.addons.length})</span><b>${taka(t.addons)}</b></div>`:""}
   <div class="srow"><span>Travel (${esc(d.area)})</span><b>${t.travel===0?"Free":taka(t.travel)}</b></div>
   ${t.weekend?`<div class="srow"><span>Weekend slot</span><b>${taka(t.weekend)}</b></div>`:""}
   ${t.planSave?`<div class="srow"><span>Plan saving</span><b style="color:var(--ok)">−${taka(t.planSave)}</b></div>`:""}
   <div class="srow"><span>Date & time</span><b>${d.date?fmtDate(d.date):"—"}${d.slot?" · "+d.slot:""}</b></div>
   ${d.cleaner?`<div class="srow"><span>Cleaner</span><b>${esc(cleanerById(d.cleaner).name)}</b></div>`:""}
   <div class="srow total"><span>Total</span><b>${taka(t.total)}</b></div>
   <p class="note mt">🛡️ 48-hour re-clean guarantee included. Free rescheduling up to 12 hours before your slot.</p>`;
  $("#bkProgress").innerHTML=stepNames.map((n,i)=>
   `<div class="${i+1<step?"done":i+1===step?"now":""}"><i></i>${i+1}. ${n}</div>`).join("");
 }
 function navButtons(backLabel,nextLabel){
  return `<div class="flex mt" style="justify-content:space-between">
   ${step>1?`<button class="btn ghost" id="bkBack">← ${backLabel||"Back"}</button>`:"<span></span>"}
   <button class="btn" id="bkNext">${nextLabel||"Continue →"}</button></div>`;
 }
 function drawStep(){
  drawSummary();
  const box=$("#bkStep");
  if(step===1){
   box.innerHTML=`<h2>What are we cleaning?</h2>
    <div class="field mt"><label for="bkService">Service</label>
     <select id="bkService">${SERVICES.map(s=>`<option value="${s.id}" ${s.id===d.service?"selected":""}>${esc(s.name)} — from ${taka(s.price)}</option>`).join("")}</select></div>
    <div class="field mt"><label>Recurring plan (optional)</label>
     <div class="chiprow" id="bkPlan">
      <button type="button" class="chip ${!d.plan?"on":""}" data-plan="">One-time</button>
      ${PLANS.map(p=>`<button type="button" class="chip ${d.plan===p.id?"on":""}" data-plan="${p.id}">${p.name} · save ${p.save}%</button>`).join("")}
     </div></div>
    <div class="formgrid mt">
     <div class="field"><label for="bkHomeType">Home type</label>
      <select id="bkHomeType">${["Apartment","Duplex","Studio","Office","House"].map(h=>`<option ${h===d.homeType?"selected":""}>${h}</option>`).join("")}</select></div>
     <div class="field"><label for="bkSqft">Home size: <b id="bkSqftOut">${d.sqft.toLocaleString()}</b> sq ft</label>
      <input type="range" id="bkSqft" min="400" max="4000" step="50" value="${d.sqft}"></div>
     <div class="field"><label>Bedrooms</label><div class="stepper">
      <button type="button" data-bstep="bed,-1">−</button><b id="bkBed">${d.bed}</b>
      <button type="button" data-bstep="bed,1">+</button></div></div>
     <div class="field"><label>Bathrooms</label><div class="stepper">
      <button type="button" data-bstep="bath,-1">−</button><b id="bkBath">${d.bath}</b>
      <button type="button" data-bstep="bath,1">+</button></div></div>
    </div>${navButtons()}`;
   $("#bkService").onchange=e=>{d.service=e.target.value;drawSummary()};
   $$("#bkPlan .chip").forEach(ch=>ch.onclick=()=>{d.plan=ch.dataset.plan;drawStep()});
   $("#bkHomeType").onchange=e=>d.homeType=e.target.value;
   $("#bkSqft").oninput=e=>{d.sqft=+e.target.value;$("#bkSqftOut").textContent=d.sqft.toLocaleString();drawSummary()};
   $$("[data-bstep]").forEach(b=>b.onclick=()=>{
    const [k,delta]=b.dataset.bstep.split(",");
    if(k==="bed")d.bed=Math.min(8,Math.max(1,d.bed+ +delta));else d.bath=Math.min(6,Math.max(1,d.bath+ +delta));
    $("#bkBed").textContent=d.bed;$("#bkBath").textContent=d.bath;drawSummary()});
  }
  if(step===2){
   box.innerHTML=`<h2>When shall we come?</h2>
    <div class="field mt" style="max-width:320px"><label for="bkDate">Date</label>
     <input type="date" id="bkDate" min="${todayStr()}" value="${d.date}">
     <div class="ferr" id="bkDateErr">Please choose a date from today onwards.</div></div>
    <div class="field mt"><label>Arrival time</label>
     <div class="slots" id="bkSlots"></div>
     <div class="ferr" id="bkSlotErr">Please pick an arrival time.</div></div>
    <p class="note mt">Your cleaner arrives within 30 minutes of the slot start. Friday and Saturday slots carry a ৳200 weekend fee, shown in your summary.</p>
    ${navButtons()}`;
   const drawSlots=()=>{
    $("#bkSlots").innerHTML=SLOTS.map(s=>{
     const full=slotFull(d.date,s);
     return `<button type="button" class="slot ${d.slot===s?"on":""} ${full?"full":""}" data-slot="${s}" ${full?"disabled":""}>${s}<small>${full?"Fully booked":"Available"}</small></button>`}).join("");
    $$("#bkSlots .slot:not(.full)").forEach(b=>b.onclick=()=>{
     d.slot=b.dataset.slot;$("#bkSlotErr").classList.remove("show");drawSlots();drawSummary()});
   };
   drawSlots();
   $("#bkDate").onchange=e=>{
    if(e.target.value<todayStr()){$("#bkDateErr").classList.add("show");return}
    $("#bkDateErr").classList.remove("show");d.date=e.target.value;
    if(d.slot&&slotFull(d.date,d.slot))d.slot="";
    drawSlots();drawSummary()};
  }
  if(step===3){
   const favs=favCleaners().map(cleanerById).filter(Boolean);
   box.innerHTML=`<h2>Make it even better</h2>
    <p class="lead mb">Optional extras, added to the same visit.</p>
    <div class="grid g2">${ADDONS.map(a=>`
     <label class="addon ${d.addons.includes(a.id)?"on":""}">
      <input type="checkbox" data-addon="${a.id}" ${d.addons.includes(a.id)?"checked":""}>
      <span class="grow"><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></span>
      <b>${taka(a.price)}</b></label>`).join("")}</div>
    <div class="field mt"><label for="bkCleaner">Cleaner preference</label>
     <select id="bkCleaner"><option value="">First available (recommended)</option>
      ${favs.length?`<optgroup label="Your favourites">${favs.map(c=>`<option value="${c.id}" ${d.cleaner===c.id?"selected":""}>${esc(c.name)} · ${c.rating.toFixed(2)} ★</option>`).join("")}</optgroup>`:""}
      <optgroup label="All cleaners">${CLEANERS.map(c=>`<option value="${c.id}" ${d.cleaner===c.id?"selected":""}>${esc(c.name)} · ${c.rating.toFixed(2)} ★ · ${c.areas.join(", ")}</option>`).join("")}</optgroup>
     </select>
     <small>We confirm your cleaner by SMS before the visit. If they are unavailable we assign an equally rated professional.</small></div>
    ${navButtons()}`;
   $$("[data-addon]").forEach(cb=>cb.onchange=()=>{
    const id=cb.dataset.addon;
    d.addons=cb.checked?[...d.addons,id]:d.addons.filter(x=>x!==id);
    cb.closest(".addon").classList.toggle("on",cb.checked);drawSummary()});
   $("#bkCleaner").onchange=e=>{d.cleaner=e.target.value;drawSummary()};
  }
  if(step===4){
   box.innerHTML=`<h2>Where are we heading?</h2>
    <form id="bkForm" novalidate><div class="formgrid mt">
     <div class="field"><label for="bkName">Your name</label><input id="bkName" value="${esc(d.name)}" autocomplete="name">
      <div class="ferr" id="bkNameErr">Please enter your name.</div></div>
     <div class="field"><label for="bkPhone">Mobile number</label><input id="bkPhone" value="${esc(d.phone)}" inputmode="tel" autocomplete="tel">
      <div class="ferr" id="bkPhoneErr">Enter a valid Bangladeshi mobile number (01XXXXXXXXX).</div></div>
     <div class="field"><label for="bkArea">Area</label>
      <select id="bkArea">${AREAS.map(a=>`<option ${a.name===d.area?"selected":""}>${a.name}</option>`).join("")}</select></div>
     <div class="field"><label for="bkAddress">Full address</label><input id="bkAddress" value="${esc(d.address)}" autocomplete="street-address">
      <div class="ferr" id="bkAddressErr">Please enter your house, road and block.</div></div>
    </div>
    <div class="field mt"><label for="bkNotes">Notes for your cleaner (optional)</label>
     <textarea id="bkNotes" rows="3">${esc(d.notes)}</textarea>
     <small>Gate code, parking, pets at home, focus areas — anything that helps.</small></div>
    ${navButtons("Back","Continue to checkout →")}</form>`;
   $("#bkArea").onchange=e=>{d.area=e.target.value;drawSummary()};
  }
  const back=$("#bkBack");if(back)back.onclick=()=>{step--;drawStep();window.scrollTo({top:0,behavior:"smooth"})};
  const next=$("#bkNext");
  if(next)next.onclick=()=>{
   if(step===2){
    if(!d.date||d.date<todayStr()){$("#bkDateErr").classList.add("show");return}
    if(!d.slot){$("#bkSlotErr").classList.add("show");toast("Please pick an arrival time.");return}
   }
   if(step===4){
    d.name=$("#bkName").value.trim();d.phone=$("#bkPhone").value.trim();
    d.address=$("#bkAddress").value.trim();d.notes=$("#bkNotes").value.trim();d.area=$("#bkArea").value;
    const okName=d.name.length>1, okPhone=/^01[3-9]\d{8}$/.test(d.phone.replace(/[\s-]/g,"")), okAddr=d.address.length>7;
    $("#bkNameErr").classList.toggle("show",!okName);
    $("#bkPhoneErr").classList.toggle("show",!okPhone);
    $("#bkAddressErr").classList.toggle("show",!okAddr);
    if(!okName||!okPhone||!okAddr){toast("Please fix the highlighted fields.");return}
    store.set("draft",d);
    location.href="checkout.html";return;
   }
   step++;drawStep();window.scrollTo({top:0,behavior:"smooth"});
  };
 }
 drawStep();
}

/* ---------------- checkout ---------------- */
function viewCheckout(){
 const d=store.get("draft",null);
 if(!d||!svcById(d.service)){
  render("booking.html",`<div class="wrap pagehead"><div class="empty">
   <div class="big">🧺</div><h2>No booking in progress</h2>
   <p>Start a booking and your checkout will appear here.</p>
   <a class="btn mt" href="booking.html">Book a clean</a></div></div>`);
  return;
 }
 let promo=null, method="bkash";
 const t=bookingTotals(d);
 const discount=()=>{
  if(!promo)return 0;
  const p=PROMOS[promo];
  return p.type==="pct"?Math.min(p.cap,Math.round(t.total*p.value/100/10)*10):p.value;
 };
 render("booking.html",`<div class="wrap pagehead">
  <span class="eyebrow">Checkout</span><h1>Review & confirm</h1>
  <p class="lead mb">Check the details, apply a promo code and choose how you would like to pay.</p>
  <div class="wizard"><div>
   <div class="card panel">
    <h2>Booking details</h2>
    <div class="srow"><span>Service</span><b>${esc(t.s.name)}${t.plan?" · "+esc(t.plan.name)+" plan":""}</b></div>
    <div class="srow"><span>Home</span><b>${esc(d.homeType)} · ${d.sqft.toLocaleString()} sq ft · ${d.bed} bed · ${d.bath} bath</b></div>
    <div class="srow"><span>Date & time</span><b>${fmtDate(d.date)} · ${esc(d.slot)}</b></div>
    <div class="srow"><span>Address</span><b>${esc(d.address)}, ${esc(d.area)}</b></div>
    <div class="srow"><span>Contact</span><b>${esc(d.name)} · ${esc(d.phone)}</b></div>
    ${d.cleaner?`<div class="srow"><span>Cleaner requested</span><b>${esc(cleanerById(d.cleaner).name)}</b></div>`:""}
    ${d.addons.length?`<div class="srow"><span>Add-ons</span><b>${d.addons.map(id=>esc(ADDONS.find(a=>a.id===id).name)).join(", ")}</b></div>`:""}
    ${d.notes?`<div class="srow"><span>Notes</span><b>${esc(d.notes)}</b></div>`:""}
    <a href="booking.html?service=${d.service}" class="btn ghost small mt">← Edit booking</a>
   </div>
   <div class="card panel mt">
    <h2>Promo code</h2>
    <div class="flex mt"><input id="promoInput" style="flex:1;min-width:200px" aria-label="Promo code">
     <button class="btn teal" id="promoApply" type="button">Apply</button></div>
    <div class="ferr" id="promoErr"></div>
    <p style="color:var(--muted);margin-top:12px">Try <b>SPARKLE20</b> for 20% off up to ৳800, or <b>FIRSTCLEAN</b> for 15% off your first clean.</p>
   </div>
   <div class="card panel mt">
    <h2>How would you like to pay?</h2>
    <div class="grid" style="gap:12px;margin-top:16px" id="payOpts">
     ${[["bkash","bKash","#e2136e","20% advance now, balance after your clean"],
        ["nagad","Nagad","#f6921e","20% advance now, balance after your clean"],
        ["card","Card","#0b5563","Visa, Mastercard or Amex — 20% advance now"],
        ["cash","Cash after service","#12805c","Pay your cleaner in cash once the job is done"]]
      .map(([id,name,color,desc])=>`
      <label class="payopt ${id===method?"on":""}">
       <input type="radio" name="pay" value="${id}" ${id===method?"checked":""}>
       <span class="paylogo" style="background:${color}">${name.split(" ")[0]}</span>
       <span class="grow"><b>${name}</b><small>${desc}</small></span></label>`).join("")}
    </div>
    <p class="note mt">We never ask for card numbers, PINs or wallet passwords on this website. For bKash, Nagad and card, a secure payment request is sent to your mobile after you confirm.</p>
   </div>
  </div>
  <aside class="card summary" id="coSummary"></aside></div>
 </div>`);
 function drawSummary(){
  const disc=discount(), grand=t.total-disc;
  const advance=method==="cash"?0:Math.round(grand*0.2/10)*10;
  $("#coSummary").innerHTML=`<h3>Price summary</h3>
   <div class="srow"><span>${esc(t.s.name)}</span><b>${taka(t.base)}</b></div>
   ${t.addons?`<div class="srow"><span>Add-ons</span><b>${taka(t.addons)}</b></div>`:""}
   <div class="srow"><span>Travel (${esc(d.area)})</span><b>${t.travel===0?"Free":taka(t.travel)}</b></div>
   ${t.weekend?`<div class="srow"><span>Weekend slot</span><b>${taka(t.weekend)}</b></div>`:""}
   ${t.planSave?`<div class="srow"><span>${esc(t.plan.name)} plan saving</span><b style="color:var(--ok)">−${taka(t.planSave)}</b></div>`:""}
   ${disc?`<div class="srow"><span>Promo ${esc(promo)}</span><b style="color:var(--ok)">−${taka(disc)}</b></div>`:""}
   <div class="srow total"><span>Total</span><b>${taka(grand)}</b></div>
   ${method==="cash"
     ?`<div class="srow"><span>Due after service</span><b>${taka(grand)}</b></div>`
     :`<div class="srow"><span>Advance due now (20%)</span><b>${taka(advance)}</b></div>
       <div class="srow"><span>Balance after service</span><b>${taka(grand-advance)}</b></div>`}
   <button class="btn" id="confirmBtn" style="width:100%;margin-top:16px">Confirm booking</button>
   <p style="color:var(--muted);font-size:.88rem;margin-top:12px;text-align:center">Free rescheduling up to 12 hours before your slot.</p>`;
  $("#confirmBtn").onclick=confirm;
 }
 function confirm(){
  const disc=discount(), grand=t.total-disc;
  const advance=method==="cash"?0:Math.round(grand*0.2/10)*10;
  const ref="SC-"+Math.random().toString(36).slice(2,8).toUpperCase();
  const booking={...d,id:uid(),ref,status:"Confirmed",promo:promo||"",discount:disc,
   total:grand,advance,method,createdAt:Date.now(),rating:0,
   email:session()||""};
  const bookings=store.get("bookings",[]);bookings.unshift(booking);store.set("bookings",bookings);
  store.set("draft",null);store.set("planDraft",null);
  const methodName={bkash:"bKash",nagad:"Nagad",card:"Card",cash:"Cash after service"}[method];
  render("booking.html",`<div class="wrap pagehead" style="max-width:760px">
   <div class="card panel center">
    <div class="success-ic">✓</div>
    <h1 style="font-size:2rem">Booking confirmed!</h1>
    <p class="lead" style="margin:12px auto">Thank you, ${esc(d.name.split(" ")[0])}. Your ${esc(t.s.name.toLowerCase())} is booked for
     <b>${fmtDate(d.date)}</b> at <b>${esc(d.slot)}</b> in ${esc(d.area)}.</p>
    <div class="refbox"><small style="color:var(--muted)">BOOKING REFERENCE</small><br><b>${ref}</b></div>
    <div style="text-align:left">
     <div class="srow"><span>Total</span><b>${taka(grand)}</b></div>
     <div class="srow"><span>Payment method</span><b>${methodName}</b></div>
     ${advance?`<div class="srow"><span>Advance due now</span><b>${taka(advance)}</b></div>
     <div class="srow"><span>Balance after service</span><b>${taka(grand-advance)}</b></div>`
     :`<div class="srow"><span>Due after service</span><b>${taka(grand)}</b></div>`}
    </div>
    <p class="note mt" style="text-align:left">📱 A confirmation SMS is on its way to <b>${esc(d.phone)}</b>.
     ${advance?"A secure payment request for the advance will arrive on the same number — please approve it within 2 hours to hold your slot.":""}
     Your cleaner will call 30 minutes before arrival.</p>
    <div class="flex mt" style="justify-content:center">
     <a class="btn" href="dashboard.html">View my bookings</a>
     <a class="btn ghost" href="services.html">Book another service</a>
    </div>
   </div></div>`);
  window.scrollTo({top:0});
 }
 $("#promoApply").onclick=()=>{
  const code=$("#promoInput").value.trim().toUpperCase();
  const err=$("#promoErr");
  if(!code){err.textContent="Enter a promo code first.";err.classList.add("show");return}
  const p=PROMOS[code];
  if(!p){err.textContent="That code is not valid. Check the spelling and try again.";err.classList.add("show");return}
  if(p.min&&t.total<p.min){err.textContent=code+" needs an order of "+taka(p.min)+" or more.";err.classList.add("show");return}
  promo=code;err.classList.remove("show");
  toast("Promo applied: "+p.label+".");drawSummary();
 };
 $$("#payOpts input").forEach(r=>r.onchange=()=>{
  method=r.value;
  $$("#payOpts .payopt").forEach(o=>o.classList.toggle("on",o.contains(r)));
  drawSummary()});
 drawSummary();
}

/* ---------------- about / contact / faq / blog ---------------- */
function viewAbout(){
 render("about.html",`<div class="wrap pagehead">
  <span class="eyebrow">About SparkleClean</span>
  <h1>We started SparkleClean so Dhaka could come home to clean.</h1>
  <div class="detail mt"><div>
   <p class="lead">In 2019 our founders, two Dhanmondi neighbours tired of unreliable help and mystery pricing, hired three cleaners, printed a one-page price list and promised something radical: the price you see is the price you pay, and if we miss a spot, we come back free.</p>
   <p class="lead mt">Seven years later SparkleClean employs 140+ background-checked professionals across 20 Dhaka neighbourhoods, has cleaned more than 52,000 homes and offices, and still answers the phone ourselves.</p>
   <div class="trustrow">
    <div><b>52,000+</b><span>cleans completed</span></div>
    <div><b>140+</b><span>trained professionals</span></div>
    <div><b>4.9 / 5</b><span>average rating</span></div>
    <div><b>96%</b><span>clients rebook</span></div>
   </div>
   <h2 class="mt">What we stand for</h2>
   <div class="grid g2 mt">
    ${[["🤝","Fair pay, always","Our cleaners earn above-market wages with weekly rest days, festival bonuses and health coverage. Happy cleaners clean better."],
       ["🧾","Honest pricing","Flat ৳ prices published for every service. The quote on this website is the amount on your invoice."],
       ["🌿","Safer products","Eco options for every service and full product transparency before we arrive."],
       ["🛡️","Accountability","Every visit is rated, every complaint answered within a day, every miss re-cleaned free within 48 hours."]]
      .map(([i,t,d])=>`<div class="card guarantee"><div class="ic">${i}</div><div><h3>${t}</h3><p>${d}</p></div></div>`).join("")}
   </div>
  </div>
  <aside><img src="${img("about-team")}" alt="SparkleClean team ready for a visit" style="border-radius:24px;width:100%;height:420px;object-fit:cover;box-shadow:var(--shadow)">
   <div class="card panel mt"><h3>Visit our office</h3>
    <p style="color:var(--muted);margin-top:8px">House 12, Road 5, Dhanmondi<br>Dhaka 1205<br><br>
    <a href="tel:+8801700000000">+880 1700-000000</a><br>
    <a href="mailto:hello@sparkleclean.example">hello@sparkleclean.example</a><br>
    Open 7 days, 8 AM – 10 PM</p>
    <a class="btn teal mt" href="cleaners.html">Meet the team</a></div></aside></div>
  <section><h2>Our journey</h2><div class="grid g4 mt">
   ${[["2019","Three cleaners, one neighbourhood","SparkleClean launches in Dhanmondi with a printed price list and a borrowed vacuum."],
      ["2021","Plans & the app era","Weekly plans launch; online booking replaces phone tag for thousands of families."],
      ["2023","Commercial division","Offices, restaurants and post-construction teams join, with after-hours scheduling."],
      ["2026","20 areas, 52,000 cleans","From Uttara to Old Dhaka, with eco products and a 4.9-star average across the city."]]
     .map(([y,t,d])=>`<div class="card step"><div class="n" style="width:auto;padding:0 16px;border-radius:999px;font-size:1rem">${y}</div><h3>${t}</h3><p>${d}</p></div>`).join("")}
  </div></section>
 </div>${ctaBand()}`);
}
function viewContact(){
 render("contact.html",`<div class="wrap pagehead">
  <span class="eyebrow">Contact</span><h1>Talk to a human</h1>
  <p class="lead mb">Questions about a booking, a plan or a stubborn stain? Message us and we reply within one working day, usually much faster.</p>
  <div class="detail"><div class="card panel">
   <form id="contactForm" novalidate>
    <div class="formgrid">
     <div class="field"><label for="ctName">Your name</label><input id="ctName" autocomplete="name">
      <div class="ferr" id="ctNameErr">Please enter your name.</div></div>
     <div class="field"><label for="ctPhone">Mobile number</label><input id="ctPhone" inputmode="tel">
      <div class="ferr" id="ctPhoneErr">Enter a valid Bangladeshi mobile number (01XXXXXXXXX).</div></div>
    </div>
    <div class="field mt"><label for="ctTopic">Topic</label>
     <select id="ctTopic"><option>Booking help</option><option>Recurring plan</option>
     <option>Feedback on a clean</option><option>Commercial enquiry</option><option>Join the team</option><option>Other</option></select></div>
    <div class="field mt"><label for="ctMsg">Message</label><textarea id="ctMsg" rows="5"></textarea>
     <div class="ferr" id="ctMsgErr">Please write a few words so we can help.</div></div>
    <button class="btn mt" type="submit">Send message</button>
   </form>
   <div id="contactDone"></div>
  </div>
  <aside>
   <div class="card panel"><h3>Call or visit</h3>
    <p style="color:var(--muted);margin-top:10px">📞 <a href="tel:+8801700000000">+880 1700-000000</a><br>
    ✉️ <a href="mailto:hello@sparkleclean.example">hello@sparkleclean.example</a><br>
    📍 House 12, Road 5, Dhanmondi, Dhaka 1205<br>
    🕗 Open 7 days, 8 AM – 10 PM</p></div>
   <div class="card panel mt"><h3>Quick answers</h3>
    <p style="color:var(--muted);margin-top:8px">Rescheduling, payment, coverage and guarantees are covered in our FAQ.</p>
    <a class="btn ghost mt" href="faq.html">Read the FAQ</a></div>
   <img src="${img("about-team")}" alt="SparkleClean team" class="mt" style="border-radius:20px;width:100%;height:220px;object-fit:cover">
  </aside></div>
 </div>${ctaBand()}`);
 $("#contactForm").onsubmit=e=>{e.preventDefault();
  const name=$("#ctName").value.trim(),phone=$("#ctPhone").value.trim(),msg=$("#ctMsg").value.trim();
  const okName=name.length>1,okPhone=/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,"")),okMsg=msg.length>4;
  $("#ctNameErr").classList.toggle("show",!okName);
  $("#ctPhoneErr").classList.toggle("show",!okPhone);
  $("#ctMsgErr").classList.toggle("show",!okMsg);
  if(!okName||!okPhone||!okMsg)return;
  const ref="MSG-"+Math.random().toString(36).slice(2,7).toUpperCase();
  const tickets=store.get("tickets",[]);
  tickets.push({ref,name,phone,topic:$("#ctTopic").value,msg,at:Date.now()});
  store.set("tickets",tickets);
  $("#contactForm").style.display="none";
  $("#contactDone").innerHTML=`<div class="center"><div class="success-ic">✉️</div>
   <h2>Message received</h2><p class="lead" style="margin:10px auto">Thanks, ${esc(name.split(" ")[0])}. We will reply to ${esc(phone)} within one working day.</p>
   <div class="refbox"><small style="color:var(--muted)">MESSAGE REFERENCE</small><br><b>${ref}</b></div>
   <a class="btn ghost" href="services.html">Browse services meanwhile</a></div>`;
 };
}
function viewFaq(){
 render("faq.html",`<div class="wrap pagehead" style="max-width:840px">
  <span class="eyebrow">FAQ</span><h1>Frequently asked questions</h1>
  <div class="toolbar"><div class="grow"><input type="search" id="faqSearch" aria-label="Search questions"></div></div>
  <div id="faqList"></div>
  <div class="card panel mt center"><h3>Still curious?</h3>
   <p style="color:var(--muted);margin:8px 0 16px">Our team answers 8 AM to 10 PM, seven days a week.</p>
   <a class="btn" href="contact.html">Contact us</a></div>
 </div>${ctaBand()}`);
 const draw=()=>{
  const q=$("#faqSearch").value.trim().toLowerCase();
  const list=FAQS.filter(f=>!q||(f.q+" "+f.a).toLowerCase().includes(q));
  $("#faqList").innerHTML=list.length?list.map(f=>
   `<div class="acc"><button type="button">${esc(f.q)}<span class="chev">▾</span></button>
    <div class="body">${esc(f.a)}</div></div>`).join(""):
   `<div class="empty"><div class="big">🔍</div><h3>No matching questions</h3><p>Try different words, or contact us directly.</p></div>`;
  $$("#faqList .acc button").forEach(b=>b.onclick=()=>b.parentElement.classList.toggle("open"));
 };
 $("#faqSearch").oninput=draw;draw();
}
function viewBlog(){
 render("blog.html",`<div class="wrap pagehead">
  <span class="eyebrow">Blog</span><h1>The SparkleClean journal</h1>
  <p class="lead mb">Practical home-care wisdom from the professionals who clean 52,000 Dhaka homes.</p>
  <div class="grid g2">${POSTS.map(postCard).join("")}</div>
 </div>${ctaBand()}`);
}
function viewArticle(){
 const p=POSTS.find(x=>x.id===qs.get("id"))||POSTS[0];
 const more=POSTS.filter(x=>x.id!==p.id).slice(0,3);
 render("blog.html",`<div class="wrap pagehead"><article class="article">
  <p style="color:var(--muted)"><a href="blog.html">Blog</a> › ${esc(p.cat)}</p>
  <h1 style="font-size:clamp(1.8rem,3.8vw,2.7rem);margin-top:12px">${esc(p.title)}</h1>
  <p style="color:var(--muted);margin-top:10px">${fmtDate(p.date)} · ${p.mins} min read · by the SparkleClean team</p>
  <img class="main" src="${img(p.img)}" alt="${esc(p.title)}">
  ${p.body.map((para,i)=>i===2?`<h3>The SparkleClean way</h3><p>${esc(para)}</p>`:`<p>${esc(para)}</p>`).join("")}
  <div class="card panel mt center"><h3>Want this done for you?</h3>
   <p style="color:var(--muted);margin:8px 0 16px">Book a professional clean in under two minutes.</p>
   <a class="btn" href="booking.html">Book a clean</a></div>
 </article>
 <section><h2>Keep reading</h2><div class="grid g3 mt">${more.map(postCard).join("")}</div></section>
 </div>${ctaBand()}`);
}

/* ---------------- auth ---------------- */
function authShell(title,sub,inner){
 render("login.html",`<div class="wrap pagehead">
  <div class="card auth"><div class="center" style="margin-bottom:8px">${logoSvg}</div>
  <h2>${title}</h2><p class="sub">${sub}</p>${inner}</div></div>`);
}
function viewSignup(){
 authShell("Create your account","Manage bookings, favourite cleaners and plan visits in one place.",`
  <form id="suForm" novalidate>
   <div class="field"><label for="suName">Full name</label><input id="suName" autocomplete="name">
    <div class="ferr" id="suNameErr">Please enter your name.</div></div>
   <div class="field"><label for="suEmail">Email</label><input id="suEmail" type="email" autocomplete="email">
    <div class="ferr" id="suEmailErr">Enter a valid email address.</div></div>
   <div class="field"><label for="suPhone">Mobile number</label><input id="suPhone" inputmode="tel" autocomplete="tel">
    <div class="ferr" id="suPhoneErr">Enter a valid Bangladeshi mobile number (01XXXXXXXXX).</div></div>
   <div class="field"><label for="suArea">Home area</label>
    <select id="suArea">${AREAS.map(a=>`<option>${a.name}</option>`).join("")}</select></div>
   <div class="field"><label for="suPw">Password</label><input id="suPw" type="password" autocomplete="new-password">
    <small>At least 8 characters.</small>
    <div class="ferr" id="suPwErr">Password must be at least 8 characters.</div></div>
   <button class="btn" style="width:100%" type="submit">Create account</button>
  </form>
  <p class="center mt" style="color:var(--muted)">Already have an account? <a href="login.html"><b>Log in</b></a></p>`);
 $("#suForm").onsubmit=e=>{e.preventDefault();
  const name=$("#suName").value.trim(),email=$("#suEmail").value.trim().toLowerCase(),
   phone=$("#suPhone").value.trim(),pw=$("#suPw").value;
  const okName=name.length>1,okEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
   okPhone=/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,"")),okPw=pw.length>=8;
  $("#suNameErr").classList.toggle("show",!okName);
  $("#suPhoneErr").classList.toggle("show",!okPhone);
  $("#suPwErr").classList.toggle("show",!okPw);
  const emailErr=$("#suEmailErr");
  if(!okEmail){emailErr.textContent="Enter a valid email address.";emailErr.classList.add("show")}
  else if(users().some(u=>u.email===email)){emailErr.textContent="An account with this email already exists. Try logging in.";emailErr.classList.add("show");return}
  else emailErr.classList.remove("show");
  if(!okName||!okEmail||!okPhone||!okPw)return;
  const salt=uid()+uid();
  const list=users();
  list.push({name,email,phone,area:$("#suArea").value,salt,hash:hashPw(pw,salt),created:Date.now()});
  store.set("users",list);store.set("session",email);
  toast("Welcome to SparkleClean, "+name.split(" ")[0]+"!");
  setTimeout(()=>location.href=qs.get("next")||"dashboard.html",700)};
}
function viewLogin(){
 authShell("Welcome back","Log in to manage your bookings and plans.",`
  <form id="liForm" novalidate>
   <div class="field"><label for="liEmail">Email</label><input id="liEmail" type="email" autocomplete="email">
    <div class="ferr" id="liEmailErr">Enter a valid email address.</div></div>
   <div class="field"><label for="liPw">Password</label><input id="liPw" type="password" autocomplete="current-password">
    <div class="ferr" id="liPwErr"></div></div>
   <button class="btn" style="width:100%" type="submit">Log in</button>
  </form>
  <p class="center mt"><a href="forgot.html">Forgot your password?</a></p>
  <p class="center" style="color:var(--muted);margin-top:8px">New to SparkleClean? <a href="signup.html"><b>Create an account</b></a></p>`);
 $("#liForm").onsubmit=e=>{e.preventDefault();
  const email=$("#liEmail").value.trim().toLowerCase(),pw=$("#liPw").value;
  const okEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  $("#liEmailErr").classList.toggle("show",!okEmail);
  if(!okEmail)return;
  const u=users().find(x=>x.email===email);
  const err=$("#liPwErr");
  if(!u){err.textContent="No account found for this email. Create one below.";err.classList.add("show");return}
  if(hashPw(pw,u.salt)!==u.hash){err.textContent="Incorrect password. Please try again.";err.classList.add("show");return}
  err.classList.remove("show");store.set("session",email);
  toast("Welcome back, "+u.name.split(" ")[0]+"!");
  setTimeout(()=>location.href=qs.get("next")||"dashboard.html",700)};
}
function viewForgot(){
 authShell("Reset your password","Enter your account email and we will send a 6-digit reset code.",`
  <form id="fgForm" novalidate>
   <div class="field"><label for="fgEmail">Email</label><input id="fgEmail" type="email" autocomplete="email">
    <div class="ferr" id="fgEmailErr">Enter a valid email address.</div></div>
   <button class="btn" style="width:100%" type="submit">Send reset code</button>
  </form>
  <div id="fgStep2"></div>
  <p class="center mt" style="color:var(--muted)">Remembered it? <a href="login.html"><b>Log in</b></a></p>`);
 $("#fgForm").onsubmit=e=>{e.preventDefault();
  const email=$("#fgEmail").value.trim().toLowerCase();
  const okEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  $("#fgEmailErr").classList.toggle("show",!okEmail);
  if(!okEmail)return;
  const u=users().find(x=>x.email===email);
  if(!u){toast("If an account exists for that email, a code is on its way.");return}
  const code=String(Math.floor(100000+Math.random()*900000));
  store.set("reset",{email,code,exp:Date.now()+10*60*1000});
  $("#fgStep2").innerHTML=`
   <div class="note mt">📩 <b>Message preview</b> — SparkleClean: your password reset code is <b>${code}</b>. It expires in 10 minutes.</div>
   <form id="fgForm2" class="mt" novalidate>
    <div class="field"><label for="fgCode">6-digit code</label><input id="fgCode" inputmode="numeric" maxlength="6">
     <div class="ferr" id="fgCodeErr">That code does not match or has expired.</div></div>
    <div class="field"><label for="fgPw">New password</label><input id="fgPw" type="password" autocomplete="new-password">
     <small>At least 8 characters.</small>
     <div class="ferr" id="fgPwErr">Password must be at least 8 characters.</div></div>
    <button class="btn teal" style="width:100%" type="submit">Set new password</button>
   </form>`;
  toast("Reset code sent to "+email+".");
  $("#fgForm2").onsubmit=ev=>{ev.preventDefault();
   const reset=store.get("reset",null);
   const okCode=reset&&reset.email===email&&reset.code===$("#fgCode").value.trim()&&reset.exp>Date.now();
   const pw=$("#fgPw").value, okPw=pw.length>=8;
   $("#fgCodeErr").classList.toggle("show",!okCode);
   $("#fgPwErr").classList.toggle("show",!okPw);
   if(!okCode||!okPw)return;
   const list=users();const user=list.find(x=>x.email===email);
   user.salt=uid()+uid();user.hash=hashPw(pw,user.salt);
   store.set("users",list);store.set("reset",null);
   toast("Password updated. Please log in with your new password.");
   setTimeout(()=>location.href="login.html",800)};
 };
}

/* ---------------- dashboard ---------------- */
function bookingStatus(b){
 if(b.status==="Cancelled")return "Cancelled";
 if(b.date<todayStr())return "Completed";
 return "Confirmed";
}
function viewDashboard(){
 if(!requireAuth("dashboard.html"))return;
 const u=currentUser();
 let tab="bookings";
 render("dashboard.html",`<div class="wrap pagehead">
  <div class="dash-head"><span class="avatar" style="width:60px;height:60px;font-size:1.3rem">${initials(u.name)}</span>
   <div style="flex:1"><h1 style="font-size:1.9rem">Assalamu alaikum, ${esc(u.name.split(" ")[0])}</h1>
   <p style="color:var(--muted)">${esc(u.email)} · ${esc(u.area||"Dhaka")} · member since ${new Date(u.created).toLocaleDateString("en-GB",{month:"long",year:"numeric"})}</p></div>
   <a class="btn" href="booking.html">Book a clean</a>
   <button class="btn ghost" id="logoutBtn">Log out</button></div>
  <div class="grid g4 mb" id="dashStats"></div>
  <div class="tabs" id="dashTabs">
   ${[["bookings","My bookings"],["saved","Saved"],["profile","Profile"]]
     .map(([id,l])=>`<button class="chip ${id===tab?"on":""}" data-tab="${id}">${l}</button>`).join("")}
  </div>
  <div id="dashBody" style="padding-bottom:56px"></div>
 </div>`);
 $("#logoutBtn").onclick=()=>{store.set("session",null);toast("Logged out. See you soon!");
  setTimeout(()=>location.href="index.html",600)};
 const bookings=()=>store.get("bookings",[]);
 function drawStats(){
  const list=bookings();
  const upcoming=list.filter(b=>bookingStatus(b)==="Confirmed").length;
  const done=list.filter(b=>bookingStatus(b)==="Completed").length;
  const spent=list.filter(b=>bookingStatus(b)!=="Cancelled").reduce((s,b)=>s+b.total,0);
  $("#dashStats").innerHTML=
   [[upcoming,"Upcoming cleans"],[done,"Completed cleans"],[taka(spent),"Total invested in clean"],
    [favServices().length+favCleaners().length,"Saved favourites"]]
   .map(([v,l])=>`<div class="card stat"><b>${v}</b><span>${l}</span></div>`).join("");
 }
 function drawBookings(){
  const list=bookings();
  if(!list.length){
   $("#dashBody").innerHTML=`<div class="empty card"><div class="big">🧹</div>
    <h3>No bookings yet</h3><p>Your first sparkle is two minutes away. Use code <b>FIRSTCLEAN</b> for 15% off.</p>
    <a class="btn mt" href="booking.html">Book your first clean</a></div>`;return;
  }
  $("#dashBody").innerHTML=`
   <div class="flex mb" style="justify-content:space-between">
    <h2 style="margin:0">My bookings</h2>
    <button class="btn ghost small" id="csvBtn">⬇ Export CSV</button></div>
   <div class="grid" style="gap:16px">${list.map(b=>{
    const s=svcById(b.service), st=bookingStatus(b);
    return `<article class="card booking">
     <img src="${img(s?s.img:"hero")}" alt="">
     <div class="grow"><b>${esc(s?s.name:b.service)}</b> <span class="status st-${st.toLowerCase()}">${st}</span>
      <small>${fmtDate(b.date)} · ${esc(b.slot)} · ${esc(b.area)}${b.plan?" · "+esc((PLANS.find(p=>p.id===b.plan)||{}).name||"")+" plan":""}</small>
      <small>Ref ${esc(b.ref)} · ${taka(b.total)} · ${{bkash:"bKash",nagad:"Nagad",card:"Card",cash:"Cash after service"}[b.method]||b.method}
      ${b.cleaner?" · with "+esc((cleanerById(b.cleaner)||{}).name||""):""}</small>
      ${st==="Completed"?`<div class="rate" data-rate="${b.id}" style="margin-top:6px">
        ${[1,2,3,4,5].map(n=>`<button type="button" data-star="${n}" class="${b.rating>=n?"on":""}" aria-label="Rate ${n} stars">★</button>`).join("")}
        <small style="display:inline">${b.rating?"You rated "+b.rating+" / 5":"Rate this clean"}</small></div>`:""}
     </div>
     <div class="flex">
      ${st==="Confirmed"?`<button class="btn ghost small" data-resched="${b.id}">Reschedule</button>
       <button class="btn ghost small" data-cancel="${b.id}" style="color:var(--danger);border-color:#f3c2c2">Cancel</button>`:""}
      ${st!=="Confirmed"?`<a class="btn teal small" href="booking.html?service=${b.service}">Book again</a>`:""}
     </div></article>`}).join("")}</div>`;
  $("#csvBtn").onclick=()=>{
   const rows=[["Reference","Service","Date","Time","Area","Status","Total (BDT)","Payment","Cleaner"]];
   list.forEach(b=>rows.push([b.ref,(svcById(b.service)||{}).name||b.service,b.date,b.slot,b.area,
    bookingStatus(b),b.total,b.method,b.cleaner?(cleanerById(b.cleaner)||{}).name||"":""]));
   const csv=rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(",")).join("\n");
   const a=document.createElement("a");
   a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
   a.download="sparkleclean-bookings.csv";a.click();URL.revokeObjectURL(a.href);
   toast("Bookings exported as CSV.")};
  $$("[data-cancel]").forEach(btn=>btn.onclick=()=>{
   const b=bookings().find(x=>x.id===btn.dataset.cancel);
   openModal(`<h2>Cancel this booking?</h2>
    <p style="color:var(--muted);margin:12px 0">${esc((svcById(b.service)||{}).name||"")} on ${fmtDate(b.date)} at ${esc(b.slot)}.
    ${b.advance?"Your advance of "+taka(b.advance)+" will be refunded to your payment method within 3 working days.":""}</p>
    <div class="flex" style="justify-content:flex-end">
     <button class="btn ghost" onclick="closeModal()">Keep booking</button>
     <button class="btn" id="confirmCancel" style="background:var(--danger);color:#fff">Yes, cancel</button></div>`);
   $("#confirmCancel").onclick=()=>{
    const list2=bookings();const target=list2.find(x=>x.id===b.id);
    target.status="Cancelled";store.set("bookings",list2);closeModal();
    toast("Booking "+b.ref+" cancelled.");drawStats();drawBookings()};
  });
  $$("[data-resched]").forEach(btn=>btn.onclick=()=>{
   const b=bookings().find(x=>x.id===btn.dataset.resched);
   openModal(`<h2>Reschedule booking</h2>
    <p style="color:var(--muted);margin:10px 0 16px">${esc((svcById(b.service)||{}).name||"")} · currently ${fmtDate(b.date)} at ${esc(b.slot)}. Free up to 12 hours before your slot.</p>
    <div class="field"><label for="rsDate">New date</label>
     <input type="date" id="rsDate" min="${todayStr()}" value="${b.date}"></div>
    <div class="field mt"><label>New arrival time</label><div class="slots" id="rsSlots"></div>
     <div class="ferr" id="rsErr">Please pick a time slot.</div></div>
    <div class="flex mt" style="justify-content:flex-end">
     <button class="btn ghost" onclick="closeModal()">Back</button>
     <button class="btn" id="confirmResched">Confirm new time</button></div>`);
   let newSlot=b.slot;
   const drawRsSlots=()=>{
    const date=$("#rsDate").value;
    $("#rsSlots").innerHTML=SLOTS.map(s=>{
     const full=slotFull(date,s);
     return `<button type="button" class="slot ${newSlot===s?"on":""} ${full?"full":""}" data-rslot="${s}" ${full?"disabled":""}>${s}<small>${full?"Fully booked":"Available"}</small></button>`}).join("");
    $$("#rsSlots .slot:not(.full)").forEach(x=>x.onclick=()=>{newSlot=x.dataset.rslot;drawRsSlots()});
   };
   drawRsSlots();
   $("#rsDate").onchange=()=>{if(slotFull($("#rsDate").value,newSlot))newSlot="";drawRsSlots()};
   $("#confirmResched").onclick=()=>{
    const date=$("#rsDate").value;
    if(!date||date<todayStr()||!newSlot){$("#rsErr").classList.add("show");return}
    const list2=bookings();const target=list2.find(x=>x.id===b.id);
    target.date=date;target.slot=newSlot;store.set("bookings",list2);closeModal();
    toast("Rescheduled to "+fmtDate(date)+" at "+newSlot+".");drawBookings()};
  });
  $$("[data-rate] button").forEach(btn=>btn.onclick=()=>{
   const wrap=btn.closest("[data-rate]"), id=wrap.dataset.rate, val=+btn.dataset.star;
   const list2=bookings();const target=list2.find(x=>x.id===id);
   target.rating=val;store.set("bookings",list2);
   toast("Thanks for rating "+val+" star"+(val>1?"s":"")+"!");
   drawBookings()});
 }
 function drawSaved(){
  const svcs=favServices().map(svcById).filter(Boolean);
  const cls=favCleaners().map(cleanerById).filter(Boolean);
  $("#dashBody").innerHTML=`
   <h2>Saved services</h2>
   ${svcs.length?`<div class="grid g3 mt">${svcs.map(svcCard).join("")}</div>`
    :`<div class="empty card mt"><div class="big">♡</div><h3>No saved services yet</h3>
      <p>Tap the heart on any service to keep it here.</p><a class="btn mt" href="services.html">Browse services</a></div>`}
   <h2 class="mt">Favourite cleaners</h2>
   ${cls.length?`<div class="grid g3 mt">${cls.map(cleanerCard).join("")}</div>`
    :`<div class="empty card mt"><div class="big">♡</div><h3>No favourite cleaners yet</h3>
      <p>Follow a cleaner and request them by name on every booking.</p><a class="btn mt" href="cleaners.html">Meet the team</a></div>`}`;
  bindFavButtons($("#dashBody"));
  $$("#dashBody [data-fav-service], #dashBody [data-fav-cleaner]").forEach(b=>
   b.addEventListener("click",()=>setTimeout(()=>{drawSaved();drawStats()},0)));
 }
 function drawProfile(){
  $("#dashBody").innerHTML=`<div class="card panel" style="max-width:640px">
   <h2>Profile</h2>
   <form id="pfForm" class="mt" novalidate>
    <div class="formgrid">
     <div class="field"><label for="pfName">Full name</label><input id="pfName" value="${esc(u.name)}">
      <div class="ferr" id="pfNameErr">Please enter your name.</div></div>
     <div class="field"><label for="pfPhone">Mobile number</label><input id="pfPhone" value="${esc(u.phone||"")}" inputmode="tel">
      <div class="ferr" id="pfPhoneErr">Enter a valid Bangladeshi mobile number (01XXXXXXXXX).</div></div>
     <div class="field"><label>Email</label><input value="${esc(u.email)}" disabled></div>
     <div class="field"><label for="pfArea">Home area</label>
      <select id="pfArea">${AREAS.map(a=>`<option ${a.name===u.area?"selected":""}>${a.name}</option>`).join("")}</select></div>
    </div>
    <button class="btn mt" type="submit">Save profile</button>
   </form>
   <hr style="border:0;border-top:1px solid var(--line);margin:28px 0">
   <h3>Change password</h3>
   <form id="pwForm" class="mt" novalidate>
    <div class="formgrid">
     <div class="field"><label for="pwCurrent">Current password</label><input id="pwCurrent" type="password" autocomplete="current-password">
      <div class="ferr" id="pwCurrentErr">Current password is incorrect.</div></div>
     <div class="field"><label for="pwNew">New password</label><input id="pwNew" type="password" autocomplete="new-password">
      <small>At least 8 characters.</small>
      <div class="ferr" id="pwNewErr">Password must be at least 8 characters.</div></div>
    </div>
    <button class="btn teal mt" type="submit">Update password</button>
   </form></div>`;
  $("#pfForm").onsubmit=e=>{e.preventDefault();
   const name=$("#pfName").value.trim(),phone=$("#pfPhone").value.trim();
   const okName=name.length>1,okPhone=/^01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g,""));
   $("#pfNameErr").classList.toggle("show",!okName);
   $("#pfPhoneErr").classList.toggle("show",!okPhone);
   if(!okName||!okPhone)return;
   const list=users();const me=list.find(x=>x.email===u.email);
   me.name=name;me.phone=phone;me.area=$("#pfArea").value;
   store.set("users",list);Object.assign(u,me);
   toast("Profile saved.")};
  $("#pwForm").onsubmit=e=>{e.preventDefault();
   const cur=$("#pwCurrent").value,nw=$("#pwNew").value;
   const okCur=hashPw(cur,u.salt)===u.hash, okNew=nw.length>=8;
   $("#pwCurrentErr").classList.toggle("show",!okCur);
   $("#pwNewErr").classList.toggle("show",!okNew);
   if(!okCur||!okNew)return;
   const list=users();const me=list.find(x=>x.email===u.email);
   me.salt=uid()+uid();me.hash=hashPw(nw,me.salt);
   store.set("users",list);Object.assign(u,me);
   e.target.reset();toast("Password updated successfully.")};
 }
 function drawTab(){
  if(tab==="bookings")drawBookings();
  else if(tab==="saved")drawSaved();
  else drawProfile();
 }
 $$("#dashTabs .chip").forEach(ch=>ch.onclick=()=>{
  $$("#dashTabs .chip").forEach(x=>x.classList.remove("on"));ch.classList.add("on");
  tab=ch.dataset.tab;drawTab()});
 drawStats();drawTab();
}

/* ---------------- 404 + router ---------------- */
function view404(){
 render("",`<div class="wrap pagehead"><div class="empty">
  <div class="big">🧹</div><h1 style="font-size:2.4rem">This corner is already clean</h1>
  <p class="lead" style="margin:14px auto">The page you are looking for does not exist, but plenty of sparkling ones do.</p>
  <div class="flex" style="justify-content:center">
   <a class="btn" href="index.html">Back to home</a>
   <a class="btn ghost" href="services.html">Browse services</a></div>
 </div></div>`);
}
(function route(){
 const page=location.pathname.split("/").pop()||"index.html";
 const routes={"index.html":viewHome,"":viewHome,"services.html":viewServices,"service.html":viewService,
  "booking.html":viewBooking,"checkout.html":viewCheckout,"cleaners.html":viewCleaners,
  "plans.html":viewPlans,"areas.html":viewAreas,"about.html":viewAbout,"contact.html":viewContact,
  "faq.html":viewFaq,"blog.html":viewBlog,"article.html":viewArticle,"login.html":viewLogin,
  "signup.html":viewSignup,"forgot.html":viewForgot,"dashboard.html":viewDashboard,"404.html":view404};
 (routes[page]||view404)();
})();
