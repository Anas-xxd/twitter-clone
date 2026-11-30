import type {
  CreateUserInput,
  CreateUserValidatedInput,
} from "../types/user";

export function valiedateCreateUserInput(
  user: CreateUserInput,
): CreateUserValidatedInput {
  try{
    if (user.username.trim().length === 0){

    }

    if (user.email)
  } catch {}
}

function inputNotEmpty(input: string): boolean {
    if (input.trim().length === 0){
        return true;
    }

    return false;
}