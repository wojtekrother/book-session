import ProfileAvatar from "./ProfileAvatar";
import ProfileEmail from "./ProfileEmail";
import ProfilePassword from "./ProfilePassword";
import ProfileProfile from "./ProfileProfile";

const ProfilePage = () => {
    return <>
        <div className="p-2 max-w-2xl min-w-xl mx-auto">
            <div className="text-3xl pb-4">Profile</div>
            <ProfileProfile />
            <span className="p-3"></span>
            <ProfileEmail />
            <span className="p-3"></span>
            <ProfilePassword />
            <span className="p-3"></span>
            <ProfileAvatar />
        </div>
    </>
}

export default ProfilePage