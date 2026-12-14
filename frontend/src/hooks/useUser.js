import { useQuery } from "@tanstack/react-query";
import newRequest from "../utils/newRequest";

// Public profile of any user, cached by id.
export const useUser = (id) =>
  useQuery({
    queryKey: ["user", id],
    queryFn: () => newRequest.get(`/users/${id}`).then((res) => res.data),
    enabled: Boolean(id),
    staleTime: 5 * 60 * 1000,
  });
