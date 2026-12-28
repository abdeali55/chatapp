import { asyncHandler, HttpError, type AsyncHandler } from "@chatapp/common";

import type { RequestHandler } from "express";
import { conversationService } from "@/services/conversation.service";

import {
    createConversationSchema,
    listConversationsQuerySchema,
} from '@/validation/conversation.schema'

import {
    conversationIdParamsSchema
} from '@/validation/share.schema'
import { getAuthenticateUser } from "@/utils/auth";
import { get } from "node:http";
import { createMessageBodySchema, listMessageQuerySchema } from "@/validation/message.schema";
import { messageService } from "@/services/message.service";

const parsedConversation = (params: unknown) => {
    const { id } = conversationIdParamsSchema.parse(params);
    return id;
}

export const createConversationHandler: RequestHandler = asyncHandler(async (req, res) => {
    const user = getAuthenticateUser(req);
    const payload = createConversationSchema.parse(req.body);
    const uniqueParticipantIds = Array.from(new Set([...payload.participantIds, user.id]));

    if( uniqueParticipantIds.length < 2) {
        throw new HttpError(400, 'Conversation must at-least include one other participant')
    }

    const conversation = await conversationService.createConversation({
        title: payload.title,
        participantIds: uniqueParticipantIds,
    })
    res.status(201).json({ data : conversation});
})

export const listConversationHandler: RequestHandler = asyncHandler(async (req, res) => {

    const user = getAuthenticateUser(req);
    const filter = listConversationsQuerySchema.parse(req.query)
    if(filter.participantId && filter.participantId !== user.id) {
        throw new HttpError(403, 'Unauthorized')
    }

    const conversation = await conversationService.listConversation({ participantId: user.id });
    res.status(201).json({ data: conversation})
})

export const getConversationHandler: RequestHandler = asyncHandler(async (req, res) => {
    const user = getAuthenticateUser(req);
    const conversationId = parsedConversation(req.params);

    const conversation = await conversationService.getConversationById(conversationId);

    if(!conversation.participantIds.includes(user.id)) {
        throw new HttpError(403, 'Unauthorized');
    }

    res.status(201).json({ data: conversation })
})

export const createMessageHandler: RequestHandler = asyncHandler(async (req , res) => {
    const user = getAuthenticateUser(req);
    const conversationId = parsedConversation(req.params);
    const payload = createMessageBodySchema.parse(req.body);
    const message = await messageService.createMessage(conversationId, user.id, payload.body);
    res.status(201).json({ data: message });
});

export const listMessageHandler: RequestHandler = asyncHandler(async (req , res) => {
    const user = getAuthenticateUser(req);
    const conversationId = parsedConversation(req.params);
    const query = listMessageQuerySchema.parse(req.query);
    const after = query.after ? new Date(query.after) : undefined;
    const message = await messageService.listMessage(conversationId, user.id, {
        limit: query.limit,
        after,
    });
    res.json({ data: message })
});