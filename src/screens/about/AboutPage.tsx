"use client";

import { useBasicInfo } from "@/hooks/useBasicInfo";
import MySkillsComponent from "@/components/site/my-skills/My-Skills";
import { MyExperienceComponent } from "@/components/site/my-experience/MyExperience";
import Certification from "@/components/site/certifications/Certification";

export default function AboutPage() {
    const { basicInfo, isBasicInfoError, isBasicInfoLoading, refetch } = useBasicInfo();
    return (
        <div className="studio-shell studio-about">
            <section className="studio-page-intro studio-about__intro">
                <div>
                    <p className="studio-eyebrow">Professional background</p>
                    <h1>Experience.<br /><em>Skills & expertise.</em></h1>
                    {isBasicInfoLoading && <p role="status">Loading profile...</p>}
                    {isBasicInfoError && <p role="alert">Profile could not be loaded. <button onClick={() => refetch()}>Retry profile</button></p>}
                    {!isBasicInfoLoading && !isBasicInfoError && !basicInfo && <p>Profile details have not been added yet.</p>}
                    {basicInfo && <><p className="studio-eyebrow">{basicInfo.name}</p><p>{basicInfo.bio}</p><p>{basicInfo.about_me}</p></>}
                </div>
            </section>
            <nav className="studio-subnav" aria-label="About sections">
                <a href="#Experience">Experience</a><a href="#Skills">Skills</a><a href="#Certifications">Certifications</a>
            </nav>
            <MyExperienceComponent className="studio-section" />
            <MySkillsComponent className="studio-section" />
            <Certification className="studio-section" />
        </div>
    );
}
