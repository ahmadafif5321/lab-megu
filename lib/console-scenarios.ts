export type ConsoleScenario = {
  id: string;
  chip: string;
  detectedProblem: string;
  possibleBuild: string;
  workflowShape: string;
  firstMvp: string;
  nextStep: string;
};

export const consoleScenarios: ConsoleScenario[] = [
  {
    id: "manual-report",
    chip: "Weekly manual report",
    detectedProblem: "Manual Reporting",
    possibleBuild: "Dashboard + scheduled summary",
    workflowShape: "Form → Database → Report → Notification",
    firstMvp: "1-page dashboard with weekly export",
    nextStep: "Send this problem to Lab Megu",
  },
  {
    id: "whatsapp-excel",
    chip: "Everything lives in WhatsApp + Excel",
    detectedProblem: "Scattered Operations",
    possibleBuild: "Simple internal tracking system",
    workflowShape: "Input → Central database → Dashboard → Alert",
    firstMvp: "Lead & task tracker",
    nextStep: "Send this problem to Lab Megu",
  },
  {
    id: "review-insight",
    chip: "Reviews but no insight",
    detectedProblem: "Review Intelligence",
    possibleBuild: "Review analysis dashboard",
    workflowShape: "Reviews → Sentiment → Issues → Action plan",
    firstMvp: "Competitor review audit",
    nextStep: "Submit your business link",
  },
  {
    id: "unclear-ai",
    chip: "AI idea, unclear shape",
    detectedProblem: "Undefined AI Use Case",
    possibleBuild: "Scoped AI workflow pilot",
    workflowShape: "Task audit → One high-value task → AI-assisted flow",
    firstMvp: "One workflow automated end-to-end",
    nextStep: "Describe the task to Lab Megu",
  },
  {
    id: "staff-tool",
    chip: "Staff need a simple tool",
    detectedProblem: "Missing Internal Tool",
    possibleBuild: "Mini internal app",
    workflowShape: "Staff input → Database → Views per role",
    firstMvp: "One-screen tool for the most repeated task",
    nextStep: "Send this problem to Lab Megu",
  },
  {
    id: "system-rescue",
    chip: "Half-built system, feels messy",
    detectedProblem: "System Rescue",
    possibleBuild: "Cleanup + smallest stable version",
    workflowShape: "Audit → Cut → Stabilize → Ship",
    firstMvp: "Working core with the noise removed",
    nextStep: "Show Lab Megu what you have",
  },
];
