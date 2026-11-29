
import prisma from "../../lib/prisma.js";
import AppError from "../../utils/AppError.js";
import type { Prisma } from "@prisma/client";

type CreatePostData = {
    title: string;
    content: string;
    type: string;
    status: string;
    date: string;
    userId: string;
    ideaId?: string | null;
    categoryName: string;
};

type PrismaClientType = Prisma.TransactionClient | typeof prisma;

export default async function CreatePost(
    data: CreatePostData,
    db: PrismaClientType = prisma
) {
    const {
        title,
        content,
        type,
        status,
        date,
        userId,
        ideaId,
        categoryName
    } = data;

    if (
        !title?.trim() ||
        !content?.trim() ||
        !type?.trim() ||
        !status?.trim() ||
        !date?.trim() ||
        !userId?.trim() ||
        !categoryName?.trim()
    ) {
        throw new AppError("Falta informação!", 400);
    }

    const userExist = await db.user.findUnique({
        where: { id: userId },
    });

    if (!userExist) {
        throw new AppError("O autor não existe!", 404);
    }

    const category = await db.category.upsert({
        where: {
            userId_name: {
                userId,
                name: categoryName,
            },
        },
        update: {},
        create: {
            name: categoryName,
            userId,
        },
    });

    const images = ideaId
        ? await db.image.findMany({
            where: { ideaId },
            select: { id: true },
        })
        : [];

    return db.post.create({
        data: {
            title,
            content,
            userId,
            status,
            type,
            date,
            categoryId: category.id,
            ideaId: ideaId ?? null,

            images: {
                connect: images,
            },
        },
        include: {
            images: true,
        },
    });
}
