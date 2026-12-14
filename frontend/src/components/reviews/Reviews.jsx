import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import { FaRegCommentDots, FaStar } from "react-icons/fa";
import newRequest from "../../utils/newRequest";
import { useCurrentUser } from "../../utils/auth";
import { getErrorMessage } from "../../utils/errors";
import { useUser } from "../../hooks/useUser";
import Avatar from "../avatar/Avatar";
import Stars from "../stars/Stars";
import { Alert, EmptyState, ErrorState, Loader } from "../status/Status";
import "./Reviews.scss";

const Review = ({ review }) => {
  const { data: author } = useUser(review.userId);

  return (
    <article className="review">
      <header className="review__head">
        <Avatar src={author?.img} name={author?.username || ""} size={42} />
        <div>
          <strong>{author?.username || "ZenVie member"}</strong>
          <span className="muted">
            {author?.country ? `${author.country} · ` : ""}
            {moment(review.createdAt).fromNow()}
          </span>
        </div>
        <Stars value={review.star} />
      </header>
      <p>{review.desc}</p>
    </article>
  );
};

const StarPicker = ({ value, onChange }) => (
  <div className="star-picker" role="radiogroup" aria-label="Your rating">
    {[1, 2, 3, 4, 5].map((n) => (
      <button
        key={n}
        type="button"
        role="radio"
        aria-checked={value === n}
        aria-label={`${n} star${n > 1 ? "s" : ""}`}
        className={n <= value ? "on" : ""}
        onClick={() => onChange(n)}
      >
        <FaStar />
      </button>
    ))}
  </div>
);

const Reviews = ({ gigId, ownerId }) => {
  const user = useCurrentUser();
  const queryClient = useQueryClient();
  const [desc, setDesc] = useState("");
  const [star, setStar] = useState(5);

  const { isLoading, error, data = [] } = useQuery({
    queryKey: ["reviews", gigId],
    queryFn: () => newRequest.get(`/reviews/${gigId}`).then((res) => res.data),
  });

  const mutation = useMutation({
    mutationFn: (review) => newRequest.post("/reviews", review),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", gigId] });
      queryClient.invalidateQueries({ queryKey: ["gig", gigId] });
      setDesc("");
      setStar(5);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!desc.trim()) return;
    mutation.mutate({ gigId, desc: desc.trim(), star });
  };

  const alreadyReviewed = user && data.some((review) => review.userId === user._id);
  const canReview = user && !user.isSeller && user._id !== ownerId && !alreadyReviewed;

  return (
    <section className="reviews">
      <h2>Reviews</h2>

      {isLoading ? (
        <Loader label="Loading reviews…" />
      ) : error ? (
        <ErrorState error={error} title="Reviews could not be loaded" />
      ) : data.length === 0 ? (
        <EmptyState icon={FaRegCommentDots} title="No reviews yet">
          Be the first to share how this session went.
        </EmptyState>
      ) : (
        <div className="reviews__list">
          {data.map((review) => (
            <Review key={review._id} review={review} />
          ))}
        </div>
      )}

      {canReview && (
        <form className="reviews__form card" onSubmit={handleSubmit}>
          <h3>Leave a review</h3>
          <StarPicker value={star} onChange={setStar} />
          <textarea
            className="textarea"
            placeholder="How was your experience?"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={4}
            required
          />
          <Alert>{mutation.error && getErrorMessage(mutation.error)}</Alert>
          <button className="btn btn-primary" disabled={mutation.isPending || !desc.trim()}>
            {mutation.isPending ? "Sending…" : "Post review"}
          </button>
        </form>
      )}

      {!user && (
        <p className="reviews__hint muted">
          <Link to="/login" className="link">
            Sign in
          </Link>{" "}
          to leave a review.
        </p>
      )}
    </section>
  );
};

export default Reviews;
