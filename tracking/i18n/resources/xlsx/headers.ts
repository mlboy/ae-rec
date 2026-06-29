var HEADERS = {
  // === #事件数据 (9 列) ===
  event_name: {
    zh: "\u4E8B\u4EF6\u540D\uFF08\u5FC5\u586B\uFF09",
    en: "Event Name",
    ja: "\u30A4\u30D9\u30F3\u30C8\u540D\uFF08\u5FC5\u9808\uFF09",
    ko: "\uC774\uBCA4\uD2B8 \uC774\uB984 (\uD544\uC218)"
  },
  event_display_name: {
    zh: "\u4E8B\u4EF6\u663E\u793A\u540D",
    en: "Event Display Name",
    ja: "\u30A4\u30D9\u30F3\u30C8\u8868\u793A\u540D",
    ko: "\uC774\uBCA4\uD2B8 \uD45C\uC2DC \uC774\uB984"
  },
  event_desc: {
    zh: "\u4E8B\u4EF6\u8BF4\u660E",
    en: "Event Description",
    ja: "\u30A4\u30D9\u30F3\u30C8\u8AAC\u660E",
    ko: "\uC774\uBCA4\uD2B8 \uC124\uBA85"
  },
  event_tag: {
    zh: "\u4E8B\u4EF6\u6807\u7B7E",
    en: "Event Tag",
    ja: "\u30AB\u30C6\u30B4\u30EA",
    ko: "\uC774\uBCA4\uD2B8 \uD0DC\uADF8"
  },
  platform: {
    zh: "\u91C7\u96C6\u7AEF",
    en: "Platform",
    ja: "\u30D7\u30E9\u30C3\u30C8\u30D5\u30A9\u30FC\u30E0",
    ko: "\uD50C\uB7AB\uD3FC"
  },
  prop_name: {
    zh: "\u5C5E\u6027\u540D\uFF08\u5FC5\u586B\uFF09",
    en: "Property Name",
    ja: "\u30D7\u30ED\u30D1\u30C6\u30A3\u540D\uFF08\u5FC5\u9808\uFF09",
    ko: "\uC18D\uC131 \uC774\uB984 (\uD544\uC218)"
  },
  prop_display_name: {
    zh: "\u5C5E\u6027\u663E\u793A\u540D",
    en: "Property Display Name",
    ja: "\u30D7\u30ED\u30D1\u30C6\u30A3\u8868\u793A\u540D",
    ko: "\uC18D\uC131 \uD45C\uC2DC \uC774\uB984"
  },
  prop_type: {
    zh: "\u5C5E\u6027\u7C7B\u578B\uFF08\u5FC5\u586B\uFF09",
    en: "Data Type",
    ja: "\u30D7\u30ED\u30D1\u30C6\u30A3\u30BF\u30A4\u30D7\uFF08\u5FC5\u9808\uFF09",
    ko: "\uC18D\uC131 \uC720\uD615 (\uD544\uC218)"
  },
  prop_desc: {
    zh: "\u5C5E\u6027\u8BF4\u660E",
    en: "Property Description",
    ja: "\u30D7\u30ED\u30D1\u30C6\u30A3\u8AAC\u660E",
    ko: "\uC18D\uC131 \uC124\uBA85"
  },
  // === #公共事件属性 (4 列) ===
  common_prop_name: {
    zh: "\u5C5E\u6027\u540D\uFF08\u5FC5\u586B\uFF09",
    en: "Property Name",
    ja: "\u30D7\u30ED\u30D1\u30C6\u30A3\u540D\uFF08\u5FC5\u9808\uFF09",
    ko: "\uC18D\uC131 \uC774\uB984 (\uD544\uC218)"
  },
  common_prop_display_name: {
    zh: "\u5C5E\u6027\u663E\u793A\u540D",
    en: "Property Display Name",
    ja: "\u30D7\u30ED\u30D1\u30C6\u30A3\u8868\u793A\u540D",
    ko: "\uC18D\uC131 \uD45C\uC2DC \uC774\uB984"
  },
  common_prop_type: {
    zh: "\u5C5E\u6027\u7C7B\u578B\uFF08\u5FC5\u586B\uFF09",
    en: "Data Type",
    ja: "\u30D7\u30ED\u30D1\u30C6\u30A3\u30BF\u30A4\u30D7\uFF08\u5FC5\u9808\uFF09",
    ko: "\uC18D\uC131 \uC720\uD615 (\uD544\uC218)"
  },
  common_prop_desc: {
    zh: "\u5C5E\u6027\u8BF4\u660E",
    en: "Property Description",
    ja: "\u30D7\u30ED\u30D1\u30C6\u30A3\u8AAC\u660E",
    ko: "\uC18D\uC131 \uC124\uBA85"
  },
  // === #用户数据 (6 列) ===
  user_prop_name: {
    zh: "\u5C5E\u6027\u540D\uFF08\u5FC5\u586B\uFF09",
    en: "Property Name",
    ja: "\u30D7\u30ED\u30D1\u30C6\u30A3\u540D\uFF08\u5FC5\u9808\uFF09",
    ko: "\uC18D\uC131 \uC774\uB984 (\uD544\uC218)"
  },
  user_prop_display_name: {
    zh: "\u5C5E\u6027\u663E\u793A\u540D",
    en: "Property Display Name",
    ja: "\u30D7\u30ED\u30D1\u30C6\u30A3\u8868\u793A\u540D",
    ko: "\uC18D\uC131 \uD45C\uC2DC \uC774\uB984"
  },
  user_prop_type: {
    zh: "\u5C5E\u6027\u7C7B\u578B\uFF08\u5FC5\u586B\uFF09",
    en: "Data Type",
    ja: "\u30D7\u30ED\u30D1\u30C6\u30A3\u30BF\u30A4\u30D7\uFF08\u5FC5\u9808\uFF09",
    ko: "\uC18D\uC131 \uC720\uD615 (\uD544\uC218)"
  },
  update_type: {
    zh: "\u66F4\u65B0\u65B9\u5F0F",
    en: "Update Type",
    ja: "\u66F4\u65B0\u65B9\u6CD5",
    ko: "\uC5C5\uB370\uC774\uD2B8 \uBC29\uC2DD"
  },
  user_prop_desc: {
    zh: "\u5C5E\u6027\u8BF4\u660E",
    en: "Property Description",
    ja: "\u30D7\u30ED\u30D1\u30C6\u30A3\u8AAC\u660E",
    ko: "\uC18D\uC131 \uC124\uBA85"
  },
  prop_tag: {
    zh: "\u5C5E\u6027\u6807\u7B7E",
    en: "Property Tag",
    ja: "\u30AB\u30C6\u30B4\u30EA",
    ko: "\uC18D\uC131 \uD0DC\uADF8"
  },
  // === #用户ID体系 (4 列，不含"游戏类型"前置列) ===
  user_id_prop_name: {
    zh: "\u5C5E\u6027\u540D",
    en: "Property",
    ja: "\u5C5E\u6027\u540D",
    ko: "\uC18D\uC131 \uC774\uB984"
  },
  user_id_display_name: {
    zh: "\u5C5E\u6027\u663E\u793A\u540D",
    en: "Display Name",
    ja: "\u5C5E\u6027\u8868\u793A\u540D",
    ko: "\uC18D\uC131 \uD45C\uC2DC \uC774\uB984"
  },
  user_id_desc: {
    zh: "\u5C5E\u6027\u8BF4\u660E",
    en: "Description",
    ja: "\u5C5E\u6027\u8AAC\u660E",
    ko: "\uC18D\uC131 \uC124\uBA85"
  },
  user_id_value_desc: {
    zh: "\u8D4B\u503C\u8BF4\u660E",
    en: "Value Description",
    ja: "\u4EE3\u5165\u8AAC\u660E",
    ko: "\uAC12 \uC124\uBA85"
  }
};
function headerName(key, locale) {
  return HEADERS[key][locale];
}
function allHeaderNames(key) {
  return Object.values(HEADERS[key]);
}
