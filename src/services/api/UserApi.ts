import { jwtDecode } from "jwt-decode";
import { TokenStorage } from "./auth/TokenStorage";
import { safeQuery } from "./HttpClientApi";
import { likedEventsResponseSchema, UserCreateDTO, UserDTO, userLikedEventsDTO, UserLoginDTO, UserProfileDTO, userProfileSchema, UserProfileUpdateAvatarDTO, UserProfileUpdateDTO, UserProfileUpdateEmailDTO, UserProfileUpdatePasswordDTO } from "../../features/user/schema/user.schema";
import { AuthResponseDTO, } from "../../features/shared/schema/tokens.schema";
import { supabase } from "./supabase";
import { User } from "@supabase/supabase-js";
import resizeImage from "../../shared/utils/resizeImage";

async function getAuthUser(): Promise<User | null> {
    const { data: { session } } = await supabase.auth.getSession();

    return session?.user ?? null;
}

async function getUserDTO(user?: User): Promise<UserDTO | null> {
    if (user == null) {
        const authUser = await getAuthUser();
        if (authUser == null) {
            return null;
        }
        user = authUser;
    }

    const userProfile = await getUserProfile();
    const userLikedEvents: userLikedEventsDTO = await getUserLikedEvents();

    const userDTO: UserDTO =
    {
        email: user.email!,
        id: user.id,
        role: userProfile.role,
        eventsIds: userLikedEvents,
        firstName: userProfile.first_name,
        lastName: userProfile.last_name,
        created_at: user.created_at,
        updated_at: user.updated_at ?? null,
        deleted_at: user.deleted_at ?? null
    }

    return userDTO;
}

async function getLoggedInUserDTO(): Promise<UserDTO | null> {
    const userId = getCurrentUserId();
    if (userId === null) {
        return null;
    }
    const userDTO = await getUserDTO();
    return userDTO;
}

/* Return true if liked */
async function userLikeToggle(eventId: string): Promise<void> {
    const { data, error } = await supabase.rpc(
        "toggle_event_like",
        {
            p_profile_id: getCurrentUserId(),
            p_event_id: eventId,
        }
    );
    if (error) {
        throw new Error(error.message);
    }
    return data;
}

async function register(createUser: UserCreateDTO): Promise<AuthResponseDTO> {
    const storage = new TokenStorage();
    const { data: { user, session }, error } =
        await supabase.auth.signUp({
            email: createUser.email,
            password: createUser.password,
            options: {
                data: {
                    first_name: createUser.first_name,
                    last_name: createUser.last_name,
                }
            }
        });

    if (error) {
        throw error;
    }
    if (session && user) {
        storage.setAccessToken(session.access_token);
        storage.setRefreshToken(session.refresh_token);
        const userDTO = await getUserDTO(user);
        let response: AuthResponseDTO = {
            accessToken: session?.access_token,
            user: userDTO!
        }
        return response;
    }

    throw new Error("Error during registration");
}

async function login(credentials: UserLoginDTO): Promise<AuthResponseDTO> {


    const storage = new TokenStorage();
    const { data: { user, session }, error } = await supabase.auth.signInWithPassword(
        { email: credentials.email, password: credentials.password });
    if (error) {
        throw error;
    }
    if (session && user) {
        storage.setAccessToken(session.access_token);
        storage.setRefreshToken(session.refresh_token);
        const userDTO = await getUserDTO(user);
        let response: AuthResponseDTO = {
            accessToken: session?.access_token,
            user: userDTO!
        }
        return response;
    }
    throw new Error("Login error")
}

async function logout(): Promise<void> {
    await supabase.auth.signOut();
    const storage = new TokenStorage();
    storage.reset();
}

async function getUserProfile() {
    let query = supabase.from("profiles").select("*").eq("id", getCurrentUserId()).single();
    const userProfile = await safeQuery(query, userProfileSchema)
    return userProfile;
}

async function updateUserProfile(userProfile: UserProfileUpdateDTO) {
    let query = supabase.from("profiles").update({
        role: userProfile.role,
        first_name: userProfile.first_name,
        last_name: userProfile.last_name,
    })
        .eq("id", getCurrentUserId())
        .select()
        .single();

    const updatedProfile: UserProfileDTO = await safeQuery(query, userProfileSchema)
    return updatedProfile;
}

async function updateUserEmail(userProfileEmail: UserProfileUpdateEmailDTO): Promise<User | null> {
    let { data, error } = await supabase.auth.updateUser({
        email: userProfileEmail.email,
    });

    if (error) {
        throw error;
    }

    return data.user;
}

async function updateUserPassword(userProfilePassword: UserProfileUpdatePasswordDTO): Promise<User | null> {
    let { data, error } = await supabase.auth.updateUser({
        password: userProfilePassword.password,
    });

    if (error) {
        throw error;
    }

    return data.user;
}

async function updateAvatar(userProfileAvatar: UserProfileUpdateAvatarDTO): Promise<boolean> {
    const { data, error } = await supabase.storage
        .from("avatars")
        .upload(`${getCurrentUserId()}/avatar`,
            userProfileAvatar.avatarImage ? await resizeImage(userProfileAvatar.avatarImage, 100, 100) : null,
            {
                upsert: true,
            });

    if (error) {
        throw error;
    }
    return data != null;
}

function getAvatar(): string {
    return supabase.storage.from("avatars").getPublicUrl(`${getCurrentUserId()}/avatar`).data.publicUrl;
}



async function getUserLikedEvents(): Promise<userLikedEventsDTO> {
    let query = supabase.from("event_likes").select("event_id");
    const userLikedEventsResponse = await safeQuery(query, likedEventsResponseSchema);
    return userLikedEventsResponse.map(item => item.event_id);
}


export function getCurrentUserId(): string | null {
    const token = localStorage.getItem("accessToken");
    if (!token) return null;

    try {
        const decoded = jwtDecode<{ sub: string }>(token);
        return decoded.sub;
    } catch {
        return null;
    }
}


export const UserApi = {
    getLoggedInUser: getLoggedInUserDTO,
    userLikeToggle,
    register,
    login,
    logout,
    updateUserProfile,
    updateUserEmail,
    updateUserPassword,
    updateAvatar,
    getAvatar
}




