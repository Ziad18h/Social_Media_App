import z from 'zod';
import { generalRules } from '../../common/utilties/GeneralRules';
import { Allow_Comment_Enum, Availability_Enum } from '../../common/enum/post.enum';

export const createPostSchema = {
  body: z.strictObject({
    content: z.string().optional(),
    attachments: z.array(generalRules.file).optional(),
    tags: z.array(generalRules.id).optional(),
    availability: z.nativeEnum(Availability_Enum).default(Availability_Enum.friends),
    allowComment: z.nativeEnum(Allow_Comment_Enum).default(Allow_Comment_Enum.allow)
  }).superRefine((args, ctx) => {
    if (!args.content && !args.attachments?.length) {
      ctx.addIssue({
        code: "custom",
        path: ["content"],
        message: "content is required"
      });
    }
    
    if (args?.tags) {
      const uniqueTags = new Set(args.tags);
      if (args.tags.length !== uniqueTags.size) {
        ctx.addIssue({
          code: "custom",
          path: ["tags"],
          message: "Duplicate tags"
        });
      }
    }
  })
};



