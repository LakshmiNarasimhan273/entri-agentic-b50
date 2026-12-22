import { useState } from "react";

function usePassword(){
    const [showPassword, setShowPassword] = useState(false);

    const togglePassword = () => {
        setShowPassword(!showPassword);
    };

    return{
        type: showPassword ? "text" : "password", togglePassword
    }

}

export default usePassword;