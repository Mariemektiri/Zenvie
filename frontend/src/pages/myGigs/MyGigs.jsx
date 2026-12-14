import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FaEdit, FaPlus, FaSeedling, FaTrash } from "react-icons/fa";
import newRequest from "../../utils/newRequest";
import { useCurrentUser } from "../../utils/auth";
import { getErrorMessage } from "../../utils/errors";
import { mediaUrl } from "../../utils/media";
import { formatPrice, getRating } from "../../utils/format";
import Stars from "../../components/stars/Stars";
import { Alert, EmptyState, ErrorState, Loader } from "../../components/status/Status";
import "./MyGigs.scss";

function MyGigs() {
  const user = useCurrentUser();
  const queryClient = useQueryClient();

  const { isLoading, error, data = [] } = useQuery({
    queryKey: ["myGigs", user?._id],
    queryFn: () =>
      newRequest.get("/gigs", { params: { userId: user._id, sort: "createdAt" } }).then((res) => res.data),
    enabled: Boolean(user),
  });

  const deletion = useMutation({
    mutationFn: (id) => newRequest.delete(`/gigs/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myGigs"] });
      queryClient.invalidateQueries({ queryKey: ["gigs"] });
    },
  });

  const handleDelete = (gig) => {
    if (window.confirm(`Delete "${gig.title}"? This cannot be undone.`)) deletion.mutate(gig._id);
  };

  const newButton = (
    <Link to="/add" className="btn btn-primary">
      <FaPlus /> New service
    </Link>
  );

  let content;
  if (isLoading) content = <Loader />;
  else if (error) content = <ErrorState error={error} title="We couldn't load your services" />;
  else if (data.length === 0) {
    content = (
      <EmptyState icon={FaSeedling} title="You have no services yet" action={newButton}>
        Create your first service so clients can find and book you.
      </EmptyState>
    );
  } else {
    content = (
      <div className="card table-wrap">
        <table className="table my-gigs__table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Price</th>
              <th>Bookings</th>
              <th>Rating</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {data.map((gig) => (
              <tr key={gig._id}>
                <td>
                  <Link to={`/gig/${gig._id}`} className="my-gigs__service">
                    <img src={mediaUrl(gig.cover)} alt="" />
                    <span>{gig.title}</span>
                  </Link>
                </td>
                <td>{formatPrice(gig.price)}</td>
                <td>{gig.sales}</td>
                <td>
                  <Stars value={getRating(gig)} count={gig.starNumber} />
                </td>
                <td>
                  <div className="my-gigs__actions">
                    <Link to={`/update/${gig._id}`} className="icon-btn" title="Edit" aria-label="Edit">
                      <FaEdit />
                    </Link>
                    <button
                      type="button"
                      className="icon-btn danger"
                      onClick={() => handleDelete(gig)}
                      disabled={deletion.isPending}
                      title="Delete"
                      aria-label="Delete"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="page container my-gigs">
      <header className="page-header">
        <div>
          <h1>My services</h1>
          <p>Manage what you offer on ZenVie.</p>
        </div>
        {data.length > 0 && newButton}
      </header>
      {deletion.error && <Alert>{getErrorMessage(deletion.error)}</Alert>}
      {content}
    </div>
  );
}

export default MyGigs;
