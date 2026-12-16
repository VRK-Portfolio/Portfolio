import SectionHeading from "@/block/site/section-heading/section-heading";
import Card from "@/block/ui/card/Card";

const SkillLoading = ({type}: {type?: 'admin' | 'site'}) => {
    if (type !== 'admin') {
        return (
            <section role="status" aria-label="Loading skills" aria-busy="true" className="cmp-my-skills studio-toolkit">
                <div className="container">
                    <p className="studio-eyebrow">01 / The engineering toolkit</p>
                    <SectionHeading title="My Skills" subtitle="The tools behind the work." />
                    <div className="studio-skill-groups animate-pulse motion-reduce:animate-none" aria-hidden="true">
                        {Array.from({ length: 3 }, (_, index) => (
                            <div className="studio-skill-group" key={index}>
                                <div className="shimmer h-4 w-28" />
                                <div className="studio-skill-group__items">
                                    {Array.from({ length: 4 }, (_, item) => <div className="shimmer h-8 w-3/4" key={item} />)}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        );
    }
    return (
        <section className={`cmp-my-skills ${type === 'admin' ? 'cmp-admin__type' : ''}`}>
            <div className="container">
                <SectionHeading title='My Skills' subtitle='Skilled full-stack engineer developing efficient frontend, backend, and database solutions.' />
                <ul className='cmp-my-skills__list grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 animate-pulse'>
                    {new Array(6).fill(null).map((_, key) => (
                        <li key={key} className='cmp-my-skills__list-item'>
                            <Card darkType='pure'>
                                <Card.Body>
                                    <div className='cmp-my-skills__content'>
                                        <div
                                            className='shimmer size-12'
                                        ></div>
                                        <div className='cmp-my-skills__content-heading'>
                                            <div className='cmp-my-skills__list-item-title shimmer w-25 h-2 mb-1'></div>
                                            <div className='cmp-my-skills__list-item-category w-20 h-2 shimmer'></div>
                                        </div>
                                    </div>
                                </Card.Body>
                            </Card>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
};

export default SkillLoading;