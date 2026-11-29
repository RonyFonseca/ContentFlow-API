
import prisma from "../../lib/prisma.js";

export default async function GetNotificationsByUser(userId: string) {
  const notifications = await prisma.notification.findMany({
    where: {
      userId,
      OR: [
        { scheduledFor: null },
        { scheduledFor: { lte: new Date() } },
      ],
    },
    include: {
      post: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return notifications.filter((notification) => {
    if (notification.type !== "POST_REMINDER" || !notification.post) {
      return true;
    }

    const dataPublicacao = new Date(notification.post.date);

    // Não mostra lembretes de publicações cuja data já passou
    return dataPublicacao.getTime() >= Date.now();
  });
}
