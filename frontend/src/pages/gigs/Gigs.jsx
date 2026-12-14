import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FaSearch, FaSeedling } from "react-icons/fa";
import newRequest from "../../utils/newRequest";
import { plural } from "../../utils/format";
import { useCategories } from "../../hooks/useCategories";
import GigCard from "../../components/gigCard/GigCard";
import { EmptyState, ErrorState, Loader } from "../../components/status/Status";
import "./Gigs.scss";

const SORT_OPTIONS = [
  { value: "sales", label: "Best selling" },
  { value: "createdAt", label: "Newest" },
  { value: "rating", label: "Top rated" },
  { value: "price", label: "Price: low to high" },
];

function Gigs() {
  const [params, setParams] = useSearchParams();
  const cat = params.get("cat") || "";
  const search = params.get("search") || "";
  const min = params.get("min") || "";
  const max = params.get("max") || "";
  const sort = params.get("sort") || "sales";

  const [searchInput, setSearchInput] = useState(search);
  const [minInput, setMinInput] = useState(min);
  const [maxInput, setMaxInput] = useState(max);

  // Keep the inputs in sync when the URL changes (e.g. browser back button).
  useEffect(() => setSearchInput(search), [search]);
  useEffect(() => {
    setMinInput(min);
    setMaxInput(max);
  }, [min, max]);

  const { bySlug, categories } = useCategories();

  const { isLoading, error, data = [] } = useQuery({
    queryKey: ["gigs", { cat, search, min, max, sort }],
    queryFn: () =>
      newRequest
        .get("/gigs", { params: { cat, search, min, max, sort } })
        .then((res) => res.data),
  });

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) =>
      value ? next.set(key, value) : next.delete(key)
    );
    setParams(next, { replace: true });
  };

  const applyFilters = (e) => {
    e.preventDefault();
    update({ search: searchInput.trim(), min: minInput, max: maxInput });
  };

  const category = bySlug[cat];
  const title = category?.name || (search ? `Results for “${search}”` : "All services");
  const subtitle =
    category?.description ||
    "Explore wellness services from certified practitioners, with clear prices and delivery times.";
  const hasFilters = Boolean(cat || search || min || max);

  return (
    <div className="page container gigs">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/gigs">Services</Link>
        {category && (
          <>
            <span>/</span>
            <span>{category.name}</span>
          </>
        )}
      </nav>

      <header className="page-header">
        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </header>

      {categories.length > 0 && (
        <div className="chips gigs__cats">
          <button type="button" className={`chip ${!cat ? "active" : ""}`} onClick={() => update({ cat: "" })}>
            All
          </button>
          {categories.map((c) => (
            <button
              type="button"
              key={c._id}
              className={`chip ${cat === c.slug ? "active" : ""}`}
              onClick={() => update({ cat: c.slug })}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      <form className="gigs__toolbar card" onSubmit={applyFilters}>
        <div className="input-icon gigs__search">
          <FaSearch />
          <input
            className="input"
            type="search"
            placeholder="Search services"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search services"
          />
        </div>
        <div className="gigs__price">
          <input
            className="input"
            type="number"
            min="0"
            placeholder="Min $"
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
            aria-label="Minimum price"
          />
          <span>–</span>
          <input
            className="input"
            type="number"
            min="0"
            placeholder="Max $"
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
            aria-label="Maximum price"
          />
        </div>
        <button className="btn btn-primary">Apply</button>
        <label className="gigs__sort">
          <span>Sort by</span>
          <select className="select" value={sort} onChange={(e) => update({ sort: e.target.value })}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </form>

      {isLoading ? (
        <Loader label="Finding services…" />
      ) : error ? (
        <ErrorState error={error} title="We couldn't load services" />
      ) : data.length === 0 ? (
        <EmptyState
          icon={FaSeedling}
          title="No services found"
          action={
            hasFilters && (
              <button type="button" className="btn btn-outline" onClick={() => setParams({}, { replace: true })}>
                Clear filters
              </button>
            )
          }
        >
          {hasFilters
            ? "Try another category, a wider price range or a different search."
            : "No practitioner has published a service yet. Check back soon!"}
        </EmptyState>
      ) : (
        <>
          <p className="gigs__count">{plural(data.length, "service")}</p>
          <div className="grid-cards">
            {data.map((gig) => (
              <GigCard key={gig._id} item={gig} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default Gigs;
