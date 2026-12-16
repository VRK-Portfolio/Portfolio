import SectionHeading from '@/block/site/section-heading/section-heading';
import './my-skills.css';
import Image from 'next/image';
import { useDeleteSkills, useSkills } from '@/hooks/useSkills';
import SkillLoading from './SkillLoading';
import Card from '@/block/ui/card/Card';
import Button from '@/block/ui/button/Button';
import StructuredData from '@/components/site/structured-data/StructuredData';
import { skillsStructuredData } from '@/libs/structured-data';


const MySkillsComponent = ({ className, type = 'site', modalOpen }: { className?: string, type?: 'admin' | 'site', modalOpen?: (id?: string | undefined) => void }) => {

    const { skills, isSkillsLoading } = useSkills();
    const { deleteSkill, isDeleting } = useDeleteSkills();
    const SkillTitle = type === 'site' ? 'p' : 'h3';
    if (isSkillsLoading) {
        return <SkillLoading type={type} />;
    }
    return (
        <section className={`cmp-my-skills ${className ?? ''} ${type === 'admin' ? 'cmp-admin__type' : 'studio-toolkit'}`} id="Skills">
            {type === 'site' && skills.length > 0 && <StructuredData data={skillsStructuredData(skills)} />}
            <div className="container">
                {
                    type === 'site' && (
                        <>
                            <p className="studio-eyebrow">01 / The engineering toolkit</p>
                            <SectionHeading title='My Skills' subtitle='The tools behind the work.' />
                        </>
                    )
                }
                {
                    type === 'admin' && (
                        <>
                            <div className="cmp-admin__heading-actions">
                                <SectionHeading title='Admin View of My Skills' subtitle='Manage and oversee all skills efficiently.' Tag={'h4'} />
                                <Button variant="primary" className='cmp-my-skills__add-skill w-40' onClick={() => modalOpen?.()}>Add Skill</Button>
                            </div>
                        </>
                    )
                }
                {type === 'site' ? (
                    <div className="studio-skill-groups">
                        {[...new Set(skills.map(skill => skill.category))].map(category => (
                            <div className="studio-skill-group" key={category}>
                                <h3 className="studio-skill-group__category">{category}</h3>
                                <ul className="studio-skill-group__items" aria-label={category}>
                                    {skills.filter(skill => skill.category === category).map(skill => (
                                        <li key={skill.name} className="studio-skill">
                                            {typeof skill.icon === 'string' && <span className="studio-skill__icon"><Image src={skill.icon} alt="" width={24} height={24} loading="lazy" /></span>}
                                            <span>{skill.name}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                        {skills.length === 0 && <ul aria-label="Skills" />}
                    </div>
                ) : (
                <ul className="cmp-my-skills__list grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {skills.map(skill => (
                        <li key={skill.name} className='cmp-my-skills__list-item'>
                            <Card darkType='pure' className='flex w-full flex-col items-stretch h-full justify-between'>
                                <Card.Body>
                                    <div className='cmp-my-skills__content'>
                                        <Image
                                            src={skill.icon as string}
                                            alt={`${skill.name} Skill Icon`}
                                            width={50}
                                            height={50}
                                        />
                                        <div className='cmp-my-skills__content-heading'>
                                            <SkillTitle className='cmp-my-skills__list-item-title'>{skill.name}</SkillTitle>
                                            <p className='cmp-my-skills__list-item-category'>{skill.category}</p>
                                        </div>
                                    </div>
                                </Card.Body>
                                {
                                    type === 'admin' && (
                                        <Card.Footer>
                                            <div className="flex gap-2">
                                                <Button className='cmp-my-skills__list-item-action w-1/2' outline onClick={() => modalOpen?.(skill._id!)}>Edit</Button>
                                                <Button className='cmp-my-skills__list-item-action w-1/2' variant='danger' outline onClick={() => deleteSkill(skill._id!)} disabled={isDeleting}>
                                                    {isDeleting ? 'Deleting...' : 'Delete'}
                                                </Button>
                                            </div>
                                        </Card.Footer>
                                    )
                                }

                            </Card>
                        </li>
                    ))}
                </ul>
                )}
            </div>
        </section>
    );
};

export default MySkillsComponent;