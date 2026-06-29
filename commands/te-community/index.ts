registerMcpMappings({
  "community_content": { componentName: "community", mappingPath: "content" },
  "community_analysis": { componentName: "community", mappingPath: "analysis" },
  "community_hot": { componentName: "community", mappingPath: "hot" }
});
var commands = [
  // Content commands
  getLivestreamList,
  getLivestreamDetail,
  getLivestreamAnalysis,
  getPostDetail,
  getCommentsSummary,
  getCommentTagAnalysis,
  getCorpusTags,
  getRiskContent,
  searchPosts,
  getLivestreamOverview,
  getLivestreamRooms,
  getLivestreamRoomMetrics,
  // Analysis commands
  getChannelInfo,
  getOverviewMetrics,
  getSentimentOverview,
  getTagTrends,
  // Hot commands
  getDailySummary,
  getHotTopics,
  getTopicDetail
];
var te_community_default = commands;
export {
  te_community_default as default
};
