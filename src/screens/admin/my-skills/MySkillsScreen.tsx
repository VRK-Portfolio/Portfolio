'use client';
import { SkillsList } from "@/components/admin/content/ContentLists";
import { Modal } from "@/components/admin/ui/AdminUI";
import AddEditSkills from "../../../components/admin/add-skills/AddEditSkills";
import { useState } from "react";

const MySkillsScreen = () => {
    const [isOpenModal, setOpenModal] = useState<{
        isOpen: boolean,
        mode: 'add' | 'edit',
        skillId?: string | null,
    }>(
        {
            isOpen: false,
            mode: 'add',
            skillId: null,
        }
    );

    return (
        <>
            <SkillsList modalOpen={(id?: string) => setOpenModal({ isOpen: true, mode: id ? 'edit' : 'add', skillId: id ?? null })} />

            {
                isOpenModal.isOpen && (
                    <Modal isOpen={isOpenModal.isOpen} onClose={() => setOpenModal({ isOpen: false, mode: 'add', skillId: null })} title={isOpenModal.mode === 'add' ? 'Add Skill' : 'Edit Skill'}>
                        <AddEditSkills modalState={isOpenModal} setModalState={setOpenModal} />
                    </Modal>
                )
            }
        </>
    );
};

export default MySkillsScreen;
