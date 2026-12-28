import type { 
    Message,
    MessageListOptions,
    AddReactionInput,
    RemoveReactionInput
} from "@/types/message"

import { messageRepository } from "@/repositories/message.repository"
import { conversationService } from "./conversation.service"
import { HttpError } from "@chatapp/common";
import { send } from "node:process";

export const messageService = {
    async createMessage(conversationId: string, senderId: string, body: string): Promise<Message> {
        const conversation = await conversationService.getConversationById(conversationId);

        if (!conversation.participantIds.includes(senderId)) {
            throw new HttpError(403, 'Sender is not part of this conversation');
        }

        const message = await messageRepository.create(conversationId, senderId, body);
        await conversationService.touchConversation(conversationId, body.slice(0,120));

        return message;
    },

    async listMessage(
        conversationId: string,
        requesterId: string,
        options: MessageListOptions = {},
    ): Promise<Message[]> {
        const conversation = await conversationService.getConversationById(conversationId);

        if (!conversation.participantIds.includes(requesterId)) {
            throw new HttpError(403, 'Requester is not part of this conversation')
        }

        return messageRepository.findByConversation(conversationId, options);
    }
}