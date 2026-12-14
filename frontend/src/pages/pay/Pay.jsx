import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { FaCheck, FaClock, FaSyncAlt } from "react-icons/fa";
import newRequest from "../../utils/newRequest";
import { getErrorMessage } from "../../utils/errors";
import { mediaUrl } from "../../utils/media";
import { formatPrice, plural } from "../../utils/format";
import CheckoutForm from "../../components/checkoutForm/CheckoutForm";
import { Alert, Loader } from "../../components/status/Status";
import "./Pay.scss";

// Stripe publishable key (pk_test_...), set in frontend/.env.
const STRIPE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const stripePromise = STRIPE_KEY ? loadStripe(STRIPE_KEY) : null;

const Pay = () => {
  const { id } = useParams();
  const [clientSecret, setClientSecret] = useState("");
  const [error, setError] = useState("");
  const requested = useRef(false);

  const { data: gig } = useQuery({
    queryKey: ["gig", id],
    queryFn: () => newRequest.get(`/gigs/single/${id}`).then((res) => res.data),
  });

  useEffect(() => {
    // Create the payment only once (React runs effects twice in development).
    if (!stripePromise || requested.current) return;
    requested.current = true;
    newRequest
      .post(`/orders/create-payment-intent/${id}`)
      .then((res) => setClientSecret(res.data.clientSecret))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  let payment;
  if (!stripePromise) {
    payment = (
      <Alert type="info">
        <span>
          Online payments are not configured yet. Add <code>VITE_STRIPE_PUBLISHABLE_KEY</code> to{" "}
          <code>frontend/.env</code> and <code>STRIPE</code> to <code>backend/.env</code> to enable
          them.
        </span>
      </Alert>
    );
  } else if (error) {
    payment = <Alert>{error}</Alert>;
  } else if (!clientSecret) {
    payment = <Loader label="Preparing secure payment…" />;
  } else {
    payment = (
      <Elements
        stripe={stripePromise}
        options={{
          clientSecret,
          appearance: {
            theme: "stripe",
            variables: { colorPrimary: "#2f5d50", borderRadius: "10px", fontFamily: "Inter, system-ui, sans-serif" },
          },
        }}
      >
        <CheckoutForm amountLabel={gig ? formatPrice(gig.price) : ""} />
      </Elements>
    );
  }

  return (
    <div className="page container pay">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to={`/gig/${id}`}>Back to service</Link>
      </nav>
      <header className="page-header">
        <div>
          <h1>Checkout</h1>
          <p>Review your booking and pay securely.</p>
        </div>
      </header>

      <div className="pay__layout">
        <section className="card pay__card">
          <h3>Payment</h3>
          {payment}
        </section>

        {gig && (
          <aside className="card pay__summary">
            <img src={mediaUrl(gig.cover)} alt="" />
            <div className="pay__summary-body">
              <h3>{gig.title}</h3>
              <p className="muted">{gig.shortTitle}</p>
              <ul>
                <li>
                  <FaClock /> {plural(gig.deliveryTime, "day")} delivery
                </li>
                <li>
                  <FaSyncAlt /> {plural(gig.revisionNumber, "revision")}
                </li>
                {gig.features?.map((feature) => (
                  <li key={feature}>
                    <FaCheck /> {feature}
                  </li>
                ))}
              </ul>
              <div className="pay__total">
                <span>Total</span>
                <strong>{formatPrice(gig.price)}</strong>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};

export default Pay;
