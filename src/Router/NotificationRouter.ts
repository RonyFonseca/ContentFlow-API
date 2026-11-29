
import express from "express";

import jwtValidate from "../midleware/jwtValidate.js";

import {
  getNotificationsByUser,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../Controller/NotificationController.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: Gerenciamento de notificações
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Notification:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         title:
 *           type: string
 *           example: "Publicação próxima!"
 *         message:
 *           type: string
 *           example: "Seu post está programado para amanhã."
 *         type:
 *           type: string
 *           example: "POST_REMINDER"
 *         read:
 *           type: boolean
 *           example: false
 *         createdAt:
 *           type: string
 *           format: date-time
 *         scheduledFor:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         userId:
 *           type: string
 *         postId:
 *           type: string
 *           nullable: true
 *         ideaId:
 *           type: string
 *           nullable: true
 *
 *     NotificationListResponse:
 *       type: object
 *       properties:
 *         notifications:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Notification'
 *         unreadCount:
 *           type: integer
 *           example: 2
 */

/**
 * @swagger
 * /api/notifications:
 *   get:
 *     summary: Listar notificações do usuário
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notificações listadas com sucesso.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/NotificationListResponse'
 *       401:
 *         description: Usuário não autenticado.
 *       500:
 *         description: Erro ao buscar notificações.
 */
router.get(
  "/notifications",
  jwtValidate,
  getNotificationsByUser
);

/**
 * @swagger
 * /api/notifications/{id}/read:
 *   patch:
 *     summary: Marcar uma notificação como lida
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID da notificação.
 *     responses:
 *       200:
 *         description: Notificação marcada como lida.
 *       401:
 *         description: Usuário não autenticado.
 *       404:
 *         description: Notificação não encontrada.
 *       500:
 *         description: Erro ao atualizar notificação.
 */
router.patch(
  "/notifications/:id/read",
  jwtValidate,
  markNotificationAsRead
);

/**
 * @swagger
 * /api/notifications/read-all:
 *   patch:
 *     summary: Marcar todas as notificações como lidas
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notificações atualizadas com sucesso.
 *       401:
 *         description: Usuário não autenticado.
 *       500:
 *         description: Erro ao atualizar notificações.
 */
router.patch(
  "/notifications/read-all",
  jwtValidate,
  markAllNotificationsAsRead
);

export default router;
