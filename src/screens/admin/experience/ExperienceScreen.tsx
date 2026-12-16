'use client';
import { Modal } from "@/components/admin/ui/AdminUI";
import { useState } from "react";
import { ExperienceList } from "@/components/admin/content/ContentLists";
import AddEditExperience from "@/components/admin/experience/AddEditExperience";

const ExperienceScreen = () => {
    const [isOpenModal, setOpenModal] = useState<{
        isOpen: boolean,
        mode: 'add' | 'edit',
        experienceId?: string | null,
    }>(
        {
            isOpen: false,
            mode: 'add',
            experienceId: null,
        }
    );

    return (
        <>
            <ExperienceList modalOpen={(id?: string) => setOpenModal({ isOpen: true, mode: id ? 'edit' : 'add', experienceId: id ?? null })} />

            {
                isOpenModal.isOpen && (
                    <Modal isOpen={isOpenModal.isOpen} onClose={() => setOpenModal({ isOpen: false, mode: 'add', experienceId: null })} title={isOpenModal.mode === 'add' ? 'Add Experience' : 'Edit Experience'}>
                        <AddEditExperience modalState={isOpenModal} setModalState={setOpenModal} />
                    </Modal>
                )
            }
        </>
    );
};

export default ExperienceScreen;
