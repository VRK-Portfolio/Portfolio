import SectionHeading from "@/block/site/section-heading/section-heading";

const ExperienceLoading = ({ className = "" }: { className?: string }) => (
    <section id="Experience" role="status" aria-label="Loading experience" aria-busy="true" className={`cmp-my-experience studio-career ${className}`}>
        <div className="container">
            <p className="studio-eyebrow">00 / The path so far</p>
            <SectionHeading title="My Experience" subtitle="Career history at a glance." />
            <ul aria-hidden="true" className="studio-career__list animate-pulse motion-reduce:animate-none">
                {Array.from({ length: 3 }, (_, index) => (
                    <li key={index} className="studio-career__entry">
                        <div>
                            <div className="shimmer h-6 w-3/4 mb-3" />
                            <div className="shimmer h-4 w-28" />
                        </div>
                        <div className="studio-career__role">
                            <div className="shimmer h-5 w-1/2" />
                            <div className="shimmer h-4 w-28" />
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    </section>
);

export default ExperienceLoading;
