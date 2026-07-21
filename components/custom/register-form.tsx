"use client"
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import {z} from "zod";
import { Button } from "@/components/ui/button";
import { Field, FieldSet, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import LoginWithGoogleButton from "./login-with-google";
import { registerUserSchema } from "@/validation/registerUser";
import { registerUser } from "@/app/(main)/(auth)/register/action";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function RegisterForm(){
    const router = useRouter();
    const form = useForm<z.infer<typeof registerUserSchema>>({
        resolver: zodResolver(registerUserSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            passwordConfirm: "",
        }
    });

    const handleSubmit = async (data: z.infer<typeof registerUserSchema>) =>{
        const response = await registerUser(data);

        if(!!response?.error){

            toast.error("Error!", {
                description: response.message,
            })

            return;  
        }

        toast.success("Success!", {
                description: "Account was Created Successfully!",
        })

        router.push("/login");
    };

    return(<form onSubmit={form.handleSubmit(handleSubmit)} className="flex flex-col gap-4">
                    <div>
                       <FieldSet className="flex flex-col gap-2" disabled={form.formState.isSubmitting}>
                            <Controller name="name"
                                control={form.control}
                                render={({ field, fieldState}) =>(
                                <Field>
                                    <FieldLabel htmlFor="name">Your Name</FieldLabel>
                                    <Input 
                                        {...field} 
                                        id="name" 
                                        placeholder="Your Name"
                                        aria-invalid= {fieldState.invalid ? "true" : "false"}
                                    />{fieldState.invalid && (
                                        <FieldError errors={[fieldState.error]}/>
                                    )}     
                                </Field>
                            )}
                            />

                            <Controller name="email"
                                control={form.control}
                                render={({ field, fieldState}) =>(
                                <Field>
                                    <FieldLabel htmlFor="email">Email</FieldLabel>
                                    <Input 
                                        {...field} 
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
                                    <Input 
                                        {...field} 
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
                            <Controller name="passwordConfirm"
                                control={form.control}
                                render={({ field, fieldState}) =>(
                                <Field>
                                    <FieldLabel htmlFor="passwordConfirm">Confirm Password</FieldLabel>
                                    <Input 
                                        {...field} 
                                        id="passwordConfirm" 
                                        placeholder="Confirm password"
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
                                disabled={form.formState.isSubmitting}
                            > 
                            Register
                            </Button>
                            <div className="text-center">OR</div>
                    </FieldSet>       
                        <LoginWithGoogleButton/>
                    </div>
            </form>)
}