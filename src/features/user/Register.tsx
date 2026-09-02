import { useEffect, useState } from "react";
import Button from "../../shared/components/ui/Button";
import Input from "../../shared/components/ui/Input";
import { useNavigate } from "react-router-dom";
import ErrorField from "../../shared/components/ui/ErrorField";
import { UserCreateDTO, userRegisterSchema } from "./schema/user.schema";
import { useGetLoggedInUser, useRegisterUser } from "../../services/api/UserApiQuery";
import { toast } from "react-toastify";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

const RegisterPage = () => {

    const form = useForm<UserCreateDTO>({
        resolver: zodResolver(userRegisterSchema),
        defaultValues: {
            email: "",
            password: "",
            confirmPassword: "",
            first_name: "",
            last_name: ""
        },
        mode: "onChange"
    });



    const [globalError, setGlobalError] = useState<string[]>([]);
    const navigation = useNavigate()
    const registerUser = useRegisterUser();
    const loggedInUser = useGetLoggedInUser();

    useEffect(() => {
        if (loggedInUser.data) {
            navigation("/user/events")
        }
    }, [loggedInUser.data])

    async function submitForm(form: UserCreateDTO) {
        try {
            registerUser.mutate(form, {
                onError: (error) => {
                    setGlobalError([error.message]);
                    toast.error("Opps! Something went wrong. Please try again.")
                },
                onSuccess: () => {
                    setGlobalError([]);
                    toast.success("Thank you for registration :)")
                    navigation("/user/events")
                }
            });
        } catch (e: unknown) {
            if (e instanceof Error) {
                setGlobalError([e.message]);
                return;
            }
        }
    }

    return (
        <div className="bg-gray-50 p-2 max-w-2xl min-w-xl mx-auto">
            <div className="text-xl">Register</div>
            <form onSubmit={form.handleSubmit(submitForm)}>
                <ErrorField errors={globalError} />

                <div className="control">
                    <Input label="Email" {...form.register("email")}
                        error={form.formState.errors.email?.message}></Input>
                    <Input label="Password" {...form.register("password")}
                        error={form.formState.errors.password?.message}></Input>
                    <Input label="Confirm Password" {...form.register("confirmPassword")}
                        error={form.formState.errors.confirmPassword?.message}></Input>
                    <Input label="First name" {...form.register("first_name")}
                        error={form.formState.errors.first_name?.message}></Input>
                    <Input label="Last name" {...form.register("last_name")}
                        error={form.formState.errors.last_name?.message}></Input>
                </div>
                <div className="actions">
                    <Button href="/">Home</Button>
                    <Button disabled={!form.formState.isValid}>Register</Button>
                </div>
            </form>

        </div>
    )

}

export default RegisterPage;