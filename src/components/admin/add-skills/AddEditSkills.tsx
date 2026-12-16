import { MySkillsType } from "@/@types/MySkills.types";
import { Button, Input } from "@/components/admin/ui/AdminUI";
import { useCreateSkill, useSkills, useUpdateSkill } from "@/hooks/useSkills";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

interface AddEditSkillsProps {
    modalState: { isOpen: boolean; mode: 'add' | 'edit'; skillId?: string | null };
    setModalState: React.Dispatch<React.SetStateAction<{ isOpen: boolean; mode: 'add' | 'edit'; skillId?: string | null }>>;
}

type SkillFormValues = Omit<MySkillsType, 'icon'> & { icon?: FileList };

const AddEditSkills = ({ modalState, setModalState }: AddEditSkillsProps) => {
    const { mode, skillId } = modalState;
    const { skills } = useSkills();
    const { createSkill } = useCreateSkill();
    const { updateSkill } = useUpdateSkill();
    const { register, handleSubmit, formState: { errors }, reset } = useForm<SkillFormValues>({
        defaultValues: { name: '', category: '', icon: undefined },
    });
    const [error, setError] = useState<string | null>(null);
    const currentSkill = skills.find(skill => skill._id === skillId);
    const existingIconUrl = typeof currentSkill?.icon === 'string' ? currentSkill.icon : '';
    const closeModal = () => setModalState({ isOpen: false, mode: 'add', skillId: null });

    useEffect(() => {
        reset({
            name: mode === 'edit' ? currentSkill?.name ?? '' : '',
            category: mode === 'edit' ? currentSkill?.category ?? '' : '',
            icon: undefined,
        });
    }, [mode, currentSkill, reset]);

    const onSubmit = (values: SkillFormValues) => {
        setError(null);
        const data: MySkillsType = {
            ...(mode === 'edit' ? { _id: skillId ?? undefined } : {}),
            name: values.name,
            category: values.category,
            icon: values.icon?.[0] ?? existingIconUrl,
        };
        const callbacks = {
            onSuccess: () => { reset(); closeModal(); },
            onError: (err: Error) => setError(err.message),
        };
        if (mode === 'edit' && skillId) {
            updateSkill(data, callbacks);
        } else {
            createSkill(data, callbacks);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            {error && <p role="alert" className="form-error text-red-500 mb-2">{error}</p>}
            <Input {...register('name', { required: 'Skill Name is required' })} placeholder="Name" error={errors.name?.message} label="Skill Name" />
            <Input {...register('category', { required: 'Category is required' })} placeholder="Category" error={errors.category?.message} label="Category" />
            <Input type="file" accept=".svg,.png,.jpg,.jpeg,.webp"
                {...register('icon', { required: mode === 'add' || !existingIconUrl ? 'Icon is required' : false })}
                placeholder="Icon" error={errors.icon?.message}
                label={mode === 'edit' ? 'Update Icon (Optional)' : 'Skill Icon / Skill Image'} />
            <div className="admin-form-actions">
                <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
                <Button type="submit" variant="primary">{mode === 'edit' ? 'Update Skill' : 'Submit'}</Button>
            </div>
        </form>
    );
};

export default AddEditSkills;
