var commands8 = [
  ...meta_default,
  ...report_default,
  ...dashboard_default,
  ...model_default,
  ...entity_default,
  ...schema_default,
  ...isGlobalQueryModeEnabled() ? global_default : []
];
var te_analysis_default = commands8;
export {
  te_analysis_default as default
};
