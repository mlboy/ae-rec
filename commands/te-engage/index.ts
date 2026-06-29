registerMcpMappings({
  "engage_config": { componentName: "engage", mappingPath: "config" },
  "engage_flow": { componentName: "engage", mappingPath: "flow" },
  "engage_setting": { componentName: "engage", mappingPath: "setting" },
  "engage_task": { componentName: "engage", mappingPath: "task" }
});
var commands5 = [...setting_default, ...task_default, ...config_default, ...flow_default];
var te_engage_default = commands5;
export {
  te_engage_default as default
};
