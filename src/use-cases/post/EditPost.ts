
import prisma from "../../lib/prisma.js";
import AppError from "../../utils/AppError.js";

type EditPostData = {
    id: string;
    title: string;
    content: string;
    type: string;
    status: string;
    date: string;
    userId: string;
    imageUrl?: string | null;
    ideaId?: string | null;
    categoryName: string;
};

export default async function EditPost(data: EditPostData) {
    const {
        title,
        content,
        type,
        status,
        date,
        userId,
        ideaId,
        categoryName,
    } = data;

    const postExist = await prisma.post.findUnique({
        where: { id: data.id },
    });

    if (!postExist) {
        throw new AppError("Post não existe!", 404);
    }

    if (postExist.userId !== userId) {
        throw new AppError(
            "Você não tem permissão para editar esse post!",
            403
        );
    }

    const novaIdeiaId =
        ideaId === undefined ? postExist.ideaId : ideaId;

    // Valida a nova ideia, caso exista
    if (novaIdeiaId) {
        const ideiaExist = await prisma.idea.findUnique({
            where: { id: novaIdeiaId },
        });

        if (!ideiaExist) {
            throw new AppError("Ideia não existe!", 404);
        }

        if (ideiaExist.userId !== userId) {
            throw new AppError(
                "Você não tem permissão para utilizar essa ideia!",
                403
            );
        }

        if (
            novaIdeiaId !== postExist.ideaId &&
            await prisma.post.findUnique({
                where: { ideaId: novaIdeiaId },
            })
        ) {
            throw new AppError(
                "Essa ideia já está vinculada a outro post!",
                409
            );
        }
    }

    let category = await prisma.category.findUnique({
        where: {
            userId_name: {
                userId,
                name: categoryName.trim(),
            },
        },
    });

    if (!category) {
        category = await prisma.category.create({
            data: {
                name: categoryName.trim(),
                userId,
            },
        });
    }

    const postUpdated = await prisma.post.update({
        where: { id: data.id },
        data: {
            title: title.trim(),
            content: content.trim(),
            type: type.trim(),
            status: status.trim(),
            date: date.trim(),
            categoryId: category.id,
            ideaId: novaIdeiaId,
        },
    });

    if (
        postExist.ideaId &&
        postExist.ideaId === novaIdeiaId
    ) {
        await prisma.idea.update({
            where: {
                id: postExist.ideaId,
            },
            data: {
                title: title.trim(),
                content: content.trim(),
                categoryId: category.id,
            },
        });
    }

    if (
        postExist.ideaId &&
        postExist.ideaId !== novaIdeiaId
    ) {
        await prisma.image.updateMany({
            where: {
                ideaId: postExist.ideaId,
                postId: postUpdated.id,
            },
            data: {
                postId: null,
            },
        });
    }


    if (novaIdeiaId) {
        await prisma.image.updateMany({
            where: {
                ideaId: novaIdeiaId,
                OR: [
                    { postId: null },
                    { postId: postUpdated.id },
                ],
            },
            data: {
                postId: postUpdated.id,
            },
        });
    }

    return postUpdated;
}
