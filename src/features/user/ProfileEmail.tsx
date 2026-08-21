import { useForm } from "react-hook-form"
import { useGetLoggedInUser, useUpdateUserEmail } from "../../services/api/UserApiQuery";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { UserProfileUpdateEmailDTO, userProfileUpdateEmailSchema } from "./schema/user.schema";
import { useNavigate } from "react-router-dom";
import Input from "../../shared/components/ui/Input";
import Button from "../../shared/components/ui/Button";
import ErrorField from "../../shared/components/ui/ErrorField";
import { useState } from "react";

const ProfileEmail = () => {
    const { data: loggedInUser } = useGetLoggedInUser();
    const navigation = useNavigate();
    const updateUserEmail = useUpdateUserEmail();
    const [globalError, setGlobalError] = useState<string[]>([]);
    const emailForm = useForm<UserProfileUpdateEmailDTO>({
        resolver: zodResolver(userProfileUpdateEmailSchema),
        defaultValues: {
            email: loggedInUser?.email,
        },
        mode: "onChange"
    });

    async function onSubmitUpdateProfileEmail(form: UserProfileUpdateEmailDTO) {
        navigation("/user/profile");
        updateUserEmail.mutate(form, {
            onError: (error, _variables: UserProfileUpdateEmailDTO) => {
                setGlobalError([`Error during email change ${error.message}`]);
                toast.error("Error during email change. Please try again.")
            },
            onSuccess: (_savedEvent) => {
                setGlobalError([]);
                toast.success("Please confirm the email change using the link sent to your new email address.");
            },
        })
    }

    return <>
        <div className="bg-gray-50 p-2 max-w-2xl min-w-xl mx-auto">
            <div className="text-xl">Email</div>
            <form onSubmit={emailForm.handleSubmit(onSubmitUpdateProfileEmail)} className="max-w-2xl">
                <ErrorField errors={globalError} />
                <div>
                    <Input label="Email" {...emailForm.register("email")}
                        error={emailForm.formState.errors.email?.message} />
                </div>
                <div className="actions">
                    <Button disabled={!emailForm.formState.isValid}>Change</Button>
                </div>
            </form>
        </div>
    </>
}

export default ProfileEmail