import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  FaArrowRight,
  FaCalendarCheck,
  FaCertificate,
  FaComments,
  FaLock,
  FaQuoteLeft,
  FaSearch,
  FaSeedling,
  FaTags,
} from "react-icons/fa";
import newRequest from "../../utils/newRequest";
import { useCategories } from "../../hooks/useCategories";
import CatCard from "../../components/catCard/CatCard";
import GigCard from "../../components/gigCard/GigCard";
import Avatar from "../../components/avatar/Avatar";
import "./Home.scss";

const STEPS = [
  {
    icon: FaSearch,
    title: "Find your practice",
    text: "Browse yoga, meditation, nutrition, sleep coaching and more, with clear prices up front.",
  },
  {
    icon: FaComments,
    title: "Talk to a practitioner",
    text: "Ask questions before you book, so you know the session fits what you need.",
  },
  {
    icon: FaCalendarCheck,
    title: "Book and feel better",
    text: "Pay securely online, then follow your progress and messages in one place.",
  },
];

const BENEFITS = [
  {
    icon: FaCertificate,
    title: "Certified practitioners",
    text: "Practitioners share their certification when they join ZenVie.",
  },
  {
    icon: FaTags,
    title: "Clear, fixed prices",
    text: "Every service shows its price, delivery time and what is included.",
  },
  {
    icon: FaLock,
    title: "Secure payments",
    text: "Payments are handled by Stripe. ZenVie never sees your card details.",
  },
];

// Sample testimonials for the landing page. Replace them with real ones.
const TESTIMONIALS = [
  {
    name: "Léa Martin",
    role: "Yoga client",
    quote:
      "I booked a beginner session expecting a workout and left feeling lighter than I have in months. Booking took two minutes.",
  },
  {
    name: "Karim Haddad",
    role: "Sleep coaching client",
    quote:
      "Being able to message the coach before paying made all the difference. Three weeks later I finally sleep through the night.",
  },
  {
    name: "Sofia Rossi",
    role: "Nutrition client",
    quote:
      "A clear plan, a kind practitioner, and no surprises on the price. Exactly what I was looking for.",
  },
];

function Home() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { categories } = useCategories();

  const { data: latest = [] } = useQuery({
    queryKey: ["gigs", "latest"],
    queryFn: () => newRequest.get("/gigs", { params: { sort: "createdAt" } }).then((res) => res.data),
  });

  const handleSearch = (e) => {
    e.preventDefault();
    const query = search.trim();
    navigate(query ? `/gigs?search=${encodeURIComponent(query)}` : "/gigs");
  };

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero__bg" aria-hidden />
        <div className="container hero__content">
          <span className="hero__eyebrow">
            <FaSeedling /> Holistic wellness, close to you
          </span>
          <h1>
            Find calm for your <em>body, mind</em> and soul.
          </h1>
          <p>
            Book certified practitioners for yoga, meditation, nutrition, better sleep and
            therapeutic massage, all in one place.
          </p>

          <form className="hero__search" onSubmit={handleSearch} role="search">
            <FaSearch className="hero__search-icon" aria-hidden />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Try "meditation" or "yoga for beginners"'
              aria-label="Search services"
            />
            <button className="btn btn-primary">Search</button>
          </form>

          {categories.length > 0 && (
            <div className="hero__popular">
              <span>Popular:</span>
              {categories.slice(0, 4).map((category) => (
                <Link key={category._id} to={`/gigs?cat=${category.slug}`}>
                  {category.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="section">
        <div className="container">
          <div className="section__head">
            <div>
              <span className="eyebrow">Categories</span>
              <h2>What would help you today?</h2>
            </div>
            <Link to="/gigs" className="btn btn-outline">
              All services <FaArrowRight />
            </Link>
          </div>
          <div className="home__categories">
            {categories.map((category) => (
              <CatCard key={category._id} category={category} />
            ))}
          </div>
        </div>
      </section>

      {/* Latest services (only when some exist) */}
      {latest.length > 0 && (
        <section className="section section--sand">
          <div className="container">
            <div className="section__head">
              <div>
                <span className="eyebrow">Just added</span>
                <h2>New on ZenVie</h2>
              </div>
              <Link to="/gigs?sort=createdAt" className="btn btn-outline">
                See more <FaArrowRight />
              </Link>
            </div>
            <div className="grid-cards">
              {latest.slice(0, 4).map((gig) => (
                <GigCard key={gig._id} item={gig} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="section">
        <div className="container">
          <div className="section__head section__head--center">
            <div>
              <span className="eyebrow">How it works</span>
              <h2>Three gentle steps</h2>
            </div>
          </div>
          <div className="home__steps">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <div className="step" key={title}>
                <span className="step__number">0{i + 1}</span>
                <span className="step__icon">
                  <Icon />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="section section--sand">
        <div className="container split">
          <div className="split__media">
            <img src="/img/photos/stones.jpg" alt="Balanced stones by the sea" loading="lazy" />
          </div>
          <div className="split__body">
            <span className="eyebrow">Why ZenVie</span>
            <h2>Wellness you can trust, without the guesswork</h2>
            <ul className="benefits">
              {BENEFITS.map(({ icon: Icon, title, text }) => (
                <li key={title}>
                  <span className="benefits__icon">
                    <Icon />
                  </span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Practitioners */}
      <section id="practitioners" className="section">
        <div className="container">
          <div className="cta">
            <div className="cta__body">
              <span className="eyebrow">For practitioners</span>
              <h2>Share your practice with people who need it</h2>
              <p>
                Create your services, set your own prices and talk with clients directly. Joining
                ZenVie is free: just add your certification when you sign up.
              </p>
              <div className="cta__actions">
                <Link to="/register?practitioner=1" className="btn btn-light">
                  Join as a practitioner
                </Link>
                <Link to="/gigs" className="btn cta__ghost">
                  See what others offer
                </Link>
              </div>
            </div>
            <div className="cta__media" aria-hidden />

          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="section section--sand">
        <div className="container">
          <div className="section__head section__head--center">
            <div>
              <span className="eyebrow">Stories</span>
              <h2>Small changes, real difference</h2>
            </div>
          </div>
          <div className="home__testimonials">
            {TESTIMONIALS.map((t) => (
              <figure className="testimonial" key={t.name}>
                <FaQuoteLeft className="testimonial__mark" aria-hidden />
                <blockquote>{t.quote}</blockquote>
                <figcaption>
                  <Avatar name={t.name} size={44} />
                  <div>
                    <strong>{t.name}</strong>
                    <span>{t.role}</span>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
