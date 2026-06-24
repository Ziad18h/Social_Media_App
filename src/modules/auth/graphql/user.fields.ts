import { GraphQLList, GraphQLNonNull, GraphQLString } from "graphql";
import { UserType } from "./user.type";
import authService from "../auth.service";
import { authentication_gql } from "./authanticationh.gql";
import { Validation_GQL } from "../../../common/middelware/validation";
import { authorization } from "../../../common/middelware/authorization";
import { getUser as getUserSchema } from "../auth.validation";

export class UserFields {

    constructor() { }

    query = () => {
        return {
            getUser: {
                type: UserType,
                args: { token: { type: new GraphQLNonNull(GraphQLString) } },
                resolve: async (parent: any, args: any, context: any) => {
                    await Validation_GQL(getUserSchema.body, args)
                    const { user } = await authentication_gql(args.token)
                    await authorization(["admin"], user?.role!)
                    return authService.getUser(user._id)
                }
            },
            listUsers: {
                type: new GraphQLList(UserType),
                resolve: () => {
                    return authService.getUsers()
                }
            }
        }
    }

    mutation = () => {
        return {}
    }
}

export const userFields = new UserFields();