import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import newRequest from "../../utils/newRequest";
import GigForm from "../../components/gigForm/GigForm";

const Add = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (gig) => newRequest.post("/gigs", gig).then((res) => res.data),
    onSuccess: (gig) => {
      queryClient.invalidateQueries({ queryKey: ["myGigs"] });
      queryClient.invalidateQueries({ queryKey: ["gigs"] });
      navigate(`/gig/${gig._id}`);
    },
  });

  return (
    <div className="page container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/mygigs">My services</Link>
        <span>/</span>
        <span>New service</span>
      </nav>
      <header className="page-header">
        <div>
          <h1>Create a new service</h1>
          <p>Describe what you offer, add a few photos and set your price. You can edit it anytime.</p>
        </div>
      </header>
      <GigForm
        onSubmit={mutation.mutate}
        submitting={mutation.isPending}
        error={mutation.error}
        submitLabel="Publish service"
      />
    </div>
  );
};

export default Add;
