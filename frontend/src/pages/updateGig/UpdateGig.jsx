import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import newRequest from "../../utils/newRequest";
import { useCurrentUser } from "../../utils/auth";
import GigForm from "../../components/gigForm/GigForm";
import { ErrorState, Loader } from "../../components/status/Status";

const UpdateGig = () => {
  const { id } = useParams();
  const user = useCurrentUser();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { isLoading, error, data: gig } = useQuery({
    queryKey: ["gig", id],
    queryFn: () => newRequest.get(`/gigs/single/${id}`).then((res) => res.data),
  });

  const mutation = useMutation({
    mutationFn: (updated) => newRequest.put(`/gigs/${id}`, updated),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gig", id] });
      queryClient.invalidateQueries({ queryKey: ["myGigs"] });
      queryClient.invalidateQueries({ queryKey: ["gigs"] });
      navigate("/mygigs");
    },
  });

  let content;
  if (isLoading) content = <Loader />;
  else if (error) content = <ErrorState error={error} title="We couldn't load this service" />;
  else if (gig.userId !== user?._id) {
    content = <ErrorState error={{ message: "You can only edit your own services." }} title="Not allowed" />;
  } else {
    content = (
      <GigForm
        key={gig._id}
        initial={gig}
        onSubmit={mutation.mutate}
        submitting={mutation.isPending}
        error={mutation.error}
        submitLabel="Save changes"
      />
    );
  }

  return (
    <div className="page container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/mygigs">My services</Link>
        <span>/</span>
        <span>Edit</span>
      </nav>
      <header className="page-header">
        <div>
          <h1>Edit service</h1>
          {gig && <p>{gig.title}</p>}
        </div>
        {gig && (
          <Link to={`/gig/${id}`} className="btn btn-outline">
            View page
          </Link>
        )}
      </header>
      {content}
    </div>
  );
};

export default UpdateGig;
