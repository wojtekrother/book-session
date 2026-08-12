import { toast } from "react-toastify";
import { useUserToggleLikeEvent } from "../../../services/api/UserApiQuery";

const useUnlikeEvent = (eventId: string) => {
    const userUnlikeEvent = useUserToggleLikeEvent();
    const unlike = () => {
        userUnlikeEvent.mutate(eventId, {
            onError: () => {
                toast.error("Unlike event error. Please try again.")
            },
            onSuccess: () => {
                toast.success("Unlike success.")
            }
        })
    }
    return { userUnlikeEvent, unlike };
}

export default useUnlikeEvent;