// A practical skill lexicon for engineering job descriptions. Matching is
// case-insensitive and word-boundary aware; aliases map to a canonical name.
export interface SkillDef {
  name: string;
  aliases: string[];
}

export const SKILLS: SkillDef[] = [
  { name: "Java", aliases: ["java"] },
  { name: "Python", aliases: ["python"] },
  { name: "TypeScript", aliases: ["typescript", "ts"] },
  { name: "JavaScript", aliases: ["javascript", "js", "es6"] },
  { name: "C++", aliases: ["c++"] },
  { name: "C#", aliases: ["c#", ".net", "dotnet"] },
  { name: "Go", aliases: ["golang", "go"] },
  { name: "Kotlin", aliases: ["kotlin"] },
  { name: "SQL", aliases: ["sql"] },
  { name: "Spring Boot", aliases: ["spring boot", "spring"] },
  { name: "React", aliases: ["react", "react.js", "reactjs"] },
  { name: "React Native", aliases: ["react native"] },
  { name: "Node.js", aliases: ["node.js", "nodejs", "node"] },
  { name: "REST APIs", aliases: ["rest", "restful", "rest apis"] },
  { name: "GraphQL", aliases: ["graphql"] },
  { name: "PostgreSQL", aliases: ["postgresql", "postgres"] },
  { name: "MongoDB", aliases: ["mongodb", "mongo"] },
  { name: "DynamoDB", aliases: ["dynamodb"] },
  { name: "Redis", aliases: ["redis"] },
  { name: "AWS", aliases: ["aws", "amazon web services"] },
  { name: "Docker", aliases: ["docker"] },
  { name: "Kubernetes", aliases: ["kubernetes", "k8s"] },
  { name: "CI/CD", aliases: ["ci/cd", "cicd", "continuous integration"] },
  { name: "Git", aliases: ["git", "github", "gitlab"] },
  { name: "Machine Learning", aliases: ["machine learning", "ml"] },
  { name: "LLMs", aliases: ["llm", "llms", "large language model", "large language models"] },
  { name: "RAG", aliases: ["rag", "retrieval augmented generation", "retrieval-augmented generation"] },
  { name: "LangChain", aliases: ["langchain"] },
  { name: "LangGraph", aliases: ["langgraph"] },
  { name: "Vector Databases", aliases: ["pinecone", "vector database", "vector databases", "faiss", "chroma"] },
  { name: "Prompt Engineering", aliases: ["prompt engineering"] },
  { name: "Agents", aliases: ["ai agents", "agentic", "agents"] },
  { name: "Microservices", aliases: ["microservices", "micro services"] },
  { name: "System Design", aliases: ["system design", "distributed systems"] },
  { name: "Testing", aliases: ["junit", "pytest", "jest", "unit testing", "unit tests"] },
  { name: "Kafka", aliases: ["kafka"] },
  { name: "Terraform", aliases: ["terraform"] },
  { name: "Linux", aliases: ["linux"] },
  { name: "Agile", aliases: ["agile", "scrum"] },
];

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Return the canonical names of every lexicon skill mentioned in `text`. */
export function findSkills(text: string): string[] {
  const lower = ` ${text.toLowerCase()} `;
  const found: string[] = [];
  for (const skill of SKILLS) {
    const hit = skill.aliases.some((alias) => {
      const pattern = new RegExp(`(^|[^a-z0-9+#.])${escapeRegExp(alias)}([^a-z0-9+#]|$)`, "i");
      return pattern.test(lower);
    });
    if (hit) found.push(skill.name);
  }
  return found;
}
