import { useForm } from "react-hook-form"
import { useUpdateUserPassword } from "../../services/api/UserApiQuery";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { UserProfileUpdatePasswordDTO, userProfileUpdatePasswordSchema } from "./schema/user.schema";
import { useNavigate } from "react-router-dom";
import Input from "../../shared/components/ui/Input";
import Button from "../../shared/components/ui/Button";
import ErrorField from "../../shared/components/ui/ErrorField";
import { useState } from "react";

const ProfilePassword = () => {
    const navigation = useNavigate();
    const updateUserPassword = useUpdateUserPassword();
    const [globalError, setGlobalError] = useState<string[]>([]);
    const passwordForm = useForm<UserProfileUpdatePasswordDTO>({
        resolver: zodResolver(userProfileUpdatePasswordSchema),
        defaultValues: {
            password: "",
            confirmPassword: ""
        },
        mode: "onChange"
    });

    async function onSubmitUpdatePassword(form: UserProfileUpdatePasswordDTO) {
        navigation("/user/profile");
        updateUserPassword.mutate(form, {
            onError: (error, _variables: UserProfileUpdatePasswordDTO) => {
                setGlobalError([`Error during changing password ${error.message}`]);
                toast.error("Error during chnging password edit. Please try again.")
            },
            onSuccess: (_savedEvent) => {
                setGlobalError([]);
                toast.success("Password sucesfully changed");
            },
        })

    }

    return <>
        <div className="bg-gray-50 p-2 max-w-2xl min-w-xl mx-auto">
            <div className="text-xl">Password</div>
            <form onSubmit={passwordForm.handleSubmit(onSubmitUpdatePassword)} className="max-w-2xl">
                <ErrorField errors={globalError} />
                <div>
                    <Input label="Password" {...passwordForm.register("password")}
                        error={passwordForm.formState.errors.password?.message} />
                    <Input label="Confirm password" {...passwordForm.register("confirmPassword")}
                        error={passwordForm.formState.errors.confirmPassword?.message} />
                </div>
                <div className="actions">
                    <Button disabled={!passwordForm.formState.isValid}>Change</Button>
                </div>
            </form>
        </div>
    </>
}

export default ProfilePassword