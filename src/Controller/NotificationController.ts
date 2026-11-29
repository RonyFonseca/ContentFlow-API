import { Request, Response } from "express";

import CreateNotification from "../use-cases/notifications/CreateNotification.js";
import GetNotificationsByUser from "../use-cases/notifications/GetNotificationsByUser.js";
import MarkNotificationAsRead from "../use-cases/notifications/MarkNotificationAsRead.js";
import MarkAllNotificationsAsRead from "../use-cases/notifications/MarkAllNotificationsAsRead.js";

// CRIAR NOTIFICAÇÃO
export async function createNotification(
  req: Request,
  res: Response
) {
  try {
    const userId = req.user!.userId;

    const {
      title,
      message,
      type,
      postId,
      ideaId,
      scheduledFor,
    } = req.body;

    if (!title || !message || !type) {
      return res.status(400).json({
        message: "Faltam informações para criar a notificação.",
      });
    }

    if (postId && ideaId) {
      return res.status(400).json({
        message: "Uma notificação não pode estar associada a um Post e uma Ideia simultaneamente.",
      });
    }

    let scheduledDate: Date | undefined;

    if (scheduledFor !== undefined && scheduledFor !== null) {
      scheduledDate = new Date(scheduledFor);

      if (Number.isNaN(scheduledDate.getTime())) {
        return res.status(400).json({
          message: "Data de agendamento inválida.",
        });
      }
    }

    const notification = await CreateNotification({
      title,
      message,
      type,
      userId,
      postId,
      ideaId,
      scheduledFor: scheduledDate,
    });

    return res.status(201).json({
      message: "Notificação criada com sucesso!",
      notification,
    });
  } catch (error) {
    console.error("Erro ao criar notificação:", error);

    return res.status(500).json({
      message: "Erro ao criar notificação.",
    });
  }
}

// LISTAR NOTIFICAÇÕES DO USUÁRIO
export async function getNotificationsByUser(
  req: Request,
  res: Response
) {
  try {

    const userId = req.user!.userId;

    const notifications = await GetNotificationsByUser(userId);

    return res.status(200).json({
      notifications,
      unreadCount: notifications.filter(
        (notification) => !notification.read
      ).length,
    });
  } catch (error) {
    console.error("Erro ao buscar notificações:", error);

    return res.status(500).json({
      message: "Erro ao buscar notificações.",
    });
  }
}

// MARCAR UMA NOTIFICAÇÃO COMO LIDA
export async function markNotificationAsRead(
  req: Request,
  res: Response
) {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const updated = await MarkNotificationAsRead(id, userId);

    if (!updated) {
      return res.status(404).json({
        message: "Notificação não encontrada.",
      });
    }

    return res.status(200).json({
      message: "Notificação marcada como lida!",
    });
  } catch (error) {
    console.error("Erro ao marcar notificação como lida:", error);

    return res.status(500).json({
      message: "Erro ao atualizar notificação.",
    });
  }
}

// MARCAR TODAS AS NOTIFICAÇÕES COMO LIDAS
export async function markAllNotificationsAsRead(
  req: Request,
  res: Response
) {
  try {
    const userId = req.user!.userId;

    const result = await MarkAllNotificationsAsRead(userId);

    return res.status(200).json({
      message: "Notificações marcadas como lidas!",
      updatedCount: result.updatedCount,
    });
  } catch (error) {
    console.error("Erro ao marcar notificações como lidas:", error);

    return res.status(500).json({
      message: "Erro ao atualizar notificações.",
    });
  }
}