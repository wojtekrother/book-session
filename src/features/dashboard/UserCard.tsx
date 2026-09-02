import { NavLink } from "react-router-dom";
import { useGetLoggedInUser } from "../../services/api/UserApiQuery";
import { UserApi } from "../../services/api/UserApi";
import { useState } from "react";
import { User2 } from "lucide-react";

const UserCard = () => {
    const { data: loggedInUser } = useGetLoggedInUser();
    const [imageError, setImageError] = useState<boolean>(false);
    const imageSrc = UserApi.getAvatar();

    const navigationLink = loggedInUser ? "/user/profile" : "/user/login"

    return <>
        <NavLink to={navigationLink}>
            <div className="rounded-4xl bg-gray-100/60 h-9 min-w-40 max-w-60 flex">

                <div className="rounded-4xl bg-gray-200 flex items-center justify-center h-8 w-8 m-0.5">
                    {loggedInUser &&
                        <>
                            {!imageError && imageSrc &&
                                <img
                                    src={`${imageSrc}`}
                                    className="h-full w-full object-cover rounded-4xl "
                                    onError={() => setImageError(true)}
                                    alt="avatar" />
                            }
                            {imageError &&
                                <span id="avatar-replacement" data-testid="avatar-replacement">
                                    {loggedInUser?.firstName[0]}{loggedInUser?.lastName[0]}
                                </span>
                            }
                        </>
                    }
                    {!loggedInUser &&
                        <span id="avatar-guest" data-testid="avatar-guest">
                            <User2 />
                        </span>
                    }
                </div>

                <div className="flex items-center">
                    <div className="p-0 text-sm">
                        {loggedInUser &&
                            <>
                                {loggedInUser?.firstName} {loggedInUser?.lastName}
                                <span className="text-xs text-gray-500 px-1">({loggedInUser?.role === 'user' ? "User" : "Admin"})</span>
                            </>
                        }
                        {!loggedInUser &&
                            <>
                                Guest
                                <span className="text-xs text-gray-500 px-1">(Please log in)</span>
                            </>
                        }
                    </div>

                </div>
            </div>
        </NavLink>
    </>
}

export default UserCard;