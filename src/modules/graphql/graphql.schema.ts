import { GraphQLObjectType, GraphQLSchema, GraphQLString } from "graphql";
import { userFields } from "../auth/graphql/user.fields";

export const gql_schema = new GraphQLSchema({
    query: new GraphQLObjectType({
        name: "query",
        fields: {
            ...userFields.query()
        }
    }),
    mutation: new GraphQLObjectType({
        name: "mutation",
        fields: {
            ...userFields.mutation(),
            // placeholder to avoid empty mutation type error
            _empty: { type: GraphQLString, resolve: () => "empty" }
        }
    })
})
