import { InfiniteData, QueryKey, useMutation, useQuery } from "@tanstack/react-query"
import { UserApi } from "./UserApi"
import { queryClient } from "../../App"
import { AuthResponseDTO } from "../../features/shared/schema/tokens.schema"
import { UserCreateDTO, UserDTO, UserLoginDTO, UserProfileDTO, UserProfileUpdateAvatarDTO, UserProfileUpdateDTO, UserProfileUpdateEmailDTO, UserProfileUpdatePasswordDTO } from "../../features/user/schema/user.schema"
import { PaginatedListResponse } from "./HttpClientApi"
import { EventDTO } from "../../features/event/schema/event.schema"
import { eventKey } from "./EventApiQuery"
import { User } from "@supabase/supabase-js"

export const userKeys = {
    loggedIn: ["loggedInUser"] as const,
};

type UserContext = {
    previousUser?: UserDTO;
    previousEvents?: Array<[QueryKey, InfiniteData<PaginatedListResponse<EventDTO>> | undefined]>;
};

const useUserToggleLikeEvent = () => {
    return useMutation<void, Error, string, UserContext>({
        mutationFn: (eventId) => UserApi.userLikeToggle(eventId),
        onMutate: async (eventId, _context) => {

            await queryClient.cancelQueries({ queryKey: userKeys.loggedIn });
            const previousUser = queryClient.getQueryData<UserDTO>(userKeys.loggedIn);
            const previousEvents = queryClient.getQueriesData<InfiniteData<PaginatedListResponse<EventDTO>> | undefined>({ queryKey: eventKey.infiniteLists() });
            const likeToggle: boolean = previousUser!.eventsIds.findIndex(evId => evId === eventId) >= 0


            if (!likeToggle) {
                queryClient.setQueryData<UserDTO>(userKeys.loggedIn, (old) => {
                    if (!old) return old;
                    return { ...old, eventsIds: [...old.eventsIds, eventId] };
                });
            } else {
                queryClient.setQueryData<UserDTO>(userKeys.loggedIn, (old) => {
                    if (!old) return old;
                    return { ...old, eventsIds: old.eventsIds.filter((item => item !== eventId)) };
                });
            }
            previousEvents.forEach(([queryKey, data]) => {
                const [, , _title, _description, _categories, _dateOrder] = queryKey as ReturnType<typeof eventKey.infiniteList>;
                if (data) {
                    let newData = {
                        ...data,
                        pages: data.pages.map((page, _index) => {
                            const newData = page.data.map(ev => {
                                const likes_count = ev.id === eventId ?
                                    (likeToggle ? ev.likes_count - 1 : ev.likes_count + 1) : ev.likes_count;
                                return { ...ev, likes_count }
                            }
                            )

                            return { ...page, data: newData, meta: { ...page.meta } }

                        })
                    }
                    queryClient.setQueryData(queryKey, newData)
                }
            });


            return { previousUser };
        },
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: userKeys.loggedIn }) },
        onError: (err, _eventId, context) => {
            if (context?.previousUser) {
                queryClient.setQueryData(userKeys.loggedIn, context.previousUser);
            }
            if (context?.previousEvents) {
                context.previousEvents.forEach(([queryKey, data]) => {
                    queryClient.setQueryData(queryKey, data);
                })

            }
            throw err;
        }
    })
}


const useLoginUser = () => {
    return useMutation<AuthResponseDTO, Error, UserLoginDTO>({
        mutationFn: (credentials) => UserApi.login(credentials),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: userKeys.loggedIn })
        }
    })
}

const useRegisterUser = () => {
    return useMutation<AuthResponseDTO, Error, UserCreateDTO>({
        mutationFn: (createUser) => UserApi.register(createUser)
    })
}

const useGetLoggedInUser = () => {
    return useQuery({
        queryKey: userKeys.loggedIn,
        queryFn: () => UserApi.getLoggedInUser(),
        staleTime: 60 * 1000
    })
}

const logoutUser = async () => {
    await UserApi.logout();
    queryClient.invalidateQueries({ queryKey: userKeys.loggedIn });
}

const useUpdateUserProfile = () => {
    return useMutation<UserProfileDTO, Error, UserProfileUpdateDTO>({
        mutationFn: (userProfile: UserProfileUpdateDTO) => UserApi.updateUserProfile(userProfile),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.loggedIn })
    })
}

const useUpdateUserEmail = () => {
    return useMutation<User | null, Error, UserProfileUpdateEmailDTO>({
        mutationFn: (userProfileEmail: UserProfileUpdateEmailDTO) => UserApi.updateUserEmail(userProfileEmail),
    })
}

const useUpdateUserPassword = () => {
    return useMutation<User | null, Error, UserProfileUpdatePasswordDTO>({
        mutationFn: (userProfilePassword: UserProfileUpdatePasswordDTO) => UserApi.updateUserPassword(userProfilePassword),
    })
}

const useUpdateAvatar = () => {
    return useMutation<boolean, Error, UserProfileUpdateAvatarDTO>({
        mutationFn: (avatarImage: UserProfileUpdateAvatarDTO) => UserApi.updateAvatar(avatarImage),
    })
}

export {
    useLoginUser,
    useRegisterUser,
    useGetLoggedInUser,
    useUserToggleLikeEvent,
    logoutUser,
    useUpdateUserProfile,
    useUpdateUserEmail,
    useUpdateUserPassword,
    useUpdateAvatar
}