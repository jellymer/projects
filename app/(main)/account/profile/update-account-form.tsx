"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import { Field, FieldSet, FieldLabel, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { z } from "zod";
import { useAuth } from "@/context/auth";
import { 
  EmailAuthProvider, 
  reauthenticateWithCredential, 
  updatePassword, 
  updateProfile 
} from "firebase/auth";
import { updateUserProfile, getUserProfile } from "./actions";
import { toast } from "sonner";
import { UserInfo } from "@/types/userInfo";
import { User, MapPin, Lock, Loader2, Save, ChevronDown, ChevronUp } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  contactNo: z.string().optional(),
  address1: z.string().optional(),
  address2: z.string().optional(),
  city: z.string().min(1, "City is required"),
  postCode: z.string().min(1, "Postcode is required"),

  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
  newPasswordConfirm: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.newPassword && data.newPassword.trim() !== "") {
    if (!data.currentPassword || data.currentPassword.trim() === "") {
      ctx.addIssue({
        message: "Current password is required to set a new password",
        path: ["currentPassword"],
        code: "custom",
      });
    }

    if (data.newPassword !== data.newPasswordConfirm) {
      ctx.addIssue({
        message: "Passwords don't match",
        path: ["newPasswordConfirm"],
        code: "custom",
      });
    }
  }
});

type FormValues = z.infer<typeof formSchema>;

interface UpdateAccountFormProps {
  currentUserData?: Partial<UserInfo>;
  isPasswordProvider?: boolean;
}

export default function UpdateAccountForm({ 
  currentUserData 
}: UpdateAccountFormProps) {
  const auth = useAuth();
  const [loading, setLoading] = useState(!currentUserData);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: currentUserData?.name || "",
      contactNo: currentUserData?.contactNo || "",
      address1: currentUserData?.address1 || "",
      address2: currentUserData?.address2 || "",
      city: currentUserData?.city || "",
      postCode: currentUserData?.postCode || "",
      currentPassword: "",
      newPassword: "",
      newPasswordConfirm: "",
    },
  });

  useEffect(() => {
    async function fetchUserData() {
      const currentUser = auth?.currentUser;

      if (currentUserData) {
        form.reset({
          name: currentUserData.name || "",
          contactNo: currentUserData.contactNo || "",
          address1: currentUserData.address1 || "",
          address2: currentUserData.address2 || "",
          city: currentUserData.city || "",
          postCode: currentUserData.postCode || "",
          currentPassword: "",
          newPassword: "",
          newPasswordConfirm: "",
        });
        setLoading(false);
        return;
      }

      if (!currentUser) return;

      try {
        const result = await getUserProfile(currentUser.uid);

        if (result.success && result.data) {
          const data = result.data as UserInfo;
          form.reset({
            name: data.name || currentUser.displayName || "",
            contactNo: data.contactNo || "",
            address1: data.address1 || "",
            address2: data.address2 || "",
            city: data.city || "",
            postCode: data.postCode || "",
            currentPassword: "",
            newPassword: "",
            newPasswordConfirm: "",
          });
        } else if (currentUser.displayName) {
          form.setValue("name", currentUser.displayName);
        }
      } catch (error) {
        console.error("Error fetching user details via Server Action:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchUserData();
  }, [auth?.currentUser, currentUserData, form]);

  const handleSubmit = async (data: FormValues) => {
    const user = auth?.currentUser;
    if (!user || !user.email) {
      toast.error("User not authenticated");
      return;
    }

    try {
      if (data.newPassword && data.newPassword.trim() !== "" && data.currentPassword) {
        const credential = EmailAuthProvider.credential(user.email, data.currentPassword);
        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, data.newPassword);
      }

      if (data.name !== user.displayName) {
        await updateProfile(user, { displayName: data.name });
      }

      const result = await updateUserProfile(user.uid, {
        name: data.name,
        contactNo: data.contactNo,
        address1: data.address1,
        address2: data.address2,
        city: data.city,
        postCode: data.postCode,
      });

      if (!result.success) {
        throw new Error(result.error);
      }

      toast.success("Profile Updated!", {
        description: "Your account details have been successfully saved.",
      });

      form.setValue("currentPassword", "");
      form.setValue("newPassword", "");
      form.setValue("newPasswordConfirm", "");
      setIsPasswordOpen(false);

    } catch (e: any) {
      toast.error("Error updating profile", {
        description:
          e.code === "auth/invalid-credential"
            ? "Current password is incorrect."
            : e.message || "An error occurred while updating account details.",
      });
    }
  };

  if (loading) {
    return (
      <div className="py-12 flex flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <p className="text-sm font-medium">Loading profile details...</p>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
      <FieldSet disabled={form.formState.isSubmitting}>
        <FieldGroup className="space-y-8">
          
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-foreground pb-2 border-b">
              <User className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-lg">Personal Information</h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel htmlFor="name">Full Name</FieldLabel>
                    <Input
                      {...field}
                      id="name"
                      placeholder="John Doe"
                      aria-invalid={fieldState.invalid ? "true" : "false"}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="contactNo"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel htmlFor="contactNo">Contact No.</FieldLabel>
                    <Input
                      {...field}
                      id="contactNo"
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      aria-invalid={fieldState.invalid ? "true" : "false"}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-foreground pb-2 border-b">
              <MapPin className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-lg">Address Details</h3>
            </div>

            <Controller
              name="address1"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel htmlFor="address1">Address Line 1</FieldLabel>
                  <Input
                    {...field}
                    id="address1"
                    placeholder="123 Main St"
                    aria-invalid={fieldState.invalid ? "true" : "false"}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="address2"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel htmlFor="address2">Address Line 2 (Optional)</FieldLabel>
                  <Input
                    {...field}
                    id="address2"
                    placeholder="Apt, Suite, Unit"
                    aria-invalid={fieldState.invalid ? "true" : "false"}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Controller
                name="city"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel htmlFor="city">City</FieldLabel>
                    <Input
                      {...field}
                      id="city"
                      placeholder="City"
                      aria-invalid={fieldState.invalid ? "true" : "false"}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="postCode"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field>
                    <FieldLabel htmlFor="postCode">Post Code</FieldLabel>
                    <Input
                      {...field}
                      id="postCode"
                      placeholder="Postcode"
                      aria-invalid={fieldState.invalid ? "true" : "false"}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </div>
          </div>

          <div className="border rounded-lg p-4 bg-muted/10 space-y-4">
            <button
              type="button"
              onClick={() => setIsPasswordOpen(!isPasswordOpen)}
              className="w-full flex items-center justify-between text-left focus:outline-none"
            >
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-primary" />
                <div>
                  <h3 className="font-semibold text-base">Change Password</h3>
                  <p className="text-xs text-muted-foreground">
                    Click to toggle password update fields
                  </p>
                </div>
              </div>
              {isPasswordOpen ? (
                <ChevronUp className="h-5 w-5 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-5 w-5 text-muted-foreground" />
              )}
            </button>

            {isPasswordOpen && (
              <div className="pt-4 border-t space-y-4 animate-in fade-in-50 duration-200">
                <Controller
                  name="currentPassword"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field>
                      <FieldLabel htmlFor="currentPassword">Current Password</FieldLabel>
                      <Input
                        {...field}
                        id="currentPassword"
                        placeholder="••••••••"
                        type="password"
                        aria-invalid={fieldState.invalid ? "true" : "false"}
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Controller
                    name="newPassword"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field>
                        <FieldLabel htmlFor="newPassword">New Password</FieldLabel>
                        <Input
                          {...field}
                          id="newPassword"
                          placeholder="••••••••"
                          type="password"
                          aria-invalid={fieldState.invalid ? "true" : "false"}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />

                  <Controller
                    name="newPasswordConfirm"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field>
                        <FieldLabel htmlFor="newPasswordConfirm">Confirm New Password</FieldLabel>
                        <Input
                          {...field}
                          id="newPasswordConfirm"
                          placeholder="••••••••"
                          type="password"
                          aria-invalid={fieldState.invalid ? "true" : "false"}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 flex justify-end">
            <Button
              type="submit"
              size="lg"
              className="w-full sm:w-auto px-8 gap-2"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </FieldGroup>
      </FieldSet>
    </form>
  );
}