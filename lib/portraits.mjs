// These twelve profiles are fictional seeded examples. Preserve any custom photo
// supplied by a doctor; only replace the original demo images or initials.
const demos = {
  "Dr. Farhan Ahmed": ["/1.jpg", "farhan-ahmed"],
  "Dr. Nabila Karim": ["/0.jpg", "nabila-karim"],
  "Dr. Arif Hasan": ["/3.jpg", "arif-hasan"],
  "Dr. Rima Khan": ["/4.jpg", "rima-khan"],
  "Dr. Sami Roy": ["/5.jpg", "sami-roy"],
  "Dr. Nasrin Ali": ["/0.jpg", "nasrin-ali"],
  "Dr. Tania Noor": ["TN", "tania-noor"],
  "Dr. Sadia Rahman": ["SR", "sadia-rahman"],
  "Dr. Imran Kabir": ["IK", "imran-kabir"],
  "Dr. Mahir Alam": ["MA", "mahir-alam"],
  "Dr. Reza Karim": ["RK", "reza-karim"],
  "Dr. Tahmina Haque": ["TH", "tahmina-haque"],
};

function demoInitials(avatar, initials) {
  if (!avatar?.startsWith("data:image/svg+xml,")) return false;
  try {
    const svg = decodeURIComponent(avatar.slice("data:image/svg+xml,".length));
    return svg.includes('viewBox="0 0 100 100"') &&
      svg.includes('font-family="sans-serif"') &&
      svg.includes('font-size="34"') &&
      svg.includes('>' + initials + '</text>');
  } catch {
    return false;
  }
}

export function doctorPortrait(doctor) {
  const avatar = doctor?.avatar;
  const entry = Object.hasOwn(demos, doctor?.name) && demos[doctor.name];
  if (entry && (!doctor.license || doctor.license.startsWith("DEMO-")) &&
      (!avatar || avatar === entry[0] || demoInitials(avatar, entry[0]))) {
    return "/portraits/" + entry[1] + ".webp";
  }
  if (avatar) return avatar;

  // A clinician with no uploaded image gets neutral initials, never another
  // person's photo. Escape by keeping only Unicode letters and numbers.
  const words = (doctor?.name || "").replace(/^Dr\.?\s+/i, "").trim().split(/\s+/);
  const initials = [words[0], words.length > 1 && words.at(-1)]
    .filter(Boolean).map(word => [...word][0]).join("").replace(/[^\p{L}\p{N}]/gu, "").toUpperCase() || "+";
  return "data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#265e53"/><text x="50" y="62" text-anchor="middle" font-family="sans-serif" font-size="34" fill="white">'+initials+'</text></svg>'
  );
}
