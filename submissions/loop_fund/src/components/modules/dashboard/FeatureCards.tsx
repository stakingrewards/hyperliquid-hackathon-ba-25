import FeatureCard from "./FeatureCard";

const FeatureCards = () => {
  const distribution =
    "Distribute tokens to thousands instantly. One transaction, multiple recipients. Equal or weighted splits with real-time tracking. Execute distribution.";

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(22rem,1fr))] gap-4 md:gap-8">
      <FeatureCard
        title="Distribution"
        linkText="Create Distribution"
        description={distribution}
        imgType="airdrop"
        link="/distribution"
      />
    </div>
  );
};

export default FeatureCards;
