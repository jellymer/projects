"use client"

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { removeToken } from "@/context/actions";
import { useAuth } from "@/context/auth";
import { deleteUser, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { deleteUserCart } from "./actions";

export default function DeleteAccountButton(){
    const auth = useAuth();
    const [isDeleting, setIsDeleting] = useState(false);
    const [password, setPassword] = useState("");

    const handleDeleteClick = async () =>{
        if(auth?.currentUser?.email){
            setIsDeleting(true);
            try{
                await reauthenticateWithCredential(auth.currentUser, EmailAuthProvider.credential(auth.currentUser.email, password));
                await deleteUserCart;
                await deleteUser(auth.currentUser);
                await removeToken();

                toast.success("Account Deleted!", {
                description: "Account Removed Successfully",
            });

            }catch(e : any){
                toast.error("Error!", {
                description: e.code === "auth/invalid-credential" ? "Current Password is Incorrect": "An Error Occured",
            });
            }
            setIsDeleting(false);
        }
    };

    return(
    <AlertDialog>
        <AlertDialogTrigger render={<Button variant="destructive" className="w-full"/>}>
            Delete Account
        </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure you want to delete your account?</AlertDialogTitle>
                    <AlertDialogDescription render={
                            <div>
                                This action cannot be undone. This will permanently delete your accoutn and remove all your data from our servers.
                                <div>
                                <Label className="mb-2 mt-2">
                                    Enter current password to continue
                                </Label>
                                <Input 
                                    value={password} 
                                    onChange={ (e) => setPassword(e.target.value)}
                                    type="password"
                                />
                                </div>
                            </div>
                        }>
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteClick} disabled={isDeleting}>
                            {isDeleting ? "Deleting..." : "Delete Account"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
            </AlertDialogContent>
    </AlertDialog>
    );
}