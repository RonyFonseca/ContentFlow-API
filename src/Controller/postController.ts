import GetAllPosts from "../use-cases/post/GetAllPosts.js";
import CreatePost from "../use-cases/post/CreatePost.js";
import DeletePost from "../use-cases/post/DeletePost.js";
import UpdatePostStatus from "../use-cases/post/UpdatePostStatus.js";
import UpdatePostCategory from "../use-cases/post/UpdatePostCategory.js";

import AppError from "../utils/AppError.js";
import { uploadImage } from "../use-cases/img/UploadImage.js";
import CreateImage from "../use-cases/img/CreateImage.js";
import GetPostById from "../use-cases/post/GetPostById.js";
import EditPost from "../use-cases/post/EditPost.js";
import CreateNotification from "../use-cases/notifications/CreateNotification.js";
import UpdatePostReminder from "../use-cases/notifications/UpdatePostReminder.js";

class postController {
    async getAllPosts(req: any, res: any) {
        const userId = req.user.userId; 

        const posts = await GetAllPosts(userId);

        return res.status(200).json({ posts });
    }

    async getPostById(req: any, res: any) {
        const {idPost} = req.params;

        if (!idPost) {
            return res.status(400).json({ error: "ID do post não fornecido." });
        }

        try {
            const post = await GetPostById({
                idPost,
                userId: req.user.userId
            });

            return res.status(200).json({ post });
        } catch (error) {
            if (error instanceof AppError) {
                return res.status(error.statusCode).json({ error: error.message });
            }
            console.error("Erro ao buscar post:", error);

            return res.status(500).json({
                error: error,
            });
        }
    }   


    async createPost(req: any, res: any) {
        const {
            title,
            content,
            type,
            status,
            date,
            categoryName
        } = req.body;

        const userId = req.user.userId;

        try {
            const image = req.file;

            console.log(
                "Arquivo recebido:",
                image ? {
                    originalname: image.originalname,
                    mimetype: image.mimetype,
                    size: image.size
                } : "Nenhuma imagem enviada"
            );

            let imageUploadResult = null;

            // Só faz upload se uma imagem foi enviada
            if (image) {
                imageUploadResult = await uploadImage(image);
            }

            const post = await CreatePost({
                title,
                content,
                userId,
                status,
                type,
                date,
                categoryName,
            });

            // Só registra a imagem se ela foi enviada
            if (image && imageUploadResult) {
                await CreateImage({
                    path: imageUploadResult.path,
                    mimeType: image.mimetype,
                    size: image.size,
                    postId: post.id
                });
            }


           const dataPublicacao = new Date(date);

            if (isNaN(dataPublicacao.getTime())) {
                throw new AppError("Data de publicação inválida.", 400);
            }

            // Calcula um dia antes da publicação
            const dataLembrete = new Date(dataPublicacao);
            dataLembrete.setUTCDate(dataLembrete.getUTCDate() - 1);

            await CreateNotification({
                title: "Publicação próxima!",
                message: `Seu post "${post.title}" está programado para amanhã. Não esqueça de publicar!`,
                type: "POST_REMINDER",
                userId: post.userId,
                postId: post.id,
                scheduledFor: dataLembrete,
            });

            return res.status(201).json({
                message: "Post criado com sucesso!",
                post
            });

        } catch (error) {
            if (error instanceof AppError) {
                return res.status(error.statusCode).json({
                    error: error.message
                });
            }

            console.error("Erro ao criar post:", error);

            return res.status(500).json({
                error: "Erro interno ao criar post."
            });
        }
    }


    async deletePost(req: any, res: any) {
        const {idPost} = req.params;
        const userId = req.user.userId;

        try {
            await DeletePost({idPost, userId});

            return res.status(200).json({ 
                message: "Post deletado com sucesso!" 
            });
        } catch (error) {
            if (error instanceof AppError) {
                return res.status(error.statusCode).json({ 
                    error: error.message 
                });
            }

            console.error("Erro ao deletar post:", error);

            return res.status(500).json({ 
                error: error,
            });
        }
    }

    async editPost(req: any, res: any) {
        const { idPost } = req.params;

        const {
            title,
            content,
            type,
            status,
            date,
            categoryName,
            ideaId
        } = req.body;

        const userId = req.user.userId;
        const image = req.file;

        if (!idPost) {
            return res.status(400).json({
                error: "ID do post não fornecido."
            });
        }

        if (!title || !content || !type || !status || !date || !categoryName) {
            return res.status(400).json({
                error: "Faltam informações obrigatórias."
            });
        }

        try {
            let imageUploadResult = null;

            // Envia a nova imagem ao Supabase
            if (image) {
                imageUploadResult = await uploadImage(image);
            }

            // Atualiza os dados do post
            const post = await EditPost({
                id: idPost,
                title,
                content,
                type,
                status,
                date,
                userId,
                categoryName,
                ideaId
            });

            // Registra a nova imagem no banco
            if (image && imageUploadResult) {
                await CreateImage({
                    path: imageUploadResult.path,
                    mimeType: image.mimetype,
                    size: image.size,
                    postId: post.id
                });
            }

            // Atualiza ou cria o lembrete da publicação
            await UpdatePostReminder({
                postId: post.id,
                userId,
                title: post.title,
                date,
            });

            return res.status(200).json({
                message: "Post editado com sucesso!",
                post
            });

        } catch (error) {
            if (error instanceof AppError) {
                return res.status(error.statusCode).json({
                    error: error.message
                });
            }

            console.error("Erro ao editar post:", error);

            return res.status(500).json({
                error: "Erro interno ao editar post."
            });
        }
    }

    async updatePost(req: any, res: any) {
        const {idPost} = req.params;
        const {status} = req.body;

        try {
            await UpdatePostStatus({ idPost, status });

            return res.status(200).json({ 
                message: "Status do post atualizado com sucesso!"
            });
        } catch (error) {
            if (error instanceof AppError) {
                return res.status(error.statusCode).json({ error: error.message });
            }
            
            console.error("Erro ao atualizar status do post:", error);
            
            return res.status(500).json({ 
                error: error,
            });
        }
    }

    async updatePostCategory(req: any, res: any) {
        const {idPost} = req.params;
        const {categoryId} = req.body;

        const userId = req.user.userId;

        try {
            await UpdatePostCategory({ idPost, categoryId, userId });

            return res.status(200).json({ 
                message: "Categoria do post atualizada com sucesso!"
            });
        } catch (error) {
            if (error instanceof AppError) {
                return res.status(error.statusCode).json({ error: error.message });
            }

            console.error("Erro ao atualizar categoria do post:", error);

            return res.status(500).json({ 
                error: error,
            });
        }
    }
}

export default postController;