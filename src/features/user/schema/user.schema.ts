import z from "zod"
import { auditSchema } from "../../shared/schema/roles.schema"
import { emailField, stringField } from "../../shared/schema/validationFields";


export const roleSchema = z.enum(["user", "admin"])
export const passwordSchema = stringField("Password", 3 , 20);
export const confirmPasswordSchema = stringField("Confirm password", 3 , 20);


export const userProfileSchema = z.object({
    id: z.uuid(),
    role: roleSchema,
    first_name: stringField("First name", 3, 50),
    last_name: stringField("Last name", 3, 50)
});
export const userProfileUpdateProfileSchema = userProfileSchema.omit({ id: true })
export const userProfileUpdateEmailSchema = z.object({
    email: emailField()
})
export const userProfileUpdatePasswordSchema = z.object({
    password: passwordSchema,
    confirmPassword: confirmPasswordSchema,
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
    email: emailField(),
    eventsIds: z.array(z.uuid()),
    role: roleSchema,
    firstName: stringField("First name", 3, 50),
    lastName: stringField("Last name", 3, 50),
});

export const userAuthSchema = z.object({
    email: emailField(),
    password: passwordSchema
});


export const userLoginSchema = userAuthSchema

export const userRegisterSchema = userAuthSchema.extend({
    confirmPassword: confirmPasswordSchema,
    first_name: stringField("First name", 3, 50),
    last_name: stringField("Last name", 3, 50)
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
