import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  FaAppleAlt,
  FaHandHoldingHeart,
  FaHeart,
  FaLeaf,
  FaMoon,
  FaOm,
  FaSpa,
} from "react-icons/fa";
import newRequest from "../utils/newRequest";

const ICONS = {
  yoga: FaSpa,
  meditation: FaOm,
  nutrition: FaAppleAlt,
  "emotional-wellbeing": FaHeart,
  sleep: FaMoon,
  massage: FaHandHoldingHeart,
};

export const categoryIcon = (slug) => ICONS[slug] || FaLeaf;

// Categories come from the API (seeded automatically on first start).
export const useCategories = () => {
  const query = useQuery({
    queryKey: ["categories"],
    queryFn: () => newRequest.get("/categories").then((res) => res.data),
    staleTime: Infinity,
  });

  const categories = useMemo(() => query.data || [], [query.data]);
  const bySlug = useMemo(
    () => Object.fromEntries(categories.map((category) => [category.slug, category])),
    [categories]
  );

  return { ...query, categories, bySlug };
};
