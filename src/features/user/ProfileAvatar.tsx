import { useForm, Watch } from "react-hook-form"
import { useGetLoggedInUser, useUpdateAvatar, useUpdateUserProfile } from "../../services/api/UserApiQuery";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { UserProfileUpdateAvatarDTO, userProfileUpdateAvatarSchema, UserProfileUpdateDTO, userProfileUpdateProfileSchema } from "./schema/user.schema";
import { useNavigate } from "react-router-dom";
import Input from "../../shared/components/ui/Input";
import Button from "../../shared/components/ui/Button";
import ErrorField from "../../shared/components/ui/ErrorField";
import { useEffect, useRef, useState } from "react";
import { UserApi } from "../../services/api/UserApi";

const ProfileAvatar = () => {
    const { data: loggedInUser } = useGetLoggedInUser();
    const navigation = useNavigate();
    const updateAvatar = useUpdateAvatar();
    const [globalError, setGlobalError] = useState<string[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState<string>();
    const avatarForm = useForm<UserProfileUpdateAvatarDTO>({
        resolver: zodResolver(userProfileUpdateAvatarSchema),
        defaultValues: {
            avatarImage: null,
        },
        mode: "onChange"
    });

    const file = avatarForm.watch("avatarImage");
        useEffect(() => {
            if (!file) {
                setPreview(UserApi.getAvatar());
                return;
            }
            const objectUrl = URL.createObjectURL(file);
            setPreview(objectUrl);
    
            return () => URL.revokeObjectURL(objectUrl);
        }, [file]);

    async function onSubmitUpdateAvatar(form: UserProfileUpdateAvatarDTO) {

        navigation("/user/profile");

        updateAvatar.mutate(form, {
            onError: (error, _variables: UserProfileUpdateAvatarDTO) => {
                setGlobalError([`Error during saving avatar ${error.message}`]);
                toast.error("Error during avatar edit. Please try again.")
            },
            onSuccess: (_savedEvent) => {
                setGlobalError([]);
                fileInputRef.current!.value = "";
                toast.success("Avatar sucesfully updated");
            },
        })

    }

    return <>
        <div className="bg-gray-50 p-2 max-w-2xl min-w-xl mx-auto">
            <div className="text-xl">Avatar</div>
            <form onSubmit={avatarForm.handleSubmit(onSubmitUpdateAvatar)} className="max-w-2xl">
                <ErrorField errors={globalError} />
                <div>
                    <img src={preview} className="max-h-12 max-w-12 min-w-12 min-h-12 m-2 border rounded-4xl" onClick={() => fileInputRef.current?.click()} />
                    {/* <Input label="New Avatar" {...avatarForm.register("avatarImage")}
                        error={avatarForm.formState.errors.avatarImage?.message} type="file" /> */}
                   <Input label="New Avatar"
                    name="avatarImage"
                    error={avatarForm.formState.errors.avatarImage?.message}
                    onChange={(e) => {
                        avatarForm.setValue("avatarImage", e.target.files?.[0] ?? null);
                    }}
                    type="file"
                    ref={fileInputRef} />
                </div>
                <div className="actions">
                    <Button disabled={!avatarForm.formState.isValid}>Update</Button>
                </div>
            </form>
        </div>
    </>
}

export default ProfileAvatar