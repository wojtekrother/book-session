import clsx from "clsx";
import { twMerge } from "tailwind-merge";
import { ComponentPropsWithoutRef  } from "react";
import { NavLink } from "react-router-dom";

type ButtonLinkProps = {
    href: string;
} & ComponentPropsWithoutRef<"a">;

type ButtonButtonProps = {
    href?: undefined;
    textonly?: boolean;
} & ComponentPropsWithoutRef<"button">;


type ButtonProps = | ButtonButtonProps
    | ButtonLinkProps;

const Button = ({ className, children, ...props }: ButtonProps) => {

    
    if (props.href !== undefined) {
        return <NavLink  className={({ isActive }) => twMerge(` 
            py-1.5 px-1.5 
             hover:text-gray-500 hover:underline text-black ${isActive ? "underline" : ""}  ${className ?? ""} `)}
             to={props.href} {...props}>{children}</NavLink>
    }
   
    let {disabled, ...propsRest} = props ;

    return (
        <button className={twMerge(clsx("rounded-4xl py-1.5", {
            "px-1.5 border-black/5  border rounded-4xl bg-black/1 hover:text-gray-500 hover:shadow-md hover:bg-black/10 cursor-pointer ": props.textonly,
            "px-4 bg-blue-300 active:bg-blue-400 hover:bg-blue-400 hover:shadow-md disabled:bg-gray-200 disabled:text-gray-300": !props.textonly
        }),className)} disabled={disabled} {...propsRest}>{children}</button>
    )
}



export default Button;