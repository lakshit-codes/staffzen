export const fullSeedData = {
  employees: [
    { firstName: "John", lastName: "Wick", email: "john@staffzen.io", designation: "Sr. Backend Developer", status: "active" },
    { firstName: "Jane", lastName: "Doe", email: "jane@staffzen.io", designation: "Frontend Engineer", status: "active" },
    { firstName: "Mike", lastName: "Ross", email: "mike@staffzen.io", designation: "Product Manager", status: "on-bench" },
  ],
  candidates: [
    { firstName: "Alice", lastName: "Wonder", email: "alice@gmail.com", status: "interview", skills: ["React", "TypeScript"] },
    { firstName: "Bob", lastName: "Smith", email: "bob@gmail.com", status: "selected", skills: ["Node.js", "MongoDB"] },
    { firstName: "Charlie", lastName: "Brown", email: "charlie@gmail.com", status: "screening", skills: ["Python", "AWS"] },
  ],
  clients: [
    { companyName: "TechCorp", industry: "Technology", status: "active" },
    { companyName: "HealthPlus", industry: "Healthcare", status: "prospect" },
  ],
  jobs: [
    { title: "React Developer", department: "Engineering", status: "open", priority: "high" },
    { title: "DevOps Engineer", department: "Cloud", status: "open", priority: "medium" },
  ]
};
