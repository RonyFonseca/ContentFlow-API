
import prisma from "../../lib/prisma.js";

type CreateNotificationProps = {
  title: string;
  message: string;
  type: string;
  userId: string;
  postId?: string;
  ideaId?: string;
  scheduledFor?: Date;
};

export default async function CreateNotification({
  title,
  message,
  type,
  userId,
  postId,
  ideaId,
  scheduledFor,
}: CreateNotificationProps) {
  const notification = await prisma.notification.create({
    data: {
      title,
      message,
      type,
      userId,
      postId,
      ideaId,
      scheduledFor,
    },
  });

  return notification;
}
