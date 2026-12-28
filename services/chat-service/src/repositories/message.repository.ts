import { randomUUID } from "node:crypto";
import { type WithId, type Document, ObjectId } from "mongodb";
import type { Message, MessageListOptions } from "@/types/message";
import { getMongoClient } from "@/clients/mongo.client";

const MESSAGE_COLLECTION = 'message';

const toMessage = (doc: WithId<Document>): Message => ({
    id: String(doc._id),
    conversationId: String(doc.conversationId),
    senderId: String(doc.senderId),
    body: String(doc.body),
    createdAt: new Date(doc.createdAt as string | number | Date),
    reactions: Array.isArray(doc.reactions) ?
        doc.reactions.map((r: WithId<Document>) => ({
            emoji: String(r.emoji),
            userId: String(r.userId),
            createdAt: new Date(r.createdAt as string | number | Date),
        })) : [],
});

export const messageRepository = {
    async create(conversationId: string, senderId: string, body: string): Promise<Message> {
        const client = await getMongoClient();
        const db = client.db();
        const collection = db.collection(MESSAGE_COLLECTION);
        const now = new Date();
        const document = {
            _id: new ObjectId(randomUUID()),
            conversationId,
            senderId,
            body,
            createAt: now,
        };

        await collection.insertOne(document);
        return toMessage(document as WithId<Document>);
    },

    async findByConversation(
        conversationId: string,
        options: MessageListOptions = {},
    ): Promise<Message[]> {
        const client = await getMongoClient();
        const db = client.db();
        const query: Record<string, unknown> = {
            conversationId,
        };
        if (options.after) {
            query.createAt = { $gt: options.after };
        }

        const cursor = db
            .collection(MESSAGE_COLLECTION)
            .find(query)
            .sort({ createdAt: -1 })
            .limit(options.limit ?? 50);

        const messages = await cursor.toArray();
        return messages.map((doc) => toMessage(doc));
    },

    async findById(messageId: string): Promise<Message | null> {
        const client = await getMongoClient();
        const db = client.db();
        const doc = await db
            .collection(MESSAGE_COLLECTION)
            .findOne({ _id: messageId } as unknown as Document);
        return doc ? toMessage(doc) : null;
    }
};

