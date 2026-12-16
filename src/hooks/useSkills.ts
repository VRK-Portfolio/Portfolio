import { ApiGetResponse } from "@/@types/ApiResponse.types";
import { MySkillsSchema, MySkillsType } from "@/@types/MySkills.types";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import z from "zod";

export const useSkills = () => {
    const query = useQuery({
        queryKey: ['skills'],
        queryFn: async(): Promise<MySkillsType[]> => {
            const response = await fetch('/api/my-skills');
            if (!response.ok) {
                throw new Error('Failed to fetch skills');
            }
            const res:ApiGetResponse<MySkillsType[]> = await response.json();
            if(!res.success) {
                throw new Error('Failed to fetch skills');
            }
            return z.array(MySkillsSchema).parse(res.data);
        }
    });
    return {
        skills: query.data ?? [],
        skillsCount: query.data?.length ?? 0,
        isSkillsLoading: query.isLoading,
        isSkillsError: query.isError,
        skillsError: query.error,
        refetch: query.refetch,
    };
};


export const useDeleteSkills = () => {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: async (id: string) => {
            const response = await fetch(`/api/my-skills/${id}`, {
                method: 'DELETE',
            });
            if (!response.ok) {
                throw new Error('Failed to delete skill');
            }
            const res: ApiGetResponse<null> = await response.json();
            if (!res.success) {
                throw new Error('Failed to delete skill');
            }
            return res.data;
        },
        onSuccess: () => {
            // Automatically refetch the skills list
            queryClient.invalidateQueries({ queryKey: ['skills'] });
        },
    });

    return {
        deleteSkill: mutation.mutate,
        isDeleting: mutation.isPending,
        isDeleteError: mutation.isError,
        deleteError: mutation.error,
    };
};


async function uploadSkillIcon(icon: MySkillsType["icon"]): Promise<string> {
    if (typeof icon === 'string') return icon;
    const body = new FormData();
    body.append('file', icon);
    const response = await fetch('/api/upload', { method: 'POST', body });
    if (!response.ok) throw new Error('Failed to upload icon');
    return z.object({ fileUrl: z.string().min(1) }).parse(await response.json()).fileUrl;
}

export const useCreateSkill = () => {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: async (data: MySkillsType) => {
            const iconUrl = await uploadSkillIcon(data.icon);
            const newSkill = { ...data, icon: iconUrl };

            const response = await fetch('/api/my-skills', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newSkill),
            });
            if (!response.ok) {
                throw new Error('Failed to create skill');
            }
            const res: ApiGetResponse<MySkillsType> = await response.json();
            if (!res.success) {
                throw new Error('Failed to create skill');
            }
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['skills'] });
        },
    });

    return {
        createSkill: mutation.mutate,
        isCreating: mutation.isPending,
        isCreateError: mutation.isError,
        createError: mutation.error,
    };
}


export const useUpdateSkill = () => {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: async (data: MySkillsType) => {
            const iconUrl = await uploadSkillIcon(data.icon);
            const updatedSkill = { ...data, icon: iconUrl };

            const response = await fetch(`/api/my-skills/${data._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(updatedSkill),
            });
            if (!response.ok) {
                throw new Error('Failed to update skill');
            }
            const res: ApiGetResponse<MySkillsType> = await response.json();
            if (!res.success) {
                throw new Error('Failed to update skill');
            }
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['skills'] });
        },
    });

    return {
        updateSkill: mutation.mutate,
        isUpdating: mutation.isPending,
        isUpdateError: mutation.isError,
        updateError: mutation.error,
    };
}