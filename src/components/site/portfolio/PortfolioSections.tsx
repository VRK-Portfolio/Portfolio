import { ArrowRight } from "lucide-react";
import { TransitionLink as Link } from "@/components/site/page-transition/PageTransition";

export function ExpertiseOverview() {
    return (
        <section className="studio-section" aria-labelledby="expertise-heading">
            <div className="studio-section-heading">
                <div><p className="studio-eyebrow">What I do</p><h2 id="expertise-heading">Engineering focus.</h2></div>
                <Link href="/about#Experience" className="studio-text-link">Experience & skills <ArrowRight size={18} aria-hidden="true" /></Link>
            </div>
            <div className="studio-expertise">
                {[
                    ["01", "Frontend engineering", "React and Next.js interfaces with a focus on accessibility, responsiveness, and performance."],
                    ["02", "Frontend architecture", "Modular systems, reusable components, and clear boundaries between content, data, and presentation."],
                    ["03", "AI integration", "Retrieval-augmented generation, LLM orchestration, and AI-native web experiences."],
                ].map(([number, title, description]) => (
                    <article key={number}><span className="studio-eyebrow">/{number}</span><h3>{title}</h3><p>{description}</p></article>
                ))}
            </div>
        </section>
    );
}
