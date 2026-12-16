import SectionHeading from "@/block/site/section-heading/section-heading"
import './experience.css';
import { useDeleteExperience, useGetExpericence } from "@/hooks/useExperience";
import { formatDate } from "@/libs/utils";
import Button from "@/block/ui/button/Button";
import Card from "@/block/ui/card/Card";
import { ExperienceType } from "@/@types/Experience.types";
import ExperienceLoading from "./ExperienceLoading";
import StructuredData from "@/components/site/structured-data/StructuredData";
import { experienceStructuredData } from "@/libs/structured-data";


const ExperienceDetails = ({ experience }: { experience: ExperienceType }) => {
    return (
        <li key={experience._id} className="cmp-my-experience__item">
            <h3 className="cmp-my-experience__company">{experience.company}</h3>
            <p className="cmp-my-experience__duration">{formatDate(experience.positions[0].startDate)} - {experience.positions[experience.positions.length - 1].endDate ? formatDate(experience.positions[experience.positions.length - 1].endDate) : 'Present'}</p>
            <p className="cmp-my-experience__location text-sm">{experience.location}</p>
            {
                experience.positions.map((position, index) => (
                    <div key={index} className="cmp-my-experience__role-container mb-3">
                        <h4 className="cmp-my-experience__role text-lg font-bold">{position.role}</h4>
                        <p className="cmp-my-experience__duration">{formatDate(position.startDate)} - {position.endDate ? formatDate(position.endDate) : 'Present'}</p>
                    </div>
                ))
            }

        </li>
    )
}
export const MyExperienceComponent = ({ className = '', type = 'site', modalOpen }: { className?: string, type?: 'admin' | 'site', modalOpen?: (id?: string) => void }) => {
    const { experienceList, totalExperience, isLoading, isError, error } = useGetExpericence();
    const {deleteExperience} = useDeleteExperience();

    if (type === 'site' && isLoading) {
        return <ExperienceLoading className={className} />;
    }

    if (type === 'site' && isError) {
        return (
            <section id="Experience" className={`cmp-my-experience ${className}`}>
                <div className="container">
                    <p role="alert">{error?.message}</p>
                </div>
            </section>
        );
    }

    if (type === 'site') {
        return (
            <section id="Experience" className={`cmp-my-experience studio-career ${className}`}>
                {experienceList.length > 0 && <StructuredData data={experienceStructuredData(experienceList)} />}
                <div className="container">
                    <p className="studio-eyebrow">00 / The path so far</p>
                    <SectionHeading title="My Experience" subtitle={`${totalExperience}+ years of building for the web.`} />
                    <ul className="studio-career__list">
                        {experienceList.map(experience => (
                            <li className="studio-career__entry" key={experience._id}>
                                <div className="studio-career__company">
                                    <h3>{experience.company}</h3>
                                    <p>{experience.location}</p>
                                </div>
                                <div className="studio-career__roles">
                                    {[...experience.positions].sort((a, b) => b.startDate.getTime() - a.startDate.getTime()).map((position, index) => (
                                        <div className="studio-career__role" key={position._id ?? index}>
                                            <p>{position.role}</p>
                                            <p className="studio-career__dates">
                                                <time dateTime={position.startDate.toISOString()}>{position.startDate.getUTCFullYear()}</time>
                                                <span aria-hidden="true"> / </span><span className="sr-only"> to </span>
                                                {position.endDate ? <time dateTime={position.endDate.toISOString()}>{position.endDate.getUTCFullYear()}</time> : <span className="studio-career__present">Present</span>}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
        );
    }

    return (
            <section id="Experience" className={`cmp-my-experience ${className} cmp-admin__type`}>
                <div className="container">
                    <div className="cmp-admin__heading-actions">
                        <SectionHeading title="Admin Experience" subtitle="Manage your site effectively" />
                        <Button variant="primary" className='cmp-my-skills__add-skill w-40' onClick={() => modalOpen?.()}>Add Experience</Button>
                    </div>
                </div>
                <div className="container">
                    <ul className="cmp-my-experience__list">
                        {
                            experienceList.map((experience) => {
                                    return (
                                        <Card key={experience._id} className="py-3">
                                            <Card.Body>
                                                <ExperienceDetails key={experience._id} experience={experience} />
                                            </Card.Body>
                                            <Card.Footer>
                                                <div className="flex gap-3">
                                                    <Button variant="primary" className='w-40' outline onClick={() => modalOpen?.(experience._id)}>Edit</Button>
                                                    <Button variant="danger" className='w-40' outline onClick={() => deleteExperience(experience._id as string)}>Delete</Button>
                                                </div>
                                            </Card.Footer>
                                        </Card>
                                    )
                            })
                        }
                    </ul>
                </div>
            </section>
    )
}