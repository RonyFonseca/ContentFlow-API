
import prisma from "../../lib/prisma.js";

export default async function MarkNotificationAsRead(
  notificationId: string,
  userId: string
) {
  const result = await prisma.notification.updateMany({
    where: {
      id: notificationId,
      userId,
    },
    data: {
      read: true,
    },
  });

  return result.count > 0;
}
