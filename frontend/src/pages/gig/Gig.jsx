import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import {
  FaCertificate,
  FaCheck,
  FaClock,
  FaComments,
  FaEdit,
  FaGlobeEurope,
  FaSyncAlt,
  FaUserClock,
} from "react-icons/fa";
import newRequest from "../../utils/newRequest";
import { useCurrentUser } from "../../utils/auth";
import { getErrorMessage } from "../../utils/errors";
import { formatPrice, getRating, plural } from "../../utils/format";
import { useCategories } from "../../hooks/useCategories";
import { useUser } from "../../hooks/useUser";
import Avatar from "../../components/avatar/Avatar";
import Stars from "../../components/stars/Stars";
import Gallery from "../../components/gallery/Gallery";
import Reviews from "../../components/reviews/Reviews";
import { Alert, ErrorState, Loader } from "../../components/status/Status";
import "./Gig.scss";

function Gig() {
  const { id } = useParams();
  const user = useCurrentUser();
  const navigate = useNavigate();
  const { bySlug } = useCategories();
  const [contactError, setContactError] = useState("");
  const [contacting, setContacting] = useState(false);

  const { isLoading, error, data: gig } = useQuery({
    queryKey: ["gig", id],
    queryFn: () => newRequest.get(`/gigs/single/${id}`).then((res) => res.data),
  });
  const { data: seller } = useUser(gig?.userId);

  if (isLoading) {
    return (
      <div className="page container">
        <Loader />
      </div>
    );
  }
  if (error) {
    return (
      <div className="page container">
        <ErrorState
          error={error}
          title="We couldn't find this service"
          action={
            <Link to="/gigs" className="btn btn-outline">
              Browse services
            </Link>
          }
        />
      </div>
    );
  }

  const rating = getRating(gig);
  const isOwner = user?._id === gig.userId;
  const category = bySlug[gig.cat];
  const images = [gig.cover, ...(gig.images || [])].filter(Boolean);
  const sellerName = seller?.username || "Practitioner";

  const requireLogin = (path) => navigate("/login", { state: { from: path } });

  const handleOrder = () => (user ? navigate(`/pay/${id}`) : requireLogin(`/pay/${id}`));

  const handleContact = async () => {
    if (!user) return requireLogin(`/gig/${id}`);
    setContacting(true);
    setContactError("");
    try {
      const res = await newRequest.post("/conversations", { to: gig.userId });
      navigate(`/message/${res.data.id}`);
    } catch (err) {
      setContactError(getErrorMessage(err));
      setContacting(false);
    }
  };

  return (
    <div className="page container gig">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/gigs">Services</Link>
        {category && (
          <>
            <span>/</span>
            <Link to={`/gigs?cat=${category.slug}`}>{category.name}</Link>
          </>
        )}
      </nav>

      <div className="gig__layout">
        <div className="gig__main">
          <h1>{gig.title}</h1>
          <div className="gig__byline">
            <Avatar src={seller?.img} name={sellerName} size={36} />
            <strong>{sellerName}</strong>
            {seller?.isCertifiedTherapist && (
              <span className="badge">
                <FaCertificate /> Certified
              </span>
            )}
            <span className="gig__dot" />
            <Stars value={rating} count={gig.starNumber} />
            {gig.sales > 0 && (
              <>
                <span className="gig__dot" />
                <span className="muted">{plural(gig.sales, "booking")}</span>
              </>
            )}
          </div>

          <Gallery key={gig._id} images={images} alt={gig.title} />

          <section className="gig__section">
            <h2>About this service</h2>
            <p className="gig__desc">{gig.desc}</p>
          </section>

          <section className="gig__section">
            <h2>About the practitioner</h2>
            <div className="seller card">
              <div className="seller__head">
                <Avatar src={seller?.img} name={sellerName} size={72} />
                <div>
                  <h3>{sellerName}</h3>
                  {seller?.isCertifiedTherapist && (
                    <span className="badge">
                      <FaCertificate /> Certified therapist
                    </span>
                  )}
                </div>
                {!isOwner && (
                  <button className="btn btn-outline" onClick={handleContact} disabled={contacting}>
                    <FaComments /> Contact
                  </button>
                )}
              </div>
              <div className="seller__facts">
                {seller?.country && (
                  <div>
                    <FaGlobeEurope />
                    <span>From</span>
                    <strong>{seller.country}</strong>
                  </div>
                )}
                {seller?.createdAt && (
                  <div>
                    <FaUserClock />
                    <span>Member since</span>
                    <strong>{moment(seller.createdAt).format("MMM YYYY")}</strong>
                  </div>
                )}
              </div>
              {seller?.desc && <p className="seller__desc">{seller.desc}</p>}
            </div>
          </section>

          <section className="gig__section">
            <Reviews gigId={id} ownerId={gig.userId} />
          </section>
        </div>

        <aside className="gig__aside">
          <div className="package card">
            <div className="package__head">
              <h3>{gig.shortTitle}</h3>
              <span className="package__price">{formatPrice(gig.price)}</span>
            </div>
            <p className="package__desc">{gig.shortDesc}</p>
            <div className="package__meta">
              <span>
                <FaClock /> {plural(gig.deliveryTime, "day")} delivery
              </span>
              <span>
                <FaSyncAlt /> {plural(gig.revisionNumber, "revision")}
              </span>
            </div>
            {gig.features?.length > 0 && (
              <ul className="package__features">
                {gig.features.map((feature) => (
                  <li key={feature}>
                    <FaCheck /> {feature}
                  </li>
                ))}
              </ul>
            )}

            {isOwner ? (
              <Link to={`/update/${id}`} className="btn btn-primary btn-block">
                <FaEdit /> Edit this service
              </Link>
            ) : (
              <>
                <button className="btn btn-primary btn-block" onClick={handleOrder}>
                  Continue ({formatPrice(gig.price)})
                </button>
                <button className="btn btn-outline btn-block" onClick={handleContact} disabled={contacting}>
                  <FaComments /> {contacting ? "Opening chat…" : "Message the practitioner"}
                </button>
              </>
            )}
            <Alert>{contactError}</Alert>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Gig;
