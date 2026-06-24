import { GraphQLID, GraphQLNonNull } from "graphql";

export const getUserArgs = {
    _id: { type: new GraphQLNonNull(GraphQLID) }
}
