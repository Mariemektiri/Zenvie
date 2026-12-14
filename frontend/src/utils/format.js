export const formatPrice = (value) =>
  `$${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

// Average star rating of a gig, or 0 when it has no reviews yet.
export const getRating = (gig) =>
  gig?.starNumber > 0 ? gig.totalStars / gig.starNumber : 0;

export const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
