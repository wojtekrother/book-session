import { useForm } from "react-hook-form"
import { useGetLoggedInUser, useUpdateUserProfile } from "../../services/api/UserApiQuery";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { UserProfileUpdateDTO, userProfileUpdateProfileSchema } from "./schema/user.schema";
import { useNavigate } from "react-router-dom";
import Input from "../../shared/components/ui/Input";
import Button from "../../shared/components/ui/Button";
import ErrorField from "../../shared/components/ui/ErrorField";
import { useState } from "react";

const ProfileProfile = () => {
    const { data: loggedInUser } = useGetLoggedInUser();
    const navigation = useNavigate();
    const updateUserProfile = useUpdateUserProfile();
    const [globalError, setGlobalError] = useState<string[]>([]);
    const profileForm = useForm<UserProfileUpdateDTO>({
        resolver: zodResolver(userProfileUpdateProfileSchema),
        defaultValues: {
            first_name: loggedInUser?.firstName,
            last_name: loggedInUser?.lastName,
            role: loggedInUser?.role
        },
        mode: "onChange"
    });

    async function onSubmitUpdateProfile(form: UserProfileUpdateDTO) {

        navigation("/user/profile");

        updateUserProfile.mutate(form, {
            onError: (error, _variables: UserProfileUpdateDTO) => {
                setGlobalError([`Error during saving profile ${error.message}`]);
                toast.error("Error during profile edit. Please try again.")
            },
            onSuccess: (_savedEvent) => {
                setGlobalError([]);
                toast.success("Profile sucesfully updated");
            },
        })

    }

    return <>
        <div className="bg-gray-50 p-2 max-w-2xl min-w-xl mx-auto">
            <div className="text-xl">Basic data</div>
            <form onSubmit={profileForm.handleSubmit(onSubmitUpdateProfile)} className="max-w-2xl">
                <ErrorField errors={globalError} />
                <div>
                    <Input label="First name" {...profileForm.register("first_name")}
                        error={profileForm.formState.errors.first_name?.message} />
                    <Input label="Last name" {...profileForm.register("last_name")}
                        error={profileForm.formState.errors.last_name?.message} />
                </div>
                <div className="actions">
                    <Button disabled={!profileForm.formState.isValid}>Update</Button>
                </div>
            </form>
        </div>
    </>
}

export default ProfileProfile