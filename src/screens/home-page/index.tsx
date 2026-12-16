'use client';

import BasicInfoBanner from "@/components/site/basic-info-banner/Basic-Info-Banner";
import RecentBlogsComponent from "@/components/site/recent-blogs/recent-blogs";
import { ExpertiseOverview } from "@/components/site/portfolio/PortfolioSections";

const HomePage = () => {
    return (
        <>
            <div className="home-page">
                <div className="studio-hero-backdrop">
                    <div className="studio-shell">
                        <BasicInfoBanner />
                    </div>
                </div>
                <div className="studio-shell">
                    <ExpertiseOverview />
                    <RecentBlogsComponent title="Technical writing." maxCount={3} className="studio-writing studio-section" />
                </div>
            </div>
        </>
    )
}

export default HomePage;
