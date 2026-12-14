// Schools and degree programmes students pick from during onboarding.
// LAUNCH SCOPE: AFIT Faculty of Computing only. Other faculties come later
// (the full list is in Desktop\Mobile\docs\data.js).
// NOTE: still needs checking against AFIT's official list. "years" is the length of the degree.
window.SCHOOLS = [
  {
    id: "afit",
    short: "AFIT",
    name: "Air Force Institute of Technology",
    city: "Kaduna",
    programmes: [
      { id: "cs", name: "Computer Science", faculty: "Computing", years: 4 },
      { id: "cyber", name: "Cyber Security", faculty: "Computing", years: 4 },
      { id: "ai", name: "Artificial Intelligence", faculty: "Computing", years: 4 },
    ],
  },
];
