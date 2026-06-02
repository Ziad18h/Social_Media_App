import jwt, { JwtPayload, Secret, SignOptions } from "jsonwebtoken";


class TokenService {
 constructor() {}


  GenToken = ({
  payload,
  secret_key,
  options
} :
{
    payload:object;
    secret_key: Secret;
    options: SignOptions;
    
}) : string => {
  return jwt.sign(payload, secret_key, options);
};

 VerfiyToken = ({
  token,
  secret_key,
} : 
{
    token: string;
    secret_key: Secret;

}): jwt.JwtPayload | string => {
  return jwt.verify(token, secret_key)as JwtPayload;
};

}

    export default new TokenService();