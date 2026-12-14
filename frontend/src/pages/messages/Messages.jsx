import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { FaComments } from "react-icons/fa";
import newRequest from "../../utils/newRequest";
import { useCurrentUser } from "../../utils/auth";
import { useUser } from "../../hooks/useUser";
import Avatar from "../../components/avatar/Avatar";
import { EmptyState, ErrorState, Loader } from "../../components/status/Status";
import "./Messages.scss";

const ConversationRow = ({ conversation, userId }) => {
  const isSeller = conversation.sellerId === userId;
  const otherId = isSeller ? conversation.buyerId : conversation.sellerId;
  const unread = isSeller ? !conversation.readBySeller : !conversation.readByBuyer;
  const { data: other } = useUser(otherId);

  return (
    <Link to={`/message/${conversation.id}`} className={`conversation ${unread ? "is-unread" : ""}`}>
      <Avatar src={other?.img} name={other?.username || ""} size={48} />
      <div className="conversation__body">
        <div className="conversation__top">
          <strong>{other?.username || "…"}</strong>
          <span className="badge neutral">{isSeller ? "Client" : "Practitioner"}</span>
          <time>{moment(conversation.updatedAt).fromNow()}</time>
        </div>
        <p>{conversation.lastMessage || "No messages yet. Say hello!"}</p>
      </div>
      {unread && <span className="conversation__dot" aria-label="Unread" />}
    </Link>
  );
};

const Messages = () => {
  const user = useCurrentUser();

  const { isLoading, error, data = [] } = useQuery({
    queryKey: ["conversations"],
    queryFn: () => newRequest.get("/conversations").then((res) => res.data),
    refetchInterval: 30000,
  });

  let content;
  if (isLoading) content = <Loader />;
  else if (error) content = <ErrorState error={error} title="We couldn't load your messages" />;
  else if (data.length === 0) {
    content = (
      <EmptyState
        icon={FaComments}
        title="No conversations yet"
        action={
          <Link to="/gigs" className="btn btn-primary">
            Find a practitioner
          </Link>
        }
      >
        Message a practitioner from any service page to ask a question before you book.
      </EmptyState>
    );
  } else {
    content = (
      <div className="card conversations">
        {data.map((conversation) => (
          <ConversationRow key={conversation.id} conversation={conversation} userId={user?._id} />
        ))}
      </div>
    );
  }

  return (
    <div className="page container messages-page">
      <header className="page-header">
        <div>
          <h1>Messages</h1>
          <p>Your conversations with practitioners and clients.</p>
        </div>
      </header>
      {content}
    </div>
  );
};

export default Messages;
