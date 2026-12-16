import { ApiGetResponse } from "@/@types/ApiResponse.types";
import { MySkillsType } from "@/@types/MySkills.types";
import { http, HttpResponse } from "msw";

export const mockMySkills: MySkillsType[] = [
    {
        name: "HTML",
        icon: "/images/skills/html.png",
        category: "Frontend",
    },
    {
        name: "CSS",
        icon: "/images/skills/css-3.png",
        category: "Frontend",
    },
    {
        name: "JavaScript",
        icon: "/images/skills/javascript.png",
        category: "Language",
    },
    {
        name: "React",
        icon: "/images/skills/react.svg",
        category: "Frontend",
    },
    {
        name: "TypeScript",
        icon: "/images/skills/typescript.png",
        category: "Language",
    },
    {
        name: "Node.js",
        icon: "/images/skills/nodejs.png",
        category: "Backend",
    },
    {
        name: "Next.js",
        icon: "/images/skills/nextjs.svg",
        category: "Full-stack",
    },{
        name: "Tailwind CSS",
        icon: "/images/skills/tailwind.svg",
        category: "Frontend",
    }
];

export const mySkillsHandlers = [
    http.get<never, never, ApiGetResponse<MySkillsType[]>>('*/api/my-skills', () => {
        return HttpResponse.json(
            {
                data: mockMySkills,
                message: "Successfully fetched my skills",
                success: true
            },
            {
                status: 200
            }
        );
    })
];

export const mySkillsErrorHandler = [
    http.get<never, never, ApiGetResponse<MySkillsType[]>>('*/api/my-skills', () => {
        return HttpResponse.json(
            {
                error: "Failed to fetch my skills",
                success: false
            },
            {
                status: 500
            }
        );
    })
]