import { useState } from "react";
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { FaLock } from "react-icons/fa";
import { Alert } from "../status/Status";
import "./CheckoutForm.scss";

const CheckoutForm = ({ amountLabel }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsLoading(true);
    setMessage("");

    // On success Stripe redirects to /success; we only get here on errors.
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/success` },
    });

    if (error) {
      setMessage(
        error.type === "card_error" || error.type === "validation_error"
          ? error.message
          : "An unexpected error occurred. Please try again."
      );
    }
    setIsLoading(false);
  };

  return (
    <form className="checkout-form" onSubmit={handleSubmit}>
      <PaymentElement options={{ layout: "tabs" }} />
      <Alert>{message}</Alert>
      <button className="btn btn-primary btn-block" disabled={isLoading || !stripe || !elements}>
        {isLoading ? <span className="spinner" /> : <FaLock />}
        {isLoading ? "Processing…" : `Pay ${amountLabel || "now"}`}
      </button>
      <p className="checkout-form__note">Payments are processed securely by Stripe.</p>
    </form>
  );
};

export default CheckoutForm;
