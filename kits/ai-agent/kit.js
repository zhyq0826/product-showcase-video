// 组件包 ai-agent 的动效：stepDone 让执行步骤进场，"执行中…"变成"✓ 完成"。
window.PROMO_KITS.push((tl, { enter }) => ({
  stepDone(id, at) {
    enter(`#${id}`, at, { y: 14, duration: 0.4 });
    tl.to(`#${id} .st-run`, { opacity: 0, duration: 0.12 }, at + 0.55);
    tl.from(`#${id} .st-done`, { opacity: 0, scale: 0.6, duration: 0.25, ease: "back.out(2)" }, at + 0.68);
  },
}));
