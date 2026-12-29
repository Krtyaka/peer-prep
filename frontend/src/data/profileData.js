export const defaultProfile = {
  name: "Krtyaka Ahuja",
  headline: "MCA student · Preparing for campus placements",
  college: "Panjab University",
  course: "Master of Computer Applications",
  year: "First year",
  location: "Chandigarh, India",

  about:
    "I enjoy learning through building projects, solving problems and exchanging knowledge with peers. I'm currently strengthening my fundamentals and preparing for software development roles.",

  strengths: ["Java", "React", "JavaScript"],

  learning: ["Data Structures & Algorithms", "Spring Boot", "Problem solving"],

  interests: ["Web development", "Backend engineering", "AI / ML"],

  availability: "Evenings",
  partnerPreference: "Preparation partners",
};

export function readProfile() {
  try {
    const saved = localStorage.getItem("peerprep-profile");

    return saved ? { ...defaultProfile, ...JSON.parse(saved) } : defaultProfile;
  } catch {
    return defaultProfile;
  }
}
