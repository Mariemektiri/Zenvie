// Loads demo data into MongoDB:   npm run seed   (from the backend folder)
//
// Creates practitioners, clients, services, reviews, orders and conversations,
// with photos from backend/seed/images (free photos from pexels.com).
// Running it again replaces the previous demo data. It only touches demo
// accounts (emails ending in @demo.zenvie) and their data, never real users.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { MONGO_URL } from "../config.js";
import { UPLOAD_DIR } from "../routes/upload.route.js";
import { seedCategories } from "../utils/seed.js";
import User from "../models/user.model.js";
import Gig from "../models/gig.model.js";
import Review from "../models/review.model.js";
import Order from "../models/order.model.js";
import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IMAGES = path.join(__dirname, "images");
const DOMAIN = "@demo.zenvie";
const PASSWORD = "secret1";

// Copies a seed image into uploads/ and returns its public URL.
const img = (name) => {
  const file = `demo-${name}.jpg`;
  fs.copyFileSync(path.join(IMAGES, `${name}.jpg`), path.join(UPLOAD_DIR, file));
  return `/uploads/${file}`;
};

const PRACTITIONERS = [
  { key: "maya", username: "maya.lune", country: "France", cert: "RYT 500, Yoga Alliance", desc: "Yoga and meditation teacher for 9 years. Gentle, breath-centred classes for every level, online or by the sea in Marseille." },
  { key: "theo", username: "theo.rivers", country: "Belgium", cert: "Certified Sleep Science Coach", desc: "Sleep coach helping busy people rebuild calm evenings and restful nights, without pills or rigid rules." },
  { key: "amara", username: "amara.nutrition", country: "United Kingdom", cert: "Registered Dietitian (HCPC)", desc: "Dietitian focused on simple, joyful eating. I build plans around the food you already love." },
  { key: "lucas", username: "lucas.bernard", country: "Switzerland", cert: "Family wellbeing coach, ICF", desc: "I help families slow down: calmer mornings, gentler evenings and better sleep for everyone." },
  { key: "sofia", username: "sofia.marin", country: "Spain", cert: "Licensed massage therapist", desc: "Massage therapist trained in Swedish massage, reflexology and aromatherapy. Every session is adapted to your body that day." },
  { key: "nina", username: "nina.kowalska", country: "Poland", cert: "MSc Psychology, licensed counsellor", desc: "Counsellor specialised in anxiety and burnout. A warm, practical space to understand what you feel and what helps." },
  { key: "omar", username: "omar.haddad", country: "Morocco", cert: "E-RYT 200, mobility specialist", desc: "Movement teacher mixing vinyasa yoga and mobility work. Strong, playful classes that leave you lighter." },
  { key: "mei", username: "mei.lin", country: "Singapore", cert: "MBSR certified teacher", desc: "Mindfulness teacher (MBSR). I teach meditation as a practical daily skill, not a performance." },
];

const CLIENTS = [
  { key: "lea", username: "lea", country: "Canada" },
  { key: "karim", username: "karim", country: "France" },
  { key: "sam", username: "sam.green", country: "Ireland" },
  { key: "julia", username: "julia", country: "Germany", noAvatar: true },
];

// [practitioner, category, title, cover, gallery, price, days, revisions, package, short, description, features]
const SERVICES = [
  ["maya", "yoga", "Private sunrise yoga session by the sea", "yoga-cliff", ["yoga-sunset", "yoga-studio"], 45, 2, 1, "60-minute private session", "One private class, online or in person, adapted to your level.", "A gentle 60-minute vinyasa flow adapted to your body and energy that day.\n\nWe begin with breathing, move through a slow flow and finish with a guided relaxation. Perfect if you are new to yoga or coming back after a break.", ["Personalised sequence", "Breathing techniques", "Recorded relaxation"]],
  ["maya", "yoga", "Gentle yoga for beginners at home", "yoga-home", ["yoga-mat"], 30, 1, 1, "45-minute online class", "A calm online class you can follow from your living room.", "Never done yoga? This class is for you. We learn the basic poses safely, with plenty of options for stiff backs and tight hips.", ["Beginner-friendly", "Props suggestions", "Follow-up email"]],
  ["maya", "meditation", "Guided meditation for stress relief", "meditate-tree", ["meditate-candles"], 25, 1, 0, "30-minute guided practice", "Live guided meditation with a recording to keep.", "Learn three simple techniques to calm your nervous system when stress builds up: box breathing, body scan and noting.", ["Audio recording", "Practice sheet"]],
  ["omar", "yoga", "Vinyasa flow group class", "yoga-group", ["yoga-pair"], 18, 1, 0, "75-minute group class", "Join a small online group (max 8 people).", "A dynamic flow that builds heat and strength, followed by a long, deep stretch. All levels welcome; I give options for every pose.", ["Small group", "Live corrections"]],
  ["omar", "yoga", "Mobility and stretching for desk workers", "stretch", [], 35, 2, 1, "4 x 20-minute routines", "Four short routines for your neck, shoulders, back and hips.", "Sitting all day? These short routines undo the tension of desk work. Do them at your desk, no mat needed.", ["4 video routines", "Printable plan", "Check-in call"]],
  ["mei", "meditation", "4-week mindfulness program", "meditate-garden", ["meditate-forest"], 140, 28, 2, "4 weekly live sessions", "A complete introduction to mindfulness, one session a week.", "Based on MBSR, this program teaches you to meet stress with curiosity instead of reactivity. Each week: a live session, a guided practice to follow at home and a short reflection.", ["4 live sessions", "Daily guided audios", "Workbook PDF"]],
  ["mei", "meditation", "Morning meditation and breathwork", "meditate-room", [], 20, 1, 0, "20-minute morning session", "Start your day grounded and focused.", "A short morning ritual combining gentle breathwork and silent sitting. Ideal to build a daily habit.", ["Breathwork guide"]],
  ["amara", "nutrition", "Personalised nutrition plan", "salad-bowl", ["healthy-plates", "fruit-table"], 75, 5, 2, "2-week personalised plan", "Meal plan, recipes and a shopping list built around you.", "We start with a short questionnaire about your habits, tastes and goals. You receive a realistic two-week plan with simple recipes and a shopping list.", ["Personalised meal plan", "Shopping list", "Recipe pack", "One follow-up call"]],
  ["amara", "nutrition", "Healthy breakfast workshop", "smoothie-bowl", ["avocado-toast"], 28, 3, 0, "90-minute online workshop", "Ten breakfasts that keep you full and focused.", "Smoothie bowls, overnight oats, savoury toasts: learn quick breakfasts that balance protein, fibre and good fats.", ["10 recipes", "Workshop replay"]],
  ["amara", "nutrition", "Hydration and energy check-up", "water", [], 22, 2, 1, "30-minute consultation", "Find out why you feel tired in the afternoon.", "A short consultation looking at hydration, meal timing and snacks, with three changes you can make this week.", ["Personal recommendations"]],
  ["theo", "nutrition", "Plant-based meal plan", "cooking", ["healthy-plates"], 60, 5, 2, "2-week plant-based plan", "Balanced vegan meals with enough protein.", "Curious about plant-based eating? Get a balanced two-week plan with easy recipes, protein guidance and a shopping list.", ["Shopping list", "Protein guide", "Recipes"]],
  ["theo", "sleep", "Personal sleep reset program", "sleep-man", ["alarm", "sleep-night"], 120, 21, 2, "3-week coaching program", "Weekly calls and a sleep diary review.", "A three-week program to rebuild healthy sleep: we look at your routine, light, caffeine and evening habits, then adjust step by step.", ["3 coaching calls", "Sleep diary review", "Personal routine"]],
  ["theo", "sleep", "Evening wind-down routine coaching", "morning-bed", [], 40, 3, 1, "One session + routine", "Build a calming evening routine you will actually keep.", "Together we design a 30-minute wind-down routine that fits your life, so falling asleep becomes easier.", ["Personal routine", "Relaxation audio"]],
  ["lucas", "sleep", "Bedroom and sleep environment consultation", "bedroom", [], 55, 4, 1, "Video consultation + report", "Make your bedroom work for your sleep.", "Light, noise, temperature, bedding: a video walk-through of your bedroom followed by a short report of practical improvements.", ["Video consultation", "Written report"]],
  ["lucas", "emotional-wellbeing", "Calm routines for parents and children", "parent-child", [], 50, 7, 1, "2 family sessions", "Gentle routines that make mornings and bedtimes easier.", "Two sessions to design calmer daily routines for your family, with simple breathing games for children.", ["2 sessions", "Family routine chart", "Breathing games"]],
  ["nina", "emotional-wellbeing", "Online counselling session for anxiety", "therapy-session", ["therapy-notes"], 65, 2, 0, "50-minute session", "A confidential video session with a licensed counsellor.", "A safe space to talk about anxiety, worry or overthinking. We explore what triggers it and practical tools to feel steadier.", ["Confidential", "Personal coping plan"]],
  ["nina", "emotional-wellbeing", "Stress and burnout coaching", "counselling", ["clipboard"], 180, 30, 2, "4 sessions over a month", "Recover from burnout with a clear, gentle plan.", "Four sessions to understand your stress, set boundaries and rebuild energy at a sustainable pace.", ["4 sessions", "Boundary worksheet", "Email support"]],
  ["nina", "emotional-wellbeing", "Breathing techniques for panic moments", "clouds", [], 30, 1, 0, "40-minute session", "Simple techniques to use when panic rises.", "Learn grounding and breathing techniques you can use anywhere, and practise them together until they feel natural.", ["Pocket guide PDF"]],
  ["sofia", "massage", "Relaxing full-body massage", "massage-back", ["spa", "massage-room"], 70, 1, 0, "60-minute massage", "A Swedish massage to release tension, in my Barcelona studio.", "A slow, full-body Swedish massage. Tell me where you hold tension and I will focus there. Studio session in Barcelona.", ["Studio session", "Warm oils", "Tea after the session"]],
  ["sofia", "massage", "Reflexology foot massage", "reflexology", [], 45, 1, 0, "45-minute session", "Deeply relaxing reflexology for tired feet.", "Reflexology works on pressure points of the feet to relax the whole body. Ideal after long days standing or walking.", ["Studio session"]],
  ["sofia", "massage", "Aromatherapy massage with essential oils", "aromatherapy", ["face-massage"], 80, 1, 0, "75-minute massage", "A massage with essential oils chosen for you.", "We choose the essential oils together (lavender to relax, eucalyptus to breathe, citrus to energise) for a soothing 75-minute massage.", ["Custom oil blend", "Face and scalp massage"]],
];

// [client, service index, stars, text]
const REVIEWS = [
  ["lea", 0, 5, "Maya is wonderful. I left the session calmer than I have felt in weeks."],
  ["karim", 0, 5, "Perfect for a beginner like me. Clear, patient and kind."],
  ["sam", 0, 4, "Lovely class, I just wish it was a bit longer!"],
  ["julia", 1, 5, "Exactly what I needed to start yoga at home without hurting my back."],
  ["lea", 2, 5, "I use the box breathing every day at work now."],
  ["karim", 3, 4, "Energetic class, great music and good corrections."],
  ["sam", 4, 5, "My neck pain is almost gone after two weeks of these routines."],
  ["julia", 5, 5, "The best thing I did for myself this year. Mei explains everything so well."],
  ["lea", 5, 4, "Very good program, the audios are beautiful."],
  ["karim", 7, 5, "Realistic plan, I actually stuck to it. Lost the afternoon slump."],
  ["julia", 7, 4, "Tasty recipes, a bit more cooking than I expected."],
  ["sam", 8, 5, "Fun workshop, my kids love the smoothie bowls."],
  ["lea", 11, 4, "Practical advice that actually worked. Sleeping much better."],
  ["karim", 11, 5, "Theo changed my evenings. I fall asleep in 15 minutes now."],
  ["julia", 15, 5, "Nina made me feel heard from the first minute."],
  ["sam", 16, 5, "Helped me through a really hard month. Thank you."],
  ["lea", 18, 5, "Best massage I have had in years."],
  ["karim", 18, 4, "Very relaxing, the studio is beautiful."],
  ["julia", 20, 5, "The lavender oil blend was heavenly."],
];

// [client, service index] completed bookings
const ORDERS = [["lea", 0], ["karim", 0], ["lea", 2], ["julia", 5], ["karim", 7], ["sam", 8], ["karim", 11], ["lea", 11], ["julia", 15], ["lea", 18], ["karim", 18], ["julia", 20]];

// [client, practitioner, [ [from 'c' | 'p', text], ... ]]
const CONVERSATIONS = [
  ["lea", "maya", [["c", "Hi Maya! Is the sunrise session suitable for complete beginners?"], ["p", "Hi Léa, absolutely. I adapt every pose, and we can go as slowly as you like."], ["c", "Wonderful, I just booked it for Saturday!"], ["p", "See you then. Bring water and a light jacket, it can be windy by the sea."]]],
  ["karim", "theo", [["c", "Hello Theo, does the program work if I have to wake up at 5am for work?"], ["p", "Yes! We build the routine around your wake-up time, not the other way round."]]],
  ["julia", "nina", [["c", "Hi Nina, are your sessions in English or Polish?"], ["p", "Both! Whichever feels more comfortable for you."]]],
];

const run = async () => {
  await mongoose.connect(MONGO_URL);
  console.log(`Connected to ${MONGO_URL}`);
  await seedCategories();

  // 1. Remove previous demo data.
  const oldUsers = await User.find({ email: new RegExp(`${DOMAIN.replace(".", "\\.")}$`) });
  const oldIds = oldUsers.map((u) => u._id.toString());
  const oldGigs = await Gig.find({ userId: { $in: oldIds } });
  const oldGigIds = oldGigs.map((g) => g._id.toString());
  await Promise.all([
    Review.deleteMany({ $or: [{ userId: { $in: oldIds } }, { gigId: { $in: oldGigIds } }] }),
    Order.deleteMany({ $or: [{ buyerId: { $in: oldIds } }, { sellerId: { $in: oldIds } }] }),
    Message.deleteMany({ userId: { $in: oldIds } }),
    Conversation.deleteMany({ $or: [{ buyerId: { $in: oldIds } }, { sellerId: { $in: oldIds } }] }),
    Gig.deleteMany({ _id: { $in: oldGigIds } }),
    User.deleteMany({ _id: { $in: oldIds } }),
  ]);
  if (oldUsers.length) console.log(`Removed previous demo data (${oldUsers.length} users, ${oldGigs.length} services)`);

  // 2. Users
  const password = await bcrypt.hash(PASSWORD, 10);
  const users = {};
  for (const p of PRACTITIONERS) {
    users[p.key] = await User.create({
      username: p.username,
      email: `${p.key}${DOMAIN}`,
      password,
      country: p.country,
      img: img(`avatar-${p.key}`),
      desc: p.desc,
      isSeller: true,
      isCertifiedTherapist: true,
      isCertificateVerified: true,
      certificationDetails: p.cert,
      certificationFile: img("clipboard"),
    });
  }
  for (const c of CLIENTS) {
    users[c.key] = await User.create({
      username: c.username,
      email: `${c.key}${DOMAIN}`,
      password,
      country: c.country,
      img: c.noAvatar ? undefined : img(`avatar-${c.key}`),
    });
  }
  const id = (key) => users[key]._id.toString();

  // 3. Services
  const gigs = [];
  for (const [who, cat, title, cover, gallery, price, days, revisions, shortTitle, shortDesc, desc, features] of SERVICES) {
    gigs.push(
      await Gig.create({
        userId: id(who), cat, title, desc, price, shortTitle, shortDesc, features,
        cover: img(cover),
        images: gallery.map(img),
        deliveryTime: days,
        revisionNumber: revisions,
      })
    );
  }

  // 4. Reviews (and ratings)
  for (const [client, index, star, desc] of REVIEWS) {
    const gig = gigs[index];
    await Review.create({ gigId: gig._id.toString(), userId: id(client), star, desc });
    await Gig.updateOne({ _id: gig._id }, { $inc: { totalStars: star, starNumber: 1 } });
  }

  // 5. Completed orders (and sales counts)
  for (const [client, index] of ORDERS) {
    const gig = gigs[index];
    await Order.create({
      gigId: gig._id.toString(), img: gig.cover, title: gig.title, price: gig.price,
      sellerId: gig.userId, buyerId: id(client), isCompleted: true,
      payment_intent: `pi_demo_${gig._id}_${client}`,
    });
    await Gig.updateOne({ _id: gig._id }, { $inc: { sales: 1 } });
  }

  // 6. Conversations
  for (const [client, practitioner, lines] of CONVERSATIONS) {
    const sellerId = id(practitioner);
    const buyerId = id(client);
    const conversationId = sellerId + buyerId;
    for (const [from, desc] of lines) {
      await Message.create({ conversationId, userId: from === "c" ? buyerId : sellerId, desc });
    }
    const last = lines[lines.length - 1];
    await Conversation.create({
      id: conversationId, sellerId, buyerId,
      readBySeller: last[0] === "p",
      readByBuyer: last[0] === "c",
      lastMessage: last[1],
    });
  }

  console.log(
    `Seeded ${PRACTITIONERS.length} practitioners, ${CLIENTS.length} clients, ${gigs.length} services, ` +
      `${REVIEWS.length} reviews, ${ORDERS.length} orders, ${CONVERSATIONS.length} conversations.`
  );
  console.log(`Log in with any demo username (e.g. "maya.lune" or "lea"), password "${PASSWORD}".`);
  await mongoose.disconnect();
};

run().catch(async (err) => {
  console.error("Seeding failed:", err.message);
  await mongoose.disconnect();
  process.exit(1);
});
