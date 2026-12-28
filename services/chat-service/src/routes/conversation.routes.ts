import { createConversationHandler, createMessageHandler, getConversationHandler, listConversationHandler, listMessageHandler } from "@/controllers/conversation.controller";
import { attachAuthenticateUser } from "@/middleware/authenticate-user";
import { createConversationSchema, listConversationsQuerySchema } from "@/validation/conversation.schema";
import { createMessageBodySchema } from "@/validation/message.schema";
import { conversationIdParamsSchema } from "@/validation/share.schema";
import { validateRequest } from "@chatapp/common";
import { Router } from "express";

export const conversationRouter: Router = Router();

conversationRouter.use(attachAuthenticateUser);

conversationRouter.post('/', validateRequest({ body: createConversationSchema}), createConversationHandler);

conversationRouter.get('/', validateRequest({ query: listConversationsQuerySchema }), listConversationHandler)

conversationRouter.get('/id', validateRequest({ params: conversationIdParamsSchema }), getConversationHandler)

conversationRouter.post('/:id/message', validateRequest({ params: conversationIdParamsSchema, body: createMessageBodySchema}), createMessageHandler)

conversationRouter.get('/:id/message', validateRequest({ params: conversationIdParamsSchema}), listMessageHandler)



