/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "no-circular",
      severity: "warn",
      comment: "Tránh circular dependency ở Frontend",
      from: {},
      to: { circular: true },
    },
    {
      name: "frontend-domain-must-be-pure",
      severity: "error",
      comment: "Tầng domain/ ở Frontend phải thuần TypeScript, không phụ thuộc React/UI/services",
      from: { path: "^app/.*/domain/" },
      to: {
        path: "(components|pages|hooks|services)/|^react",
      },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.json" },
  },
};
