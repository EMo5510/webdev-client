// Faculty (and admins) can create courses and edit course content; students cannot.
export const canEditCourse = (role?: string | null) =>
  role === "FACULTY" || role === "ADMIN";
