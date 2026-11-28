// 品牌设定只写在这里，全部片子共用。改完重新检查、重新渲染。
window.PROMO_BRAND = {
  product: "产品名", // 品牌卡和 .product-name 里显示的产品全称
  team: "团队名", // 填进所有 .team-name；单支片子可用 createMotion(tl, { team }) 覆盖
  title: "一句话说清产品价值。", // 品牌卡大标题；单支片子可在品牌卡 section 上写 data-title 覆盖
  cta: "立即体验", // 品牌卡黑色按钮文字
  logo: "", // 例如 "assets/logo.png"；留空只显示产品名
  accent: "", // 品牌色，例如 "#4176e6"；留空用 theme.css 默认色
};
