import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      role: "root" | "admin" | "user";
      teamId: string | null;
    };
  }

  interface User {
    id: string;
    role: "root" | "admin" | "user";
    teamId: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: "root" | "admin" | "user";
    userId: string;
    teamId: string | null;
  }
}
