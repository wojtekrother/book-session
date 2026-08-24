import z from "zod"
import { auditSchema } from "../../shared/schema/roles.schema"


export const roleSchema = z.enum(["user", "admin"])
export const passwordSchema = z.string().trim().min(3).max(50);


export const userProfileSchema = z.object({
    id: z.uuid(),
    role: roleSchema,
    first_name: z.string().trim().min(3).max(50),
    last_name: z.string().trim().min(3).max(50)
});
export const userProfileUpdateProfileSchema = userProfileSchema.omit({ id: true })
export const userProfileUpdateEmailSchema = z.object({
    email: z.email()
})
export const userProfileUpdatePasswordSchema = z.object({
    password: passwordSchema,
    confirmPassword: passwordSchema,
}).refine(
    (data) => data.password === data.confirmPassword,
    {
        message: "Password and Confirm password have to be equal.",
        path: ["confirmPassword"],
    });

export const userProfileUpdateAvatarSchema = z.object({
    avatarImage: z.file().nullable()
})


export const likedEventsResponseSchema = z.array(
    z.object({
        event_id: z.uuid(),
    })
);

export const userLikedEventsSchema = z.array(z.uuid())



export const userSchemaBase = z.object({
    id: z.uuid(),
    email: z.email(),
    eventsIds: z.array(z.uuid()),
    role: roleSchema,
    firstName: z.string().trim().min(3).max(50),
    lastName: z.string().trim().min(3).max(50)
});

export const userAuthSchema = z.object({
    email: z.email(),
    password: passwordSchema
});


export const userLoginSchema = userAuthSchema

export const userRegisterSchema = userAuthSchema.extend({
    confirmPassword: passwordSchema,
    first_name: z.string().trim().min(3).max(50),
    last_name: z.string().trim().min(3).max(50)
}).refine(
    (data) => data.password === data.confirmPassword,
    {
        message: "Password and Confirm password have to be equal.",
        path: ["confirmPassword"],
    });

export const userSchema = userSchemaBase.extend(auditSchema.shape);


export type userLikedEventsDTO = z.infer<typeof userLikedEventsSchema>
export type UserDTO = z.infer<typeof userSchema>;
export type UserProfileDTO = z.infer<typeof userProfileSchema>;
export type UserProfileUpdateDTO = z.infer<typeof userProfileUpdateProfileSchema>;
export type UserProfileUpdateEmailDTO = z.infer<typeof userProfileUpdateEmailSchema>;
export type UserProfileUpdatePasswordDTO = z.infer<typeof userProfileUpdatePasswordSchema>;
export type UserProfileUpdateAvatarDTO = z.infer<typeof userProfileUpdateAvatarSchema>;
export type UserCreateDTO = z.infer<typeof userRegisterSchema>;
export type UserLoginDTO = z.infer<typeof userLoginSchema>;
