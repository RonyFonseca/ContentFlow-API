
import prisma from "../../lib/prisma.js";
import AppError from "../../utils/AppError.js";

type GetMeParams = {
    userId: string;
};

export default async function GetMe({ userId }: GetMeParams) {
    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
        select: {
            id: true,
            name: true,
            email: true,
        },
    });

    if (!user) {
        throw new AppError("Usuário não encontrado!", 404);
    }

    return user;
}
