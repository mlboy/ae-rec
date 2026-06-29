var getGroupbySchema = createMcpCommand({
  command: "+get_groupby_schema",
  description: "Get the group-by schema. Returns field definitions and examples for group-by configuration.",
  flags: [],
  risk: "read",
  buildArgs: (ctx) => ({})
});
