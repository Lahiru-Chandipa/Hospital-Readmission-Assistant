// Coloured Low / Medium / High label
export default function TierBadge({ tier, suffix = "" }) {
  return <span className={`tier tier-${tier.toLowerCase()}`}>{tier}{suffix}</span>;
}