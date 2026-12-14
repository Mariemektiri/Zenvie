import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import {
  FaArrowRight,
  FaCalendarCheck,
  FaComments,
  FaEdit,
  FaPlus,
  FaStar,
  FaThList,
  FaWallet,
} from "react-icons/fa";
import newRequest from "../../utils/newRequest";
import { useCurrentUser } from "../../utils/auth";
import { mediaUrl } from "../../utils/media";
import { formatPrice, getRating, plural } from "../../utils/format";
import { useUser } from "../../hooks/useUser";
import Avatar from "../../components/avatar/Avatar";
import Stars from "../../components/stars/Stars";
import { EmptyState, ErrorState, Loader } from "../../components/status/Status";
import "./Dashboard.scss";

const compact = (value, { money = false } = {}) => {
  const options = value >= 10000 ? { notation: "compact", maximumFractionDigits: 1 } : { maximumFractionDigits: 0 };
  const text = new Intl.NumberFormat("en-US", options).format(value);
  return money ? `$${text}` : text;
};

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

const StatTile = ({ icon: Icon, label, value, note }) => (
  <div className="stat card">
    <span className="stat__icon" aria-hidden>
      <Icon />
    </span>
    <span className="stat__label">{label}</span>
    <strong className="stat__value">{value}</strong>
    {note && <span className="stat__note">{note}</span>}
  </div>
);

const BookingRow = ({ order }) => {
  const { data: client } = useUser(order.buyerId);
  return (
    <tr>
      <td>
        <div className="dash__person">
          <Avatar src={client?.img} name={client?.username || ""} size={32} />
          <span>{client?.username || "…"}</span>
        </div>
      </td>
      <td>
        <Link to={`/gig/${order.gigId}`} className="dash__service-link">
          {order.title}
        </Link>
      </td>
      <td className="muted">{moment(order.createdAt).format("D MMM")}</td>
      <td className="dash__amount">{formatPrice(order.price)}</td>
    </tr>
  );
};

const UnreadRow = ({ conversation, userId }) => {
  const otherId = conversation.sellerId === userId ? conversation.buyerId : conversation.sellerId;
  const { data: other } = useUser(otherId);
  return (
    <Link to={`/message/${conversation.id}`} className="dash__message">
      <Avatar src={other?.img} name={other?.username || ""} size={36} />
      <div>
        <strong>{other?.username || "…"}</strong>
        <p>{conversation.lastMessage}</p>
      </div>
      <time>{moment(conversation.updatedAt).fromNow(true)}</time>
    </Link>
  );
};

function Dashboard() {
  const user = useCurrentUser();

  const orders = useQuery({
    queryKey: ["orders"],
    queryFn: () => newRequest.get("/orders").then((res) => res.data),
  });
  const gigs = useQuery({
    queryKey: ["myGigs", user?._id],
    queryFn: () =>
      newRequest.get("/gigs", { params: { userId: user._id, sort: "createdAt" } }).then((res) => res.data),
    enabled: Boolean(user),
  });
  const conversations = useQuery({
    queryKey: ["conversations"],
    queryFn: () => newRequest.get("/conversations").then((res) => res.data),
  });

  const loading = orders.isLoading || gigs.isLoading || conversations.isLoading;
  const error = orders.error || gigs.error || conversations.error;

  const sold = (orders.data || []).filter((o) => o.sellerId === user?._id);
  const myGigs = gigs.data || [];
  const unread = (conversations.data || []).filter((c) =>
    c.sellerId === user?._id ? !c.readBySeller : !c.readByBuyer
  );

  const earnings = sold.reduce((sum, o) => sum + o.price, 0);
  const totalStars = myGigs.reduce((sum, g) => sum + g.totalStars, 0);
  const reviewCount = myGigs.reduce((sum, g) => sum + g.starNumber, 0);
  const avgRating = reviewCount ? totalStars / reviewCount : 0;
  const topGigs = [...myGigs].sort((a, b) => b.sales - a.sales || getRating(b) - getRating(a)).slice(0, 4);

  let content;
  if (loading) content = <Loader label="Loading your dashboard…" />;
  else if (error) content = <ErrorState error={error} title="We couldn't load your dashboard" />;
  else {
    content = (
      <>
        <section className="dash__stats" aria-label="Key figures">
          <StatTile icon={FaWallet} label="Earnings" value={compact(earnings, { money: true })} note="All completed bookings" />
          <StatTile icon={FaCalendarCheck} label="Bookings" value={compact(sold.length)} note={plural(new Set(sold.map((o) => o.buyerId)).size, "client")} />
          <StatTile
            icon={FaStar}
            label="Average rating"
            value={reviewCount ? avgRating.toFixed(1) : "–"}
            note={reviewCount ? `From ${plural(reviewCount, "review")}` : "No reviews yet"}
          />
          <StatTile icon={FaThList} label="Active services" value={compact(myGigs.length)} note="Visible to clients" />
          <StatTile
            icon={FaComments}
            label="Unread messages"
            value={compact(unread.length)}
            note={unread.length ? "Clients are waiting" : "You're all caught up"}
          />
        </section>

        <div className="dash__grid">
          <section className="card dash__panel">
            <header className="dash__panel-head">
              <h3>Recent bookings</h3>
              <Link to="/orders" className="link">
                All orders <FaArrowRight />
              </Link>
            </header>
            {sold.length === 0 ? (
              <EmptyState icon={FaCalendarCheck} title="No bookings yet">
                When a client books one of your services, it will appear here.
              </EmptyState>
            ) : (
              <div className="table-wrap">
                <table className="table dash__table">
                  <thead>
                    <tr>
                      <th>Client</th>
                      <th>Service</th>
                      <th>Date</th>
                      <th className="dash__amount">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sold.slice(0, 6).map((order) => (
                      <BookingRow key={order._id} order={order} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="dash__side">
            <section className="card dash__panel">
              <header className="dash__panel-head">
                <h3>Unread messages</h3>
                <Link to="/messages" className="link">
                  Inbox <FaArrowRight />
                </Link>
              </header>
              {unread.length === 0 ? (
                <p className="dash__empty">No unread messages. Nice!</p>
              ) : (
                <div className="dash__messages">
                  {unread.slice(0, 4).map((c) => (
                    <UnreadRow key={c.id} conversation={c} userId={user?._id} />
                  ))}
                </div>
              )}
            </section>

            <section className="card dash__panel">
              <header className="dash__panel-head">
                <h3>Your top services</h3>
                <Link to="/mygigs" className="link">
                  Manage <FaArrowRight />
                </Link>
              </header>
              {topGigs.length === 0 ? (
                <EmptyState
                  title="No services yet"
                  action={
                    <Link to="/add" className="btn btn-primary btn-sm">
                      <FaPlus /> Create your first service
                    </Link>
                  }
                />
              ) : (
                <ul className="dash__services">
                  {topGigs.map((gig) => (
                    <li key={gig._id}>
                      <img src={mediaUrl(gig.cover)} alt="" />
                      <div>
                        <Link to={`/gig/${gig._id}`} className="dash__service-link">
                          {gig.title}
                        </Link>
                        <span className="muted">
                          {formatPrice(gig.price)} · {plural(gig.sales, "booking")}
                        </span>
                        <Stars value={getRating(gig)} count={gig.starNumber} />
                      </div>
                      <Link to={`/update/${gig._id}`} className="icon-btn" aria-label={`Edit ${gig.title}`} title="Edit">
                        <FaEdit />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="page container dash">
      <header className="page-header">
        <div>
          <span className="eyebrow">Practitioner dashboard</span>
          <h1>
            {greeting()}, {user?.username}
          </h1>
          <p>Here is how your practice is doing on ZenVie.</p>
        </div>
        <div className="dash__actions">
          <Link to="/mygigs" className="btn btn-outline">
            My services
          </Link>
          <Link to="/add" className="btn btn-primary">
            <FaPlus /> New service
          </Link>
        </div>
      </header>
      {content}
    </div>
  );
}

export default Dashboard;
