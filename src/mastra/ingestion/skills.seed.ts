import { connectDB } from "@/libs/db";
import { MySkillsModel } from "@/models/my-skills.model";
import { seedDocuments } from "./seed-documents";

export async function seedSkills() {
    await connectDB();
    const skills = await MySkillsModel.find().lean().exec();
    return seedDocuments("skills", skills.map(skill => ({
        id: String(skill._id),
        context: `Skill: ${skill.name}`,
        text: [
            `Skill: ${skill.name}`,
            `Category: ${skill.category}`,
        ].join("\n"),
    })));
}