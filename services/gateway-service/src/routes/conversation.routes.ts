import { requireAuth } from "@/middleware/require-auth";
import {
    conversationIdParamsSchema,
    createConversationBodySchema,
    listConversationQuerySchema
} from '@/validation/conversation.schema'

import { Router } from "express";
import { validateRequest } from "@chatapp/common";
import { createConversationHandler, getConversationHandler, listConversationHandler } from "@/controllers/conversation.controller";

export const conversationRouter: Router = Router();
conversationRouter.use(requireAuth);

conversationRouter.post(
    '/',
    validateRequest({ body: createConversationBodySchema }),
    createConversationHandler,
)

conversationRouter.get(
    '/',
    validateRequest({ query: listConversationQuerySchema }),
    listConversationHandler
)

conversationRouter.get(
    '/:id',
    validateRequest({ params: conversationIdParamsSchema }),
    getConversationHandler,
)

