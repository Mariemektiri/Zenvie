import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import { FaArrowLeft, FaPaperPlane } from "react-icons/fa";
import newRequest from "../../utils/newRequest";
import { useCurrentUser } from "../../utils/auth";
import { getErrorMessage } from "../../utils/errors";
import { createSocket } from "../../utils/socket";
import { useUser } from "../../hooks/useUser";
import Avatar from "../../components/avatar/Avatar";
import { Alert, ErrorState, Loader } from "../../components/status/Status";
import "./Message.scss";

const Message = () => {
  const { id } = useParams();
  const user = useCurrentUser();
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const bottomRef = useRef(null);

  const conversationQuery = useQuery({
    queryKey: ["conversation", id],
    queryFn: () => newRequest.get(`/conversations/single/${id}`).then((res) => res.data),
  });
  const conversation = conversationQuery.data;
  const otherId = conversation && (conversation.sellerId === user?._id ? conversation.buyerId : conversation.sellerId);
  const { data: other } = useUser(otherId);

  const { isLoading, error, data: messages = [] } = useQuery({
    queryKey: ["messages", id],
    queryFn: () => newRequest.get(`/messages/${id}`).then((res) => res.data),
  });

  // Mark the conversation as read when it is opened.
  useEffect(() => {
    newRequest
      .put(`/conversations/${id}`)
      .then(() => queryClient.invalidateQueries({ queryKey: ["conversations"] }))
      .catch(() => {});
  }, [id, queryClient]);

  // Live updates: the server pushes new messages to everyone in the conversation.
  useEffect(() => {
    const socket = createSocket();
    socket.on("connect", () => socket.emit("join-conversation", id));
    socket.on("new-message", (message) => {
      queryClient.setQueryData(["messages", id], (old = []) =>
        old.some((m) => m._id === message._id) ? old : [...old, message]
      );
      newRequest.put(`/conversations/${id}`).catch(() => {});
    });
    return () => {
      socket.emit("leave-conversation", id);
      socket.disconnect();
    };
  }, [id, queryClient]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  const mutation = useMutation({
    mutationFn: (desc) => newRequest.post("/messages", { conversationId: id, desc }).then((res) => res.data),
    onSuccess: (message) => {
      queryClient.setQueryData(["messages", id], (old = []) =>
        old.some((m) => m._id === message._id) ? old : [...old, message]
      );
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      setText("");
    },
  });

  const send = () => {
    const desc = text.trim();
    if (desc && !mutation.isPending) mutation.mutate(desc);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    send();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  if (conversationQuery.error) {
    return (
      <div className="page container">
        <ErrorState
          error={conversationQuery.error}
          title="Conversation not found"
          action={
            <Link to="/messages" className="btn btn-outline">
              Back to messages
            </Link>
          }
        />
      </div>
    );
  }

  let body;
  if (isLoading) body = <Loader />;
  else if (error) body = <ErrorState error={error} title="Messages could not be loaded" />;
  else if (messages.length === 0) {
    body = <p className="chat__empty">No messages yet. Start the conversation below.</p>;
  } else {
    body = messages.map((m) => {
      const mine = m.userId === user?._id;
      return (
        <div className={`bubble ${mine ? "is-mine" : ""}`} key={m._id}>
          {!mine && <Avatar src={other?.img} name={other?.username || ""} size={32} />}
          <div>
            <p>{m.desc}</p>
            <time>{moment(m.createdAt).format("D MMM, HH:mm")}</time>
          </div>
        </div>
      );
    });
  }

  return (
    <div className="page container chat-page">
      <div className="chat card">
        <header className="chat__header">
          <Link to="/messages" className="icon-btn" aria-label="Back to messages">
            <FaArrowLeft />
          </Link>
          <Avatar src={other?.img} name={other?.username || ""} size={42} />
          <div>
            <strong>{other?.username || "…"}</strong>
            {conversation && (
              <span className="muted">
                {conversation.sellerId === user?._id ? "Client" : "Practitioner"}
              </span>
            )}
          </div>
        </header>

        <div className="chat__messages">
          {body}
          <div ref={bottomRef} />
        </div>

        <form className="chat__composer" onSubmit={handleSubmit}>
          <textarea
            className="textarea"
            placeholder="Write a message…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            aria-label="Message"
          />
          <button className="btn btn-primary" disabled={!text.trim() || mutation.isPending} aria-label="Send">
            <FaPaperPlane />
          </button>
        </form>
        {mutation.error && (
          <div className="chat__error">
            <Alert>{getErrorMessage(mutation.error)}</Alert>
          </div>
        )}
      </div>
    </div>
  );
};

export default Message;
