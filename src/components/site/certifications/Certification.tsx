import Badge from "@/block/ui/badge/Badge";
import Card from "@/block/ui/card/Card";
import { Award, MoveUpRight } from "lucide-react";
import './certification.css';
import SectionHeading from "@/block/site/section-heading/section-heading";
import Link from "next/link";
import {useCertifications, useDeleteCertifications} from "@/hooks/useCertifications";
import Button from "@/block/ui/button/Button";
import { formatDate } from "@/libs/utils";
import CertificationLoading from "./loading";
import StructuredData from "@/components/site/structured-data/StructuredData";
import { certificationsStructuredData } from "@/libs/structured-data";

const CertificationComponent = ({ className = '', modalOpen, type = 'site' }: { className?: string, modalOpen?: (id?: string) => void, type?: 'admin' | 'site' }) => {
    const { certifications, isLoading, isError, isFetching, refetch } = useCertifications();
    const { deleteCertification } = useDeleteCertifications();
    if (isLoading) {
        return <CertificationLoading type={type} />;
    }
    return (
        <section id="Certifications" className={`cmp-certification ${className} ${type === 'admin' ? 'cmp-admin__type' : 'studio-credentials'}`}>
            {type === 'site' && certifications.length > 0 && <StructuredData data={certificationsStructuredData(certifications)} />}
            <div className="container">
                {
                    type === 'site' && (
                        <>
                            <p className="studio-eyebrow">02 / Always a student</p>
                            <SectionHeading title="Certifications" subtitle="Learning that supports the work." />
                        </>
                    )
                }
                {
                    type === 'admin' && (
                        <>
                            <div className="cmp-admin__heading-actions">
                                <SectionHeading title='Admin View of Certifications' subtitle='Manage and oversee all certifications efficiently.' Tag={'h4'} />
                                <Button variant="primary" className='cmp-admin__add-certification w-40' onClick={() => modalOpen?.()}>Add Certification</Button>
                            </div>
                        </>
                    )
                }
                {isError && (
                    <div role="alert" className="mb-4 space-y-3">
                        <p>Certifications could not be loaded. Please try again.</p>
                        <Button onClick={() => refetch()} disabled={isFetching}>Retry certifications</Button>
                    </div>
                )}
                {!isError && certifications.length === 0 && <p>No certifications available yet.</p>}
                <div className={type === 'site' ? 'cmp-certification__content studio-credential-list' : 'cmp-certification__content grid md:grid-cols-2 xl:grid-cols-3 gap-4'}>
                    {
                        certifications?.map((certification) => type === 'site' ? (
                            <article className="studio-credential" key={certification._id}>
                                <span className="studio-credential__mark" aria-hidden="true"><Award size={24} /></span>
                                <div className="studio-credential__body">
                                    <p className="studio-eyebrow">Issuer : {certification.issuer}</p>
                                    <h3>{certification.title}</h3>
                                    <div className="studio-credential__details">
                                        <p>Issued: <time dateTime={certification.issueDate.toISOString()}>{formatDate(certification.issueDate)}</time></p>
                                        <p>Credential ID: {certification.credentialID}</p>
                                    </div>
                                    <div className="studio-chip-group">{certification.skillsCoverd.map(skill => <span className="studio-chip" key={skill}>{skill}</span>)}</div>
                                </div>
                                <Link href={certification.credentialURL} className="studio-credential__link" target="_blank" rel="noopener noreferrer">
                                    <span>View Credential</span><span className="sr-only">: {certification.title}</span><MoveUpRight size={16} aria-hidden="true" />
                                </Link>
                            </article>
                        ) : (
                            <div className="cmp-certification__item" key={certification._id}>
                                <Card darkType="pure">
                                    <Card.Body>
                                        <div className="cmp-certification__icon">
                                            <Award />
                                        </div>
                                        <h3 className="cmp-certification__title">{certification.title}</h3>
                                        <p className="cmp-certification__issuer">Issuer : {certification.issuer}</p>
                                        <p className="cmp-certification__date">Issued: {formatDate(certification.issueDate)}</p>
                                        <p className="cmp-certification__credential-id">Credential ID: {certification.credentialID}</p>
                                        <div className="cmp-certification__skills inline-flex gap-2 flex-row flex-wrap">
                                            {certification.skillsCoverd.map((skill) => (
                                                <Badge key={skill}>{skill}</Badge>
                                            ))}
                                        </div>
                                    </Card.Body>
                                    <Card.Footer>
                                        <>
                                            <Link href={certification.credentialURL} className="inline-flex gap-3 items-center" target="_blank" rel="noopener noreferrer">
                                                <span>View Credential</span>
                                                <span className="sr-only">: {certification.title}</span>
                                                <MoveUpRight size={16} />
                                            </Link>
                                            {type === 'admin' && (
                                                <>
                                                    <div className="flex gap-2 mt-2">
                                                        <Button variant="primary" outline className="w-1/2" onClick={() => modalOpen?.(certification._id)}>Edit</Button>
                                                        <Button variant="danger" outline className="w-1/2" onClick={() => deleteCertification(certification._id as string)}>Delete</Button>
                                                    </div>
                                                </>
                                            )
                                            }
                                        </>

                                    </Card.Footer>
                                </Card>
                            </div>
                        ))
                    }
                </div>
            </div>
        </section>
    );
};

export default CertificationComponent;
