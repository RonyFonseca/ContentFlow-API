
import prisma from "../../lib/prisma.js";

export default async function MarkAllNotificationsAsRead(
  userId: string
) {
  const result = await prisma.notification.updateMany({
    where: {
      userId,
      read: false,
    },
    data: {
      read: true,
    },
  });

  return {
    updatedCount: result.count,
  };
}
