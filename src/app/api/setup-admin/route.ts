import { NextResponse } from "next/server";
import { auth, firestore } from "@/lib/firebase-admin";

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Missing or invalid authorization header" }, { status: 401 });
    }

    const idToken = authHeader.split("Bearer ")[1];
    let decodedToken;
    try {
      decodedToken = await auth.verifyIdToken(idToken);
    } catch {
      return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 });
    }

    const uid = decodedToken.uid;

    const usersSnap = await firestore.collection("users").get();
    const existingAdmins = usersSnap.docs.filter((doc: any) => doc.data().admin === true);

    if (existingAdmins.length > 0) {
      return NextResponse.json({ error: "An admin already exists. Contact your existing admin to grant admin access." }, { status: 403 });
    }

    await firestore.collection("users").doc(uid).update({
      admin: true,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, message: "You are now an admin! Please sign out and sign back in." });
  } catch (error) {
    console.error("Setup admin error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
