import {hashSync,compareSync} from "bcrypt"


export const hash = (
  {
    plaintext,
    salt_rounds=12
  }:
  {
     plaintext: string,
     salt_rounds?:number
  }): string => {
  return hashSync(plaintext,salt_rounds)
}

export const Compare = (
  {
    plaintext,
    ciphertext
  }: {
      plaintext: string,
      ciphertext: string
  }): boolean => {
  return compareSync(plaintext,ciphertext)
}