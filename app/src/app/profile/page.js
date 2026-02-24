import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import ProfilePage from "@/components/pages/profile";

async function getUserData(token) {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/users/profile`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch user data");
    }

    return response.json();
  } catch (error) {
    console.error("Error fetching user data:", error);
    return null;
  }
}

export default async function Profile() {
  const cookieStore = cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    redirect("/login");
  }

  const userData = await getUserData(token);

  if (!userData) {
    redirect("/login");
  }

  return <ProfilePage userData={userData} />;
}
