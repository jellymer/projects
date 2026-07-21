"use client"
import {z} from "zod"
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FieldSet, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import LoginWithGoogleButton from "./login-with-google";
import Link from "next/link";
import { useAuth } from "@/context/auth";
import { toast } from "sonner";

const formSchema = z.object({
    email: z.string().email(),
    password: z.string().min(2, "Invalid Password"),
});

export default function CommonLoginForm({
    onSuccess
}:{
    onSuccess?: () =>void;
}){
    const auth = useAuth();
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            email: "",
            password: "",
        }
    });

     const handleSubmit = async (data: z.infer<typeof formSchema>) =>{
        try{
            await auth?.loginWithEmail(data.email, data.password);
            onSuccess?.();

        }catch(e : any){
            toast.error("Error!", {
                description: e.code === "auth/invalid-credential" ? "Incorrect Credentials": "An Error Occured",
            })
        }
     };

    return(<form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-4">
            <FieldSet className="flex flex-col gap-2" disabled={form.formState.isSubmitting}>
                <Controller name="email"
                    control={form.control}
                    render={({ field, fieldState}) =>(
                        <Field>
                            <FieldLabel htmlFor="email">Email</FieldLabel>
                            <Input {...field} 
                                id="email" 
                                placeholder="Email"
                                aria-invalid= {fieldState.invalid ? "true" : "false"}
                            />{fieldState.invalid && (
                                <FieldError errors={[fieldState.error]}/>
                                )}     
                        </Field>
                    )}
                />    

                <Controller name="password"
                    control={form.control}
                    render={({ field, fieldState}) =>(
                        <Field>
                            <FieldLabel htmlFor="password">Password</FieldLabel>
                            <Input {...field} 
                                id="password" 
                                placeholder="Password"
                                type="password"
                                aria-invalid= {fieldState.invalid ? "true" : "false"}
                            />{fieldState.invalid && (
                                <FieldError errors={[fieldState.error]}/>
                                )}     
                        </Field>
                    )}
                />
                
                <Button 
                    type="submit" 
                    className="max-w-md mx-auto mt-2 flex gap-2"
                    disabled={form.formState.isSubmitting}> 
                    Login
                </Button>
                
            </FieldSet>

                <div>
                    Forgotten your password?<Link href="/forgot-password" className="pl-2 underline">Reset here</Link>
                </div>
                <div className="text-center pb-5">OR</div>
                <LoginWithGoogleButton />
    </form>)
}