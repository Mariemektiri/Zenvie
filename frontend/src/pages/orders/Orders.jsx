import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { FaComments, FaShoppingBag } from "react-icons/fa";
import newRequest from "../../utils/newRequest";
import { useCurrentUser } from "../../utils/auth";
import { getErrorMessage } from "../../utils/errors";
import { mediaUrl } from "../../utils/media";
import { formatPrice } from "../../utils/format";
import { useUser } from "../../hooks/useUser";
import { Alert, EmptyState, ErrorState, Loader } from "../../components/status/Status";
import "./Orders.scss";

const OrderCard = ({ order, userId, onContact }) => {
  const isSale = order.sellerId === userId;
  const otherId = isSale ? order.buyerId : order.sellerId;
  const { data: other } = useUser(otherId);

  return (
    <article className="order card">
      <Link to={`/gig/${order.gigId}`} className="order__media">
        <img src={mediaUrl(order.img)} alt="" />
      </Link>
      <div className="order__body">
        <span className={`badge ${isSale ? "accent" : ""}`}>{isSale ? "Sold" : "Purchased"}</span>
        <Link to={`/gig/${order.gigId}`} className="order__title">
          {order.title}
        </Link>
        <span className="muted">
          {isSale ? "Client" : "Practitioner"}: {other?.username || "…"} ·{" "}
          {moment(order.createdAt).format("D MMM YYYY")}
        </span>
      </div>
      <div className="order__side">
        <strong>{formatPrice(order.price)}</strong>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => onContact(otherId)}>
          <FaComments /> Message
        </button>
      </div>
    </article>
  );
};

const Orders = () => {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [contactError, setContactError] = useState("");

  const { isLoading, error, data = [] } = useQuery({
    queryKey: ["orders"],
    queryFn: () => newRequest.get("/orders").then((res) => res.data),
  });

  // Opens the conversation with the other person (created if needed).
  const handleContact = async (otherId) => {
    setContactError("");
    try {
      const res = await newRequest.post("/conversations", { to: otherId });
      navigate(`/message/${res.data.id}`);
    } catch (err) {
      setContactError(getErrorMessage(err));
    }
  };

  let content;
  if (isLoading) content = <Loader />;
  else if (error) content = <ErrorState error={error} title="We couldn't load your orders" />;
  else if (data.length === 0) {
    content = (
      <EmptyState
        icon={FaShoppingBag}
        title="No orders yet"
        action={
          <Link to="/gigs" className="btn btn-primary">
            Explore services
          </Link>
        }
      >
        When you book a session, or a client books one of your services, it will appear here.
      </EmptyState>
    );
  } else {
    content = (
      <div className="orders__list">
        {data.map((order) => (
          <OrderCard key={order._id} order={order} userId={user?._id} onContact={handleContact} />
        ))}
      </div>
    );
  }

  return (
    <div className="page container orders">
      <header className="page-header">
        <div>
          <h1>Orders</h1>
          <p>Your completed bookings and sales.</p>
        </div>
      </header>
      <Alert>{contactError}</Alert>
      {content}
    </div>
  );
};

export default Orders;
