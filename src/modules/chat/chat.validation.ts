import z from 'zod';

export const createGroupChatSchema = {
    body: z.object({
        group: z.string().min(3, 'Group name must be at least 3 characters long'),
        participants: z
            .array(z.string())
            .min(1, 'Group must have at least 1 participant')
            .refine(
                (participants) => new Set(participants).size === participants.length,
                { message: 'Duplicate participants are not allowed' }
            )
    })
}
