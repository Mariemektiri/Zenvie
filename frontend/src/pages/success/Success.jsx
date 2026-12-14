import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FaCheck } from "react-icons/fa";
import newRequest from "../../utils/newRequest";
import { ErrorState, Loader } from "../../components/status/Status";

const Success = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const paymentIntent = params.get("payment_intent");
  const [status, setStatus] = useState("confirming");
  const [error, setError] = useState(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    if (!paymentIntent) {
      setError({ message: "No payment information was found in the link." });
      setStatus("error");
      return;
    }

    newRequest
      .put("/orders", { payment_intent: paymentIntent })
      .then(() => setStatus("done"))
      .catch((err) => {
        setError(err);
        setStatus("error");
      });
  }, [paymentIntent]);

  useEffect(() => {
    if (status !== "done") return;
    const timer = setTimeout(() => navigate("/orders"), 5000);
    return () => clearTimeout(timer);
  }, [status, navigate]);

  return (
    <div className="page container">
      {status === "confirming" && <Loader label="Confirming your payment…" />}
      {status === "error" && (
        <ErrorState
          error={error}
          title="We couldn't confirm your payment"
          action={
            <Link to="/orders" className="btn btn-outline">
              Go to orders
            </Link>
          }
        />
      )}
      {status === "done" && (
        <div className="status">
          <span className="status-icon">
            <FaCheck />
          </span>
          <h2>Payment successful</h2>
          <p>Thank you! Your booking is confirmed. Taking you to your orders in a few seconds…</p>
          <Link to="/orders" className="btn btn-primary">
            View my orders
          </Link>
        </div>
      )}
    </div>
  );
};

export default Success;
