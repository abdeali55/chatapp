import type { RequestHandler } from "express";

import { chatProxyService } from "@/services/chat-proxy.service";
import { getAuthenticateUser } from "@/utils/auth";
import {
    createConversationBodySchema,
    listConversationQuerySchema,
    conversationIdParamsSchema
} from '@/validation/conversation.schema'
import { asyncHandler, HttpError } from "@chatapp/common";
import { title } from "node:process";
import { get } from "node:http";
import { createMessageBodySchema } from "@/validation/message.schema";

export const createConversationHandler: RequestHandler = asyncHandler(async (req, res) => {
    const user = getAuthenticateUser(req);
    const payload = createConversationBodySchema.parse(req.body);

    const uniqueParticipantIds = Array.from(new Set([...payload.participantIds, user.id]))

    if (uniqueParticipantIds.length < 2) {
        throw new HttpError(400, 'Conversation must at least include one other participant')
    }

    const conversation = await chatProxyService.createConversation(user.id, {
        title: payload.title,
        participantIds: uniqueParticipantIds,
    });

    res.status(201).json({ data: conversation });
});

export const listConversationHandler: RequestHandler = asyncHandler(async (req , res ) => {
    const user = getAuthenticateUser(req);
    const { participantId } = listConversationQuerySchema.parse(req.query);

    if (participantId && participantId !== user.id) {
        throw new HttpError(403, 'Cannot list conversation for another user');
    }

    const conversation = await chatProxyService.listConversation(user.id);
    res.json({ data: conversation });
});

export const getConversationHandler: RequestHandler = asyncHandler(async ( req , res ) => {
    const user = getAuthenticateUser(req);
    const { id } = conversationIdParamsSchema.parse(req.params);
    const conversation = await chatProxyService.getConversation(id, user.id);

    if(!conversation.participantIds.includes(user.id)) {
        throw new HttpError(403, 'You are not a participant in this conversation');
    }

    res.json({ data: conversation })
})

export const createMessageHandler: RequestHandler = asyncHandler(async ( req , res ) => {
   const user = getAuthenticateUser(req);
   const { id } = conversationIdParamsSchema.parse(req.params);
   const payload = createMessageBodySchema.parse(req.body)
   const message = await chatProxyService.createMessage(id, user.id, {
    body: payload.body,
   });
   res.status(201).json({ data: message });
})