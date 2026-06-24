import { GraphQLEnumType, GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLString } from "graphql";
import { GenderEnum } from "../../../common/enum/user.enum";

export const GenderType = new GraphQLEnumType({
    name: "GenderType",
    values: {
        MALE: { value: GenderEnum.MALE },
        FEMALE: { value: GenderEnum.FEMALE },
    }
})

export const UserType = new GraphQLObjectType({
    name: "User",
    fields: {
        _id:        { type: GraphQLID },
        firstName:  { type: GraphQLString },
        lastName:   { type: GraphQLString },
        userName:   { type: GraphQLString },
        email:      { type: GraphQLString },
        phone:      { type: GraphQLString },
        age:        { type: GraphQLInt },
        gender:     { type: GenderType },
        address:    { type: GraphQLString },
        role:       { type: GraphQLString },
        confirmed:  { type: GraphQLString },
        profilePicture: { type: GraphQLString },
    }
})
