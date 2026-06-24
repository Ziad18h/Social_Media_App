import { AppEror } from "../utilties/global-error-handler";

export const authorization = async (roles: string[], role: string) => {

    if (!roles.includes(role)) {
        throw new AppEror("unAuthorized", 401);
    }

}