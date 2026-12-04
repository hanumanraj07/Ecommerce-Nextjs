import { z } from "zod";

const signupSchema = z.object({
    email: z.email(),
    password: z.string().min(8),
});

const result = signupSchema.safeParse({
    email: "user@gmail.com",
    password :"password123",
});

if(result.success){
    console.log(result.data);

}
else{
    console.log(result.error);
}