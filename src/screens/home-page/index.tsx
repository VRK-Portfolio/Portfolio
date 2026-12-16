'use client';

import BasicInfoBanner from "@/components/site/basic-info-banner/Basic-Info-Banner";
import RecentBlogsComponent from "@/components/site/recent-blogs/recent-blogs";
import { ExpertiseOverview } from "@/components/site/portfolio/PortfolioSections";

const HomePage = () => {
    return (
        <>
            <div className="home-page studio-shell">
                <BasicInfoBanner />
                <ExpertiseOverview />
                <RecentBlogsComponent title="Technical writing." maxCount={3} className="studio-writing studio-section" />
            </div>
        </>
    )
}

export default HomePage;
