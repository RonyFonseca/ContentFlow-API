
import prisma from "../../lib/prisma.js";
import AppError from "../../utils/AppError.js";
import CreatePost from "../post/CreatePost.js";

type TransformInPostParams = {
    ideaId: string;
    userId: string;
    status: string;
    categoryId?: string | null;
};

export default async function transformInPost(data: TransformInPostParams) {
    const { ideaId, userId, status, categoryId } = data;

    if (!status?.trim()) {
        throw new AppError("Falta informação para criar o post!", 400);
    }

    return prisma.$transaction(async (tx) => {

        const idea = await tx.idea.findUnique({
            where: { id: ideaId },
        });

        if (!idea) {
            throw new AppError("Ideia não encontrada!", 404);
        }

        if (idea.userId !== userId) {
            throw new AppError(
                "Você não tem permissão para transformar essa ideia!",
                403
            );
        }

        // Impede transformações duplicadas, inclusive simultâneas.
        const updatedIdea = await tx.idea.updateMany({
            where: {
                id: ideaId,
                userId,
                isPlanned: false,
            },
            data: {
                isPlanned: true,
            },
        });

        if (updatedIdea.count === 0) {
            throw new AppError(
                "Essa ideia já foi transformada em post!",
                400
            );
        }

        let categoryName = "Sem categoria";

        if (categoryId) {
            const category = await tx.category.findFirst({
                where: {
                    id: categoryId,
                    userId,
                },
            });

            if (!category) {
                throw new AppError("Categoria não encontrada!", 404);
            }

            categoryName = category.name;

        } else if (idea.categoryId) {
            const category = await tx.category.findFirst({
                where: {
                    id: idea.categoryId,
                    userId,
                },
            });

            if (category) {
                categoryName = category.name;
            }
        }

        const post = await CreatePost(
            {
                title: idea.title,
                content: idea.content,
                type: "convert",
                status,
                date: new Date().toISOString(),
                ideaId: idea.id,
                userId,
                categoryName,
            },
            tx
        );

        return post;
    });
}
