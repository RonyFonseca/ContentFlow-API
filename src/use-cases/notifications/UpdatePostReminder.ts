
import prisma from "../../lib/prisma.js";
import CreateNotification from "./CreateNotification.js";
import AppError from "../../utils/AppError.js";

type UpdatePostReminderProps = {
  postId: string;
  userId: string;
  title: string;
  date: string;
};

export default async function UpdatePostReminder({
  postId,
  userId,
  title,
  date,
}: UpdatePostReminderProps) {
  const dataPublicacao = new Date(date);

  if (isNaN(dataPublicacao.getTime())) {
    throw new AppError("Data de publicação inválida.", 400);
  }

  // Agenda o lembrete 24 horas antes da publicação
  const dataLembrete = new Date(dataPublicacao);
  dataLembrete.setTime(
    dataLembrete.getTime() - 24 * 60 * 60 * 1000
  );

  const notificationData = {
    title: "Publicação próxima!",
    message: `Seu post "${title}" será publicado amanhã. Não esqueça de publicar!`,
    scheduledFor: dataLembrete,
    read: false,
  };

  const result = await prisma.notification.updateMany({
    where: {
      postId,
      userId,
      type: "POST_REMINDER",
    },
    data: notificationData,
  });

  if (result.count === 0) {
    await CreateNotification({
      ...notificationData,
      type: "POST_REMINDER",
      userId,
      postId,
    });
  }

  return { updated: result.count > 0 };
}
