registerMcpMappings({
  dataops_datatable: { componentName: "dataops", mappingPath: "datatable" },
  dataops_flow: { componentName: "dataops", mappingPath: "flow" },
  dataops_integration: { componentName: "dataops", mappingPath: "integration" },
  dataops_repo: { componentName: "dataops", mappingPath: "repo" },
  dataops_ide: { componentName: "dataops", mappingPath: "ide" }
});
var commands6 = [
  ...datatable_default,
  ...flow_default,
  ...integration_default,
  ...repo_default,
  ...ide_default
];
var te_dataops_default = commands6;
export {
  te_dataops_default as default
};
