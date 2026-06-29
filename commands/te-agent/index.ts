var commands = [
  // Agent 查询
  listAgents,
  // Model management
  listModels,
  addModel,
  delModel,
  toggleModel,
  // MCP server management
  listMcps,
  addMcp,
  delMcp,
  toggleMcp,
  // Skill management
  listSkills,
  addSkill,
  delSkill,
  toggleSkill,
  // Attachment library management
  listAttachments,
  addAttachment,
  delAttachment,
  // Automate tasks
  listAutomations,
  createAutomation,
  updateAutomation
];
var te_agent_default = commands;
export {
  te_agent_default as default
};
