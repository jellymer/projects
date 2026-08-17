import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { auth, firestore } from "@/firebase/server";
import { DecodedIdToken } from "firebase-admin/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import UpdateAccountForm from "./update-account-form";

export default async function Profile() {
  const cookieStore = await cookies();
  const token = cookieStore.get("firebaseAuthToken")?.value;

  if (!token) {
    redirect("/");
  }

  let decodedToken: DecodedIdToken;
  try {
    decodedToken = await auth.verifyIdToken(token);
  } catch (e) {
    redirect("/");
  }

  const user = await auth.getUser(decodedToken.uid);
  const isPasswordProvider = !!user.providerData.find(
    (provider) => provider.providerId === "password"
  );

  let currentUserData = null;
  try {
    const userDoc = await firestore.collection("userInfo").doc(decodedToken.uid).get();
    if (userDoc.exists) {
      const rawData = userDoc.data();
      if (rawData) {
        currentUserData = {
          ...rawData,
          createdAt: rawData.createdAt?.toDate ? rawData.createdAt.toDate().toISOString() : null,
          updatedAt: rawData.updatedAt?.toDate ? rawData.updatedAt.toDate().toISOString() : null,
        };
      }
    }
  } catch (err) {
    console.error("Error fetching user info:", err);
  }

  const userInitial = (decodedToken.email?.[0] || "U").toUpperCase();

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <Card className="shadow-lg border border-border/60">
        <CardHeader className="border-b bg-muted/20 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 text-primary font-bold text-2xl flex items-center justify-center shrink-0 border border-primary/20">
              {userInitial}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <CardTitle className="text-2xl font-bold">My Account</CardTitle>
                <Badge variant="secondary" className="text-xs">
                  {isPasswordProvider ? "Password Account" : "OAuth Login"}
                </Badge>
              </div>
              <CardDescription className="text-sm text-muted-foreground">
                Signed in as <span className="font-medium text-foreground">{decodedToken.email}</span>
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <UpdateAccountForm 
            currentUserData={currentUserData || undefined}
            isPasswordProvider={isPasswordProvider}
          />
        </CardContent>
      </Card>
    </div>
  );
}